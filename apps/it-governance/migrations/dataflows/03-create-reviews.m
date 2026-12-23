section Section1;
shared StagingRaw = let
    Source = CommonDataService.Database(DataverseEnvironmentUrl),
    #"Navigation 1" = Source{[Schema = "dbo", Item = "cr69a_intakestaging"]}[Data],
    #"Remove Columns" = Table.RemoveColumns(
        #"Navigation 1",
        Table.ColumnsOfType(
            #"Navigation 1",
            {type table, type record, type list, type nullable binary, type binary, type function}
        )
    )
in
    #"Remove Columns";
shared ReviewPreparation = let
    Source = CommonDataService.Database(DataverseEnvironmentUrl),
    HasPopulatedValue = (v as any) as logical =>
        let
            textValue = if v = null then null else Text.Trim(Text.From(v))
        in
            textValue <> null and textValue <> "" and Text.Upper(textValue) <> "NULL",
    MigrationRuns = Source{[Schema = "dbo", Item = "easi_migrationrun"]}[Data],
    BufferedRuns = Table.Buffer(MigrationRuns),
    MigratingOnly = Table.SelectRows(BufferedRuns, each [easi_migrationrunstatus] = 216640002),
    MigratingCount = Table.RowCount(MigratingOnly),
    ValidatedMigratingRun =
        if MigratingCount = 0 then
            error Error.Record("Migrating Migration guard", "No Migrating Migration Run was found. Start Migrate All Data before refreshing this dataflow.", [MigratingCount = MigratingCount])
        else if MigratingCount > 1 then
            error Error.Record("Migrating Migration guard", "More than one Migrating Migration Run was found. Leave exactly one Migration Run in the Migrating state before refreshing this dataflow.", [MigratingCount = MigratingCount])
        else
            MigratingOnly{0},
    MigratingBatchId = Record.FieldOrDefault(ValidatedMigratingRun, "easi_batchid", null),
    BatchId =
        if HasPopulatedValue(MigratingBatchId) then Text.Trim(Text.From(MigratingBatchId))
        else error Error.Record("Migrating Migration guard", "The Migrating Migration Run has a blank batch ID.", [MigratingCount = MigratingCount]),
    GuardedStage = if Text.Length(BatchId) > 0 then StagingRaw else error "Migrating Migration guard failed.",
    CurrentBatchStage = Table.SelectRows(
        GuardedStage,
        each
            let stageBatchId = Record.FieldOrDefault(_, "cr69a_batchid", null)
            in HasPopulatedValue(stageBatchId) and Text.Lower(Text.Trim(Text.From(stageBatchId))) = Text.Lower(BatchId)
    ),
    NormalizeId = (v as any) as nullable text =>
        if HasPopulatedValue(v) then Text.Lower(Text.Trim(Text.From(v))) else null,
    CurrentBatchRequests = Table.Buffer(
        Table.TransformColumns(
            Table.SelectColumns(
                Table.SelectRows(
                    Source{[Schema = "dbo", Item = "new_systemintake"]}[Data],
                    each
                        let requestBatchId = Record.FieldOrDefault(_, "cr69a_batchid", null)
                        in HasPopulatedValue(requestBatchId) and Text.Lower(Text.Trim(Text.From(requestBatchId))) = Text.Lower(BatchId)
                ),
                {"easi_external_id"},
                MissingField.Error
            ),
            {{"easi_external_id", each NormalizeId(_), type nullable text}}
        )
    ),
    WithNormalizedRequestId = Table.AddColumn(
        CurrentBatchStage,
        "NormalizedRequestId",
        each NormalizeId(Record.FieldOrDefault(_, "cr69a_id", null)),
        type nullable text
    ),
    WithRequestMatch = Table.NestedJoin(
        WithNormalizedRequestId,
        {"NormalizedRequestId"},
        CurrentBatchRequests,
        {"easi_external_id"},
        "RequestMatch",
        JoinKind.LeftOuter
    ),
    WithRequestMatchCount = Table.AddColumn(
        WithRequestMatch,
        "RequestMatchCount",
        each Table.RowCount([RequestMatch]),
        Int64.Type
    ),
    WithParentRequestIssues = Table.AddColumn(
        WithRequestMatchCount,
        "ParentRequestIssues",
        each
            if [NormalizedRequestId] = null then
                "cr69a_id is blank"
            else if [RequestMatchCount] = 0 then
                "No current-batch Request matched cr69a_id=" & [NormalizedRequestId]
            else if [RequestMatchCount] > 1 then
                "Multiple current-batch Requests matched cr69a_id=" & [NormalizedRequestId]
            else
                null,
        type nullable text
    ),
    #"Removed Staging Batch ID" = Table.RemoveColumns(WithParentRequestIssues, {"cr69a_batchid"}),
    Prev = Table.AddColumn(#"Removed Staging Batch ID", "cr3ee_batchid", each BatchId, type text),
    // Normalize date fields
    NormalizeDate = (v as any) as nullable date =>
        let
            result =
                if v = null then
                    null
                else if Value.Is(v, type date) then
                    v
                else if Value.Is(v, type datetime) then
                    Date.From(v)
                else
                    try Date.From(Text.Trim(Text.From(v))) otherwise null
        in
            result,
    DateCols = {"cr69a_grt_date", "cr69a_grb_date"},
    ColsPresentDates = List.Intersect({DateCols, Table.ColumnNames(Prev)}),
    DateTransformers = List.Transform(ColsPresentDates, each {_, each NormalizeDate(_), type date}),
    WithDates = Table.TransformColumns(Prev, DateTransformers),
    // Map to Dataverse-style two-option codes:
    NormalizeTwoOption = (v as any) as nullable number =>
        let
            fromBool = if Value.Is(v, type logical) then (if v then 971270000 else 971270001) else null,
            s = if v = null then null else Text.Lower(Text.Trim(Text.From(v))),
            fromText =
                if s = null or s = "" then
                    null
                else if List.Contains({"t", "true", "1", "yes", "y"}, s) then
                    971270000
                else if List.Contains({"f", "false", "0", "no", "n"}, s) then
                    971270001
                else
                    null,
            result = if fromBool <> null then fromBool else fromText
        in
            result,
    TwoOptionCols = {
        "cr69a_existing_funding",
        "cr69a_ea_support_request",
        "cr69a_has_ui_changes",
        "cr69a_uses_ai_tech",
        "cr69a_governance_teams_is_present"
    },
    ColsPresent = List.Intersect({TwoOptionCols, Table.ColumnNames(Prev)}),
    Transformers = List.Transform(ColsPresent, each {_, each NormalizeTwoOption(_), Int64.Type}),
    FixedBools = Table.TransformColumns(WithDates, Transformers),
    // Normalize Yes/No to logical true/false (nullable)
    NormalizeYesNo = (v as any) as nullable logical =>
        if Value.Is(v, type logical) then
            v
        else
            let
                s = if v = null then null else Text.Lower(Text.Trim(Text.From(v)))
            in
                if s = null or s = "" then
                    null
                else if List.Contains({"t", "true", "1", "yes", "y"}, s) then
                    true
                else if List.Contains({"f", "false", "0", "no", "n"}, s) then
                    false
                else
                    null,
    // 🔁 List your Dynamics Yes/No columns here
    YesNoCols = {"cr69a_does_not_support_systems"},
    // Apply only to columns that actually exist
    ColsPresentYN = List.Intersect({YesNoCols, Table.ColumnNames(FixedBools)}),
    YNTransformers = List.Transform(ColsPresentYN, each {_, each NormalizeYesNo(_), type logical}),
    FixedYesNo = Table.TransformColumns(FixedBools, YNTransformers),
    EnableQA = true,
    // set to false to suppress QA columns
    // 1) Specs
    ChoiceSpecs = {
        [
            source = "cr69a_request_type",
            dest = "request_type_dataverse_format",
            map = [
                NEW = 971270000,
                MAJOR_CHANGES = 971270001,
                MAJOR_CHAGES = 971270001,
                RECOMPETE = 971270002,
                SHUTDOWN = 100000001,
                OTHER = 100000002
            ]
        ],
        [
            source = "cr69a_request_form_state",
            dest = "request_form_state_dataverse_format",
            map = [
                NOT_STARTED = 100000000,
                IN_PROGRESS = 100000001,
                EDITS_REQUESTED = 100000002,
                SUBMITTED = 100000003
            ]
        ],
        [
            source = "cr69a_draft_business_case_state",
            dest = "draft_business_case_state_dataverse_format",
            map = [
                NOT_STARTED = 100000000,
                IN_PROGRESS = 100000001,
                EDITS_REQUESTED = 100000002,
                SUBMITTED = 100000003
            ]
        ],
        [
            source = "cr69a_final_business_case_state",
            dest = "final_business_case_state_dataverse_format",
            map = [
                NOT_STARTED = 100000000,
                IN_PROGRESS = 100000001,
                EDITS_REQUESTED = 100000002,
                SUBMITTED = 100000003
            ]
        ],
        [
            source = "cr69a_decision_state",
            dest = "decision_state_dataverse_format",
            map = [
                NO_DECISION = 971270003,
                LCID_ISSUED = 971270000,
                NOT_APPROVED = 971270002,
                NOT_GOVERNANCE = 971270001
            ]
        ],
        [
            source = "cr69a_step",
            dest = "cr69a_step_dataverse_format",
            map = [
                INITIAL_REQUEST_FORM = 971270000,
                DRAFT_BUSINESS_CASE = 971270001,
                GRT_MEETING = 971270002,
                FINAL_BUSINESS_CASE = 971270003,
                GRB_MEETING = 971270004,
                DECISION_AND_NEXT_STEPS = 971270005
            ]
        ],
        [
            source = "cr69a_state",
            dest = "state_dataverse_format",
            map = [
                OPEN = 100000001,
                CLOSED = 100000000
            ]
        ],
        [
            source = "cr69a_trb_follow_up_recommendation",
            dest = "trb_follow_up_recommendation_dataverse_format",
            map = [
                STRONGLY_RECOMMENDED = 971270000,
                RECOMMENDED_BUT_NOT_CRITICAL = 971270001,
                NOT_RECOMMENDED = 971270002
            ]
        ],
        [
            source = "cr69a_system_relation_type",
            dest = "system_relation_type_dataverse_format",
            map = [
                NEW_SYSTEM = 100000000,
                EXISTING_SYSTEM = 100000001,
                EXISTING_SERVICE = 100000002
            ]
        ],
        [
            source = "cr69a_grb_review_type",
            dest = "grb_review_type_dataverse_format",
            map = [
                STANDARD = 971270000,
                ASYNC = 971270001
            ]
        ],
        [
            source = "cr69a_existing_contract",
            dest = "cr3ee_contractstatus_dataverse_format",
            map = [
                HAVE_CONTRACT = 216640000,
                IN_PROGRESS = 216640001,
                NOT_STARTED = 216640002,
                NOT_NEEDED = 216640003,
                UNKNOWN = 216640004,
                NO = 216640004
            ]
        ]
    },
    // 2) Helper: normalize enum text
    Normalize = (v as any) as nullable text => if v = null then null else Text.Upper(Text.Trim(Text.From(v))),
    NormalizeDateTime = (v as any) as nullable datetime =>
        if v = null then
            null
        else if Value.Is(v, type datetime) then
            v
        else if Value.Is(v, type datetimezone) then
            DateTimeZone.RemoveZone(v)
        else
            try
                DateTimeZone.RemoveZone(DateTimeZone.FromText(Text.Trim(Text.From(v))))
            otherwise
                try DateTime.FromText(Text.Trim(Text.From(v))) otherwise null,
    FinalDecisionStates = {"LCID_ISSUED", "NOT_APPROVED", "NOT_GOVERNANCE", "NO_DECISION"},
    IsFinished = (r as record) as logical => Normalize(Record.FieldOrDefault(r, "cr69a_state", null)) = "CLOSED",
    IsReopenedFinal = (r as record) as logical =>
        let
            state = Normalize(Record.FieldOrDefault(r, "cr69a_state", null)),
            step = Normalize(Record.FieldOrDefault(r, "cr69a_step", null)),
            decision = Normalize(Record.FieldOrDefault(r, "cr69a_decision_state", null)),
            decidedAt = Record.FieldOrDefault(r, "cr69a_decided_at", null)
        in
            state = "OPEN"
            and step = "DECISION_AND_NEXT_STEPS"
            and List.Contains(FinalDecisionStates, decision)
            and HasPopulatedValue(decidedAt)
            and NormalizeDateTime(decidedAt) <> null,
    ClearReopenedDecisionDates = Table.ReplaceValue(
        FixedYesNo,
        each [cr69a_decided_at],
        each if IsReopenedFinal(_) then null else [cr69a_decided_at],
        Replacer.ReplaceValue,
        {"cr69a_decided_at"}
    ),
    // 3) Apply all mappings
    ApplyAll = List.Accumulate(
        ChoiceSpecs,
        ClearReopenedDecisionDates,
        (state as table, spec as record) =>
            let
                src = spec[source],
                dest = spec[dest],
                map = spec[map],
                // clean the source column
                Cleaned = Table.TransformColumns(
                    state, {{src, each if _ = null then null else Normalize(_), type text}}
                ),
                // add the dataverse choice column (null-safe)
                WithChoice = Table.AddColumn(
                    Cleaned,
                    dest,
                    each
                        let
                            v = Record.Field(_, src)
                        in
                            if src = "cr69a_decision_state" and not IsFinished(_) then
                                null
                                // Current decision is only populated for finished reviews
                            else if src = "cr69a_step" and IsFinished(_) then
                                971270009
                                // Finished
                            else if src = "cr69a_step" and IsReopenedFinal(_) then
                                971270006
                                // Draft (reopened after a final decision)
                            else if v = null then
                                null
                            else if Record.HasFields(map, v) then
                                Record.Field(map, v)
                            else
                                null,
                    Int64.Type
                )
            in
                WithChoice
    ),
    WithDecisionDate = Table.AddColumn(
        ApplyAll,
        "decision_date_dataverse_format",
        each if IsFinished(_) then NormalizeDateTime(Record.FieldOrDefault(_, "cr69a_decided_at", null)) else null,
        type nullable datetime
    ),
    WithReviewComplete = Table.AddColumn(
        WithDecisionDate, "cr69a_systemintakecomplete", each if IsFinished(_) then 971270000 else 971270001,
        Int64.Type
    ),
    // 4) Optional consolidated QA
    WithQA =
        if not EnableQA then
            WithReviewComplete
        else
            let
                AddIssues = Table.AddColumn(
                    WithReviewComplete,
                    "UnmappedIssues",
                    (r) =>
                        let
                            parentRequestIssue = Record.FieldOrDefault(r, "ParentRequestIssues", null),
                            issues = List.Transform(
                                ChoiceSpecs,
                                (s) =>
                                    let
                                        src = s[source],
                                        map = s[map],
                                        val = Record.FieldOrDefault(r, src, null),
                                        bad = (val <> null) and (not Record.HasFields(map, val))
                                    in
                                        if bad then
                                            src & "=" & val
                                        else
                                            null
                            ),
                            decidedAt = Record.FieldOrDefault(r, "cr69a_decided_at", null),
                            decisionDateIssue =
                                if HasPopulatedValue(decidedAt) and NormalizeDateTime(decidedAt) = null then
                                    "cr69a_decided_at=" & Text.From(decidedAt)
                                else
                                    null,
                            filtered = List.RemoveNulls(List.Combine({issues, {decisionDateIssue, parentRequestIssue}}))
                        in
                            if List.IsEmpty(filtered) then
                                null
                            else
                                Text.Combine(filtered, "; "),
                    type text
                )
            in
                AddIssues,
    #"Remove Columns" = Table.RemoveColumns(
        WithQA,
        Table.ColumnsOfType(
            WithQA, {type table, type record, type list, type nullable binary, type binary, type function}
        )
    )
in
    #"Remove Columns";
shared ReviewQA = let
    HasIssue = (v as any) as logical =>
        let
            textValue = if v = null then null else Text.Trim(Text.From(v))
        in
            textValue <> null and textValue <> "" and Text.Upper(textValue) <> "NULL",
    Issues = Table.SelectRows(
        ReviewPreparation,
        each HasIssue([UnmappedIssues]) or HasIssue([ParentRequestIssues])
    ),
    OutputColumns = List.Intersect(
        {
            {
                "cr69a_id",
                "NormalizedRequestId",
                "RequestMatchCount",
                "ParentRequestIssues",
                "cr3ee_batchid",
                "UnmappedIssues"
            },
            Table.ColumnNames(Issues)
        }
    ),
    Output = Table.SelectColumns(Issues, OutputColumns, MissingField.Error)
in
    Output;
shared Reviews = let
    HasIssue = (v as any) as logical =>
        let
            textValue = if v = null then null else Text.Trim(Text.From(v))
        in
            textValue <> null and textValue <> "" and Text.Upper(textValue) <> "NULL",
    ValidatedPreparation = Table.SelectRows(
        ReviewPreparation,
        each
            let
                parentIssue = Record.FieldOrDefault(_, "ParentRequestIssues", null),
                requestId = Record.FieldOrDefault(_, "NormalizedRequestId", null)
            in
                if not HasIssue(parentIssue) then
                    true
                else
                    error Error.Record(
                        "Review parent validation",
                        "A Review row is invalid or could not be matched to exactly one current-batch Request. Review ReviewQA before loading Reviews.",
                        [RequestId = requestId, ParentRequestIssues = parentIssue]
                    )
    ),
    HelperColumns = {
        "NormalizedRequestId",
        "RequestMatchCount",
        "ParentRequestIssues",
        "UnmappedIssues"
    },
    Output = Table.RemoveColumns(ValidatedPreparation, HelperColumns, MissingField.Ignore)
in
    Output;
shared DataverseEnvironmentUrl = let
  DataverseEnvironmentUrl = "itgovernancedev.crm9.dynamics.com" meta [IsParameterQuery = true, IsParameterQueryRequired = false, Type = type text]
in
  DataverseEnvironmentUrl;
