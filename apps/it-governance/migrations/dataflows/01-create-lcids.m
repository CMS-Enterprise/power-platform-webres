section Section1;
shared StagingRaw = let
  Source = CommonDataService.Database(DataverseEnvironmentUrl),
  StagingRaw = Source{[Schema = "dbo", Item = "cr69a_intakestaging"]}[Data]
in
  StagingRaw;
shared LCIDPreparation = let
  Source = CommonDataService.Database(DataverseEnvironmentUrl),

  HasPopulatedValue = (v as any) as logical =>
    let
      textValue = if v = null then null else Text.Trim(Text.From(v))
    in
      textValue <> null and textValue <> "" and Text.Upper(textValue) <> "NULL",

  // Require exactly one Migrating Migration Run and a populated batch ID.
  MigrationRuns = Source{[Schema = "dbo", Item = "easi_migrationrun"]}[Data],
  BufferedRuns = Table.Buffer(MigrationRuns),
  MigratingOnly = Table.SelectRows(BufferedRuns, each [easi_migrationrunstatus] = 216640002),
  MigratingCount = Table.RowCount(MigratingOnly),
  ValidatedMigratingRun =
    if MigratingCount = 0 then
      error Error.Record(
        "Migrating Migration guard",
        "No Migrating Migration Run was found. Start Migrate All Data before refreshing this dataflow.",
        [MigratingCount = MigratingCount]
      )
    else if MigratingCount > 1 then
      error Error.Record(
        "Migrating Migration guard",
        "More than one Migrating Migration Run was found. Leave exactly one Migration Run in the Migrating state before refreshing this dataflow.",
        [MigratingCount = MigratingCount]
      )
    else
      MigratingOnly{0},
  MigratingBatchId = Record.FieldOrDefault(ValidatedMigratingRun, "easi_batchid", null),
  BatchId =
    if HasPopulatedValue(MigratingBatchId) then
      Text.Trim(Text.From(MigratingBatchId))
    else
      error Error.Record(
        "Migrating Migration guard",
        "The Migrating Migration Run has a blank batch ID.",
        [MigratingCount = MigratingCount]
      ),
  GuardedStage = if Text.Length(BatchId) > 0 then StagingRaw else error "Migrating Migration guard failed.",

  // Migrate only staging rows stamped with the validated Migrating batch.
  CurrentBatchStage = Table.SelectRows(
    GuardedStage,
    each
      let
        stageBatchId = Record.FieldOrDefault(_, "cr69a_batchid", null)
      in
        HasPopulatedValue(stageBatchId)
          and Text.Lower(Text.Trim(Text.From(stageBatchId))) = Text.Lower(BatchId)
  ),

  // Treat null / empty / whitespace / "null" / zero-GUID as missing
  IsNullishLCID = (v as any) as logical =>
    let s = if v = null then null else Text.Lower(Text.Trim(Text.From(v))) in
      s = null or s = "" or s = "null" or s = "n/a" or s = "na" or s = "-" or s = "0" or s = "00000000-0000-0000-0000-000000000000",

  Normalize = (v as any) as nullable text =>
    if not HasPopulatedValue(v) then
      null
    else
      Text.Upper(Text.Trim(Text.From(v))),

  NormalizeDate = (v as any) as nullable date =>
    if not HasPopulatedValue(v) then
      null
    else
      try Date.From(v) otherwise null,

  NormalizeDateTime = (v as any) as nullable datetime =>
    if not HasPopulatedValue(v) then
      null
    else if Value.Is(v, type datetimezone) then
      DateTimeZone.RemoveZone(DateTimeZone.ToUtc(v))
    else if Value.Is(v, type datetime) then
      v
    else if Value.Is(v, type date) then
      DateTime.From(v)
    else
      try
        DateTimeZone.RemoveZone(
          DateTimeZone.ToUtc(DateTimeZone.FromText(Text.Trim(Text.From(v))))
        )
      otherwise
        try DateTime.FromText(Text.Trim(Text.From(v))) otherwise null,

  CurrentUtc = DateTimeZone.RemoveZone(DateTimeZone.FixedUtcNow()),
  Today = Date.From(CurrentUtc),
  LCIDStatusMap = [
    LCID_ISSUED = 216640000,
    ISSUED = 216640000,
    LCID_EXPIRED = 216640001,
    EXPIRED = 216640001,
    LCID_RETIRED = 216640002,
    RETIRED = 216640002
  ],

  ResolveLCIDStatus = (row as record) as nullable number =>
    let
      retirementDateTime = NormalizeDateTime(Record.FieldOrDefault(row, "cr69a_lcid_retires_at", null)),
      expirationDate = NormalizeDate(Record.FieldOrDefault(row, "cr69a_lcid_expires_at", null)),
      legacyStatus = Normalize(Record.FieldOrDefault(row, "cr69a_decision_state", null))
    in
      if retirementDateTime <> null and retirementDateTime <= CurrentUtc then
        216640002
      else if expirationDate <> null and expirationDate <= Today then
        216640001
      else if retirementDateTime <> null and retirementDateTime > CurrentUtc then
        216640000
      else if expirationDate <> null and expirationDate > Today then
        216640000
      else if legacyStatus <> null and Record.HasFields(LCIDStatusMap, legacyStatus) then
        Record.Field(LCIDStatusMap, legacyStatus)
      else
        null,

  // Filter out rows with missing LCIDs
  #"Filtered Null LCIDs" = Table.SelectRows(CurrentBatchStage, each not IsNullishLCID([cr69a_lcid])),
  #"Removed Staging Batch ID" = Table.RemoveColumns(#"Filtered Null LCIDs", {"cr69a_batchid"}),
  #"Stamped Running Batch" = Table.AddColumn(
    #"Removed Staging Batch ID", "cr69a_batchid", each BatchId, type text
  ),
  #"Added LCID Status" = Table.AddColumn(
    #"Stamped Running Batch", "cr3ee_lcidstatus", each ResolveLCIDStatus(_), Int64.Type
  ),
  #"Added LCID Status Issues" = Table.AddColumn(
    #"Added LCID Status",
    "LCIDStatusIssues",
    each
      if [cr3ee_lcidstatus] <> null then
        null
      else
        "Unable to determine LCID status from retirement date, expiration date, or decision_state",
    type nullable text
  ),
  #"Remove Columns" = Table.RemoveColumns(
    #"Added LCID Status Issues",
    Table.ColumnsOfType(
        #"Added LCID Status Issues",
        {type table, type record, type list, type nullable binary, type binary, type function}
    )
  )
in
  #"Remove Columns";
shared LCIDStatusQA = let
  Issues = Table.SelectRows(LCIDPreparation, each [cr3ee_lcidstatus] = null),
  OutputColumns = List.Intersect(
    {
      {
        "cr69a_id",
        "cr69a_lcid",
        "cr69a_lcid_retires_at",
        "cr69a_lcid_expires_at",
        "cr69a_decision_state",
        "cr69a_batchid",
        "LCIDStatusIssues"
      },
      Table.ColumnNames(Issues)
    }
  ),
  Output = Table.SelectColumns(Issues, OutputColumns, MissingField.Error)
in
  Output;
shared LoadToFinal = let
  BlockingRows = Table.SelectRows(LCIDPreparation, each [cr3ee_lcidstatus] = null),
  ValidatedPreparation =
    if Table.IsEmpty(BlockingRows) then
      LCIDPreparation
    else
      error "One or more LCID rows has an undetermined status. Review LCIDStatusQA before loading LCIDs.",
  Output = Table.RemoveColumns(ValidatedPreparation, {"LCIDStatusIssues"}, MissingField.Ignore)
in
  Output;
shared DataverseEnvironmentUrl = "itgovernancedev.crm9.dynamics.com" meta [IsParameterQuery = true, IsParameterQueryRequired = false, Type = type text];
