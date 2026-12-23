const BPF_STAGES = {
  DRAFT: 971270006,
  INTAKE_REQUEST_REVIEW: 971270000,
  DRAFT_BUSINESS_CASE: 971270001,
  // Deprecated scheduling stages are hidden from Admins, but still route to
  // their meeting pages for existing records that may have legacy values.
  SCHEDULE_GRT_MEETING: 100000001,
  GRT_MEETING: 971270002,
  FINAL_BUSINESS_CASE: 971270003,
  SCHEDULE_GRB_REVIEW: 100000002,
  GRB_REVIEW: 971270004,
  AWAITING_DECISION: 971270007,
  DECISION: 971270005,
  ISSUE_LCID: 971270008,
  FINISHED: 971270009,
  REQUEST_TYPE: 971270010,
  GOVERNANCE_PROCESS_STEPS: 971270011,
};

const REQUEST_STATUS = {
  CLOSED: 100000000,
};

const EDIT_REQUESTS_HELPER_SECTION = "section_edit_requests_helper";
const EDIT_REQUESTS_HELPER_REFRESH_HOOK = "refreshEditRequestsHelper";
const EDIT_REQUEST_ENTITY = "cr69a_editrequest";
const EDIT_REQUEST_ID = "cr69a_editrequestid";
const EDIT_REQUEST_COMPLETED = "new_completed";
const EDIT_REQUEST_STATE = "statecode";
const EDIT_REQUEST_REQUEST_LOOKUP = "_cr69a_systemintake_value";

const ALL_SECTIONS = [
  "section_governance_process_steps",
  "section_request_type",
  "section_progress_tracker",
  EDIT_REQUESTS_HELPER_SECTION,
  "section_linked_systems",
  "section_contact_details",
  "section_request_details",
  "section_contract_details",
  "section_additional_documentation",
  "section_request_submit",
  "section_business_case",
  "section_grt_meeting",
  "section_grb_review",
  "section_awaiting_decision",
  "section_decision",
  "section_intake_request_complete",
  "section_intake_request_decision",
  "section_complete_lcid",
  "section_complete_next_steps",
  "section_request_complete_questions",
];

//Use this map like building blocks.
//List each section that you want to see on a certain page like a component
//Hide the section, but make sure the elements inside the section are visible
const PAGES = {
  REQUEST_TYPE: ["section_request_type"],
  GOVERNANCE_STEPS: ["section_governance_process_steps"],
  INTAKE: [
    "section_progress_tracker",
    "section_linked_systems",
    "section_contact_details",
    "section_request_details",
    "section_contract_details",
    "section_additional_documentation",
    "section_request_submit",
  ],
  BUSINESS_CASE: ["section_progress_tracker", "section_business_case"],
  GRT_MEETING: ["section_progress_tracker", "section_grt_meeting"],
  FINAL_BUSINESS_CASE: ["section_progress_tracker", "section_business_case"],
  GRB_REVIEW: ["section_progress_tracker", "section_grb_review"],
  AWAITING_DECISION: ["section_progress_tracker", "section_awaiting_decision"],
  DECISION: ["section_progress_tracker", "section_decision"],
  FINISHED: [
    "section_progress_tracker",
    "section_linked_systems",
    "section_contact_details",
    "section_request_details",
    "section_contract_details",
    "section_additional_documentation",
    "section_business_case",
    "section_decision",
    "section_intake_request_decision",
    "section_complete_lcid",
    "section_complete_next_steps",
    "section_request_complete_questions",
  ],
};

// Read-only views of earlier steps, opened from the "View Process Step"
// command. The real step (new_admingovernanceprocessstep) is never changed;
// which step is being viewed is held only in memory for this form session.
const VIEWABLE_STEPS = {
  INTAKE: {
    label: "Intake Request",
    sections: [
      "section_progress_tracker",
      "section_linked_systems",
      "section_contact_details",
      "section_request_details",
      "section_contract_details",
      "section_additional_documentation",
    ],
    submittedAttribute: null,
    reachedAfterStage: BPF_STAGES.INTAKE_REQUEST_REVIEW,
  },
  BUSINESS_CASE: {
    label: "Draft Business Case",
    sections: ["section_progress_tracker", "section_business_case"],
    submittedAttribute: "cr69a_initialbusinesscasesubmitted",
    reachedAfterStage: BPF_STAGES.DRAFT_BUSINESS_CASE,
  },
  FINAL_BUSINESS_CASE: {
    label: "Final Business Case",
    sections: ["section_progress_tracker", "section_business_case"],
    submittedAttribute: "cr69a_finalbusinesscasesubmitted",
    reachedAfterStage: BPF_STAGES.FINAL_BUSINESS_CASE,
  },
};

// Process order, used only as a fallback when a step's "submitted" flag is
// not on the form. Admins can skip steps, so the flags are preferred.
const STAGE_ORDER = [
  BPF_STAGES.REQUEST_TYPE,
  BPF_STAGES.GOVERNANCE_PROCESS_STEPS,
  BPF_STAGES.DRAFT,
  BPF_STAGES.INTAKE_REQUEST_REVIEW,
  BPF_STAGES.DRAFT_BUSINESS_CASE,
  BPF_STAGES.SCHEDULE_GRT_MEETING,
  BPF_STAGES.GRT_MEETING,
  BPF_STAGES.FINAL_BUSINESS_CASE,
  BPF_STAGES.SCHEDULE_GRB_REVIEW,
  BPF_STAGES.GRB_REVIEW,
  BPF_STAGES.AWAITING_DECISION,
  BPF_STAGES.DECISION,
  BPF_STAGES.ISSUE_LCID,
  BPF_STAGES.FINISHED,
];

let viewedStepKey = null;
let viewModeDisabledControls = [];
const viewModeHiddenCommandBars = new Set();

const ALWAYS_REQUIRED_FIELDS = [];

const STAGE_TO_PAGE = {
  [BPF_STAGES.REQUEST_TYPE]: "REQUEST_TYPE",
  [BPF_STAGES.GOVERNANCE_PROCESS_STEPS]: "GOVERNANCE_STEPS",
  [BPF_STAGES.DRAFT]: "INTAKE",
  [BPF_STAGES.INTAKE_REQUEST_REVIEW]: "INTAKE",
  [BPF_STAGES.DRAFT_BUSINESS_CASE]: "BUSINESS_CASE",
  [BPF_STAGES.SCHEDULE_GRT_MEETING]: "GRT_MEETING",
  [BPF_STAGES.GRT_MEETING]: "GRT_MEETING",
  [BPF_STAGES.FINAL_BUSINESS_CASE]: "FINAL_BUSINESS_CASE",
  [BPF_STAGES.SCHEDULE_GRB_REVIEW]: "GRB_REVIEW",
  [BPF_STAGES.GRB_REVIEW]: "GRB_REVIEW",
  [BPF_STAGES.AWAITING_DECISION]: "AWAITING_DECISION",
  [BPF_STAGES.DECISION]: "DECISION",
  [BPF_STAGES.ISSUE_LCID]: "DECISION",
  [BPF_STAGES.FINISHED]: "FINISHED",
};

function onLoad(executionContext) {
  const formContext = executionContext.getFormContext();

  // OnLoad also fires after a save or refresh (data load state 2/3). Only a
  // fresh open of the record resets the viewed step back to the current one.
  const dataLoadState = executionContext
    .getEventArgs?.()
    ?.getDataLoadState?.();
  const isInitialLoad = dataLoadState === undefined || dataLoadState === 1;
  if (isInitialLoad) {
    resetViewProcessStepState();
  }

  var userSettings = Xrm.Utility.getGlobalContext().userSettings;
  var currentUserId = userSettings.userId;
  var currentUserName = userSettings.userName;

  try {
    const requesterAttr = formContext.getAttribute("cr69a_requester");
    if (
      requesterAttr &&
      (!requesterAttr.getValue() || requesterAttr.getValue().length === 0)
    ) {
      requesterAttr.setValue([
        { id: currentUserId, entityType: "systemuser", name: currentUserName },
      ]);
    }
  } catch (e) {
    console.warn("Requester auto-fill skipped:", e);
  }

  showHideFields(formContext);
  onLoadDebugToggle(formContext);
  onDecisionChange(formContext);

  const readyForReview = formContext
    .getAttribute("cr69a_readyforreview")
    ?.getValue();

  if (readyForReview) {
    lockAllFields(formContext);
  }
  updateProgressTracker(formContext);
  updateRequestHelper(formContext);
  updateEditRequestsHelper(formContext);

  // After a save/refresh, showHideFields has restored the current page;
  // put the viewed step back.
  if (viewedStepKey) {
    renderViewedStep(formContext, viewedStepKey);
  }

  // The ribbon enable rules may have run before this script loaded.
  refreshViewProcessStepCommands(formContext);
}

function onAdminGovTaskListChange(executionContext) {
  const formContext = executionContext.getFormContext();
  // The real step moved, so any read-only view of an earlier step is stale.
  resetViewProcessStepState();
  refreshViewProcessStepCommands(formContext);
  showHideFields(formContext);
  updateProgressTracker(formContext);
  updateRequestHelper(formContext);
  updateEditRequestsHelper(formContext);
}

function onSoftwareProductsChange(executionContext) {
  const formContext = executionContext.getFormContext();
  updateSoftwareAcquisitionVisibility(formContext);
}

function updateSoftwareAcquisitionVisibility(formContext) {
  const softwareAttr = formContext.getAttribute("cr69a_software_products");
  const acquisitionCtrl = formContext.getControl(
    "cr69a_howwillthesoftwarebeacquired",
  );
  const requestDetailsSection = formContext.ui.tabs
    .get("General")
    ?.sections.get("section_request_details");

  if (!softwareAttr || !acquisitionCtrl) return;

  if (!requestDetailsSection || !requestDetailsSection.getVisible()) {
    acquisitionCtrl.setVisible(false);
    return;
  }

  const show = softwareAttr.getValue() === 971270000;
  acquisitionCtrl.setVisible(show);
}

function onLoadDebugToggle(formContext) {
  var debugMode = localStorage.getItem("debugMode") === "true";

  if (debugMode) {
    const adminGovTaskListValue = formContext
      .getAttribute("new_admingovernanceprocessstep")
      .getValue();
    const fields = [];

    if (adminGovTaskListValue === BPF_STAGES.DRAFT_BUSINESS_CASE) {
      fields.push(
        "cr69a_initialbusinesscasesubmitted",
        "cr69a_initialbusinesscasesubmitteddate",
      );
    }

    if (adminGovTaskListValue === BPF_STAGES.FINAL_BUSINESS_CASE) {
      fields.push(
        "cr69a_finalbusinesscasesubmitted",
        "cr69a_finalbusinesscasesubmitteddate",
      );
    }

    fields.forEach(function (fieldName) {
      var ctrl = formContext.getControl(fieldName);
      if (ctrl) {
        ctrl.setVisible(true);
      }
    });

    const section = formContext.ui.tabs
      .get("General")
      ?.sections.get("admin_tools_section");
    section?.setVisible(true);

    console.log("Debug mode ON: showing hidden fields.");
  }
}

const DECISIONS = {
  ISSUE_LCID: 971270000,
  NOT_AN_IT_GOV_REQUEST: 971270001,
  NOT_APPROVED_BY_GRB: 971270002,
  CLOSE_REQUEST: 971270003,
};

function onDecisionChange(formContext) {
  console.log("on decision change");
  const decision = formContext.getAttribute("easi_decision")?.getValue();
  const lcid_section = formContext.ui.tabs
    .get("General")
    ?.sections.get("section_complete_lcid");
  const next_steps_section = formContext.ui.tabs
    .get("General")
    ?.sections.get("section_complete_next_steps");

  if (decision === DECISIONS.ISSUE_LCID) {
    formContext.getControl("lcid_quick_view")?.setVisible(true);
    lcid_section?.setVisible(true);
  } else if (decision === DECISIONS.NOT_AN_IT_GOV_REQUEST) {
    formContext.getControl("lcid_quick_view")?.setVisible(false);
    lcid_section?.setVisible(false);
    next_steps_section?.setVisible(false);
  } else if (decision === DECISIONS.NOT_APPROVED_BY_GRB) {
    formContext.getControl("lcid_quick_view")?.setVisible(false);
    lcid_section?.setVisible(false);
    next_steps_section?.setVisible(true);
  } else if (decision === DECISIONS.CLOSE_REQUEST) {
    formContext.getControl("lcid_quick_view")?.setVisible(false);
    lcid_section?.setVisible(false);
    next_steps_section?.setVisible(false);
  }
}

function getCurrentPageName(formContext) {
  const isNew = !formContext.data.entity.getId();
  const stage = formContext
    .getAttribute("new_admingovernanceprocessstep")
    ?.getValue();

  // new record should start at request type page
  return isNew ? "REQUEST_TYPE" : STAGE_TO_PAGE[stage] || "INTAKE";
}

function showHideFields(formContext) {
  const pageName = getCurrentPageName(formContext);

  showPage(formContext, pageName);
  updateBusinessCaseSectionContent(formContext, pageName);

  updateSoftwareAcquisitionVisibility(formContext);

  if (shouldLockRequest(formContext, pageName)) {
    lockAllFields(formContext);
  }
}

function shouldLockRequest(formContext, pageName) {
  const readyForReview = formContext
    .getAttribute("cr69a_readyforreview")
    ?.getValue();
  if (readyForReview) {
    return true;
  }

  const requestStatus = formContext.getAttribute("cr69a_status")?.getValue();
  if (requestStatus === REQUEST_STATUS.CLOSED) {
    return true;
  }

  return pageName === "FINISHED";
}

function showPage(formContext, pageName) {
  setVisibleSections(formContext, PAGES[pageName] || []);
}

function setVisibleSections(formContext, sectionNames) {
  const tab = formContext.ui.tabs.get("General");
  if (!tab) return console.error("Tab not found: General");

  const visibleSections = new Set(sectionNames);

  ALL_SECTIONS.forEach((sectionName) => {
    const section = tab.sections.get(sectionName);
    if (!section) return console.warn(`Section not found: ${sectionName}`);
    section.setVisible(visibleSections.has(sectionName));
  });
}

function updateBusinessCaseSectionContent(
  formContext,
  pageName,
  { showSubmit = true } = {},
) {
  const isBusinessCasePage = pageName === "BUSINESS_CASE";
  const isFinalBusinessCasePage = pageName === "FINAL_BUSINESS_CASE";

  setBusinessCaseControlVisible(
    formContext,
    "WebResource_business_case_review_header",
    isBusinessCasePage,
  );
  setBusinessCaseControlVisible(
    formContext,
    "WebResource_business_case_submit",
    isBusinessCasePage && showSubmit,
  );
  setBusinessCaseControlVisible(
    formContext,
    "WebResource_final_business_case_review_header",
    isFinalBusinessCasePage,
  );
  setBusinessCaseControlVisible(
    formContext,
    "WebResource_final_business_case_submit",
    isFinalBusinessCasePage && showSubmit,
  );
}

function setBusinessCaseControlVisible(formContext, controlName, visible) {
  const control = formContext.getControl(controlName);
  if (!control) {
    console.warn(`Control not found: ${controlName}`);
    return;
  }

  control.setVisible(visible);
}

function lockAllFields(formContext) {
  if (parent.lockAllFields) {
    parent.lockAllFields(formContext);
  } else {
    console.warn("lockAllFields function not found on parent window");
  }
}

function updateProgressTracker(formContext, attempt = 0) {
  const tab = formContext.ui.tabs.get("General");
  const trackerSectionVisible = tab?.sections
    .get("section_progress_tracker")
    ?.getVisible();

  if (!trackerSectionVisible) {
    if (attempt < 20) {
      setTimeout(() => updateProgressTracker(formContext, attempt + 1), 300);
    }
    return;
  }

  const statusValue = formContext
    .getAttribute("new_admingovernanceprocessstep")
    ?.getValue();

  const webResourceControl = formContext.getControl(
    "WebResource_progress_tracker",
  );
  if (!webResourceControl || !statusValue) {
    if (attempt < 20) {
      setTimeout(() => updateProgressTracker(formContext, attempt + 1), 300);
    }
    return;
  }

  webResourceControl.getContentWindow().then(
    (contentWindow) => {
      if (typeof contentWindow.updateProgress === "function") {
        contentWindow.updateProgress(statusValue);
      }
      if (typeof contentWindow.refreshProgressTracker === "function") {
        contentWindow.refreshProgressTracker();
      } else if (attempt < 20) {
        setTimeout(() => updateProgressTracker(formContext, attempt + 1), 300);
      }
    },
    () => {
      if (attempt < 20) {
        setTimeout(() => updateProgressTracker(formContext, attempt + 1), 300);
      }
    },
  );
}

function updateRequestHelper(formContext, attempt = 0) {
  const controls = formContext?.ui?.controls;
  if (!controls?.forEach) {
    if (attempt < 20) {
      setTimeout(() => updateRequestHelper(formContext, attempt + 1), 300);
    }
    return;
  }

  let foundRefreshHook = false;
  const refreshTasks = [];

  controls.forEach((control) => {
    if (
      !control ||
      control.getControlType?.() !== "webresource" ||
      typeof control.getContentWindow !== "function"
    ) {
      return;
    }

    refreshTasks.push(
      control.getContentWindow().then(
        (contentWindow) => {
          if (typeof contentWindow.refreshRequestHelper === "function") {
            foundRefreshHook = true;
            contentWindow.refreshRequestHelper();
          }
        },
        () => {
          // Ignore inaccessible web resource windows during retries.
        },
      ),
    );
  });

  Promise.allSettled(refreshTasks).then(() => {
    if (!foundRefreshHook && attempt < 20) {
      setTimeout(() => updateRequestHelper(formContext, attempt + 1), 300);
    }
  });
}

function cleanGuid(value) {
  return value ? String(value).replace(/[{}]/g, "") : "";
}

function getEditRequestsHelperSection(formContext) {
  return formContext?.ui?.tabs
    ?.get("General")
    ?.sections?.get(EDIT_REQUESTS_HELPER_SECTION);
}

function setEditRequestsHelperSectionVisible(formContext, visible) {
  const section = getEditRequestsHelperSection(formContext);
  if (!section) {
    console.warn(`Section not found: ${EDIT_REQUESTS_HELPER_SECTION}`);
    return false;
  }

  // The helper belongs to the current step; keep it hidden while an earlier
  // step is being viewed (this check can resolve after the view was opened).
  section.setVisible(visible && !viewedStepKey);
  return true;
}

function isRequestFinished(formContext) {
  const stage = formContext
    ?.getAttribute("new_admingovernanceprocessstep")
    ?.getValue();
  const requestStatus = formContext?.getAttribute("cr69a_status")?.getValue();

  return stage === BPF_STAGES.FINISHED || requestStatus === REQUEST_STATUS.CLOSED;
}

function buildOpenEditRequestsQuery(requestId) {
  const filter =
    `${EDIT_REQUEST_REQUEST_LOOKUP} eq ${requestId}` +
    ` and ${EDIT_REQUEST_STATE} eq 0` +
    ` and (${EDIT_REQUEST_COMPLETED} ne true or ${EDIT_REQUEST_COMPLETED} eq null)`;

  return (
    `?$select=${EDIT_REQUEST_ID}` +
    `&$filter=${encodeURIComponent(filter)}` +
    "&$top=1"
  );
}

async function hasOpenEditRequests(formContext) {
  const requestId = cleanGuid(formContext?.data?.entity?.getId?.());
  const webApi = typeof Xrm !== "undefined" ? Xrm.WebApi : null;
  if (!requestId || !webApi) {
    return false;
  }

  const result = await webApi.retrieveMultipleRecords(
    EDIT_REQUEST_ENTITY,
    buildOpenEditRequestsQuery(requestId),
  );

  return (result?.entities || []).length > 0;
}

function refreshEditRequestsWebResource(formContext, attempt = 0) {
  const controls = formContext?.ui?.controls;
  if (!controls?.forEach) {
    if (attempt < 20) {
      setTimeout(
        () => refreshEditRequestsWebResource(formContext, attempt + 1),
        300,
      );
    }
    return;
  }

  let foundRefreshHook = false;
  const refreshTasks = [];

  controls.forEach((control) => {
    if (
      !control ||
      control.getControlType?.() !== "webresource" ||
      typeof control.getContentWindow !== "function"
    ) {
      return;
    }

    refreshTasks.push(
      control.getContentWindow().then(
        (contentWindow) => {
          if (
            typeof contentWindow[EDIT_REQUESTS_HELPER_REFRESH_HOOK] ===
            "function"
          ) {
            foundRefreshHook = true;
            contentWindow[EDIT_REQUESTS_HELPER_REFRESH_HOOK]();
          }
        },
        () => {
          // Ignore inaccessible web resource windows during retries.
        },
      ),
    );
  });

  Promise.allSettled(refreshTasks).then(() => {
    if (!foundRefreshHook && attempt < 20) {
      setTimeout(
        () => refreshEditRequestsWebResource(formContext, attempt + 1),
        300,
      );
    }
  });
}

function updateEditRequestsHelper(formContext) {
  if (isRequestFinished(formContext)) {
    setEditRequestsHelperSectionVisible(formContext, false);
    return;
  }

  hasOpenEditRequests(formContext)
    .then((hasRecords) => {
      const sectionFound = setEditRequestsHelperSectionVisible(
        formContext,
        hasRecords,
      );

      if (hasRecords && sectionFound) {
        refreshEditRequestsWebResource(formContext);
      }
    })
    .catch((error) => {
      console.warn("Unable to update Edit Requests helper visibility.", error);
      setEditRequestsHelperSectionVisible(formContext, false);
    });
}

function refreshEditRequestsSectionVisibility() {
  const formContext = typeof Xrm !== "undefined" ? Xrm.Page : null;
  if (formContext) {
    updateEditRequestsHelper(formContext);
  }
}

function clearCustomNotificationsOnSave(executionContext) {
  const formContext = executionContext.getFormContext();
  console.log("clearCustomNotificationsOnSave");

  formContext.ui.controls.forEach(function (control) {
    try {
      if (
        control &&
        typeof control.clearNotification === "function" &&
        typeof control.getControlType === "function" &&
        typeof control.getAttribute === "function"
      ) {
        const attribute = control.getAttribute();
        if (attribute) {
          control.clearNotification("required_check");
        }
      }
    } catch (e) {
      // Ignore unsupported controls
    }
  });
  console.log("clearCustomNotificationsOnSave end");
}

// ---------------------------------------------------------------------------
// View Process Step (read-only view of an earlier step)
// ---------------------------------------------------------------------------

/**
 * Shows a read-only view of an earlier step, or returns to the current step
 * when stepKey is null. Called by the "View Process Step" command through
 * requestViewProcessStepCommands.js.
 */
async function setViewedProcessStep(formContext, stepKey) {
  if (!formContext?.data?.entity) {
    console.warn("setViewedProcessStep: No form context provided.");
    return;
  }

  if (!stepKey) {
    if (viewedStepKey) {
      returnToCurrentStep(formContext);
    } else {
      await showViewProcessStepAlert("You are already on your current step.");
    }
    return;
  }

  const step = VIEWABLE_STEPS[stepKey];
  if (!step) {
    console.warn(`setViewedProcessStep: Unknown step "${stepKey}".`);
    return;
  }

  if (stepKey === getCurrentPageName(formContext)) {
    if (viewedStepKey) {
      returnToCurrentStep(formContext);
    } else {
      await showViewProcessStepAlert(`${step.label} is your current step.`);
    }
    return;
  }

  if (stepKey === viewedStepKey) return;

  if (!isViewableStepAvailable(formContext, stepKey)) {
    await showViewProcessStepAlert(
      `Your ${step.label} has not been submitted yet, so there is nothing to view.`,
    );
    return;
  }

  // Fields are locked while viewing, so unsaved work only exists when
  // leaving the current step.
  if (!viewedStepKey && formContext.data.entity.getIsDirty()) {
    const { confirmed } = await Xrm.Navigation.openConfirmDialog({
      title: "Unsaved changes",
      text: "Save your changes before viewing a previous step?",
      confirmButtonLabel: "Save and continue",
      cancelButtonLabel: "Cancel",
    });
    if (!confirmed) return;

    try {
      await formContext.data.save();
    } catch (error) {
      // The platform has already shown the save error to the user.
      console.warn("Save failed; staying on the current step.", error);
      return;
    }
  }

  viewedStepKey = stepKey;
  renderViewedStep(formContext, stepKey);
}

/**
 * Whether the command menu should offer stepKey right now: it was
 * submitted (or reached), it is not the current step, and it is not the
 * step already being viewed. Used by the ribbon enable rules.
 */
function canViewProcessStep(formContext, stepKey) {
  if (!formContext?.data?.entity || !VIEWABLE_STEPS[stepKey]) return false;
  if (stepKey === viewedStepKey) return false;
  if (stepKey === getCurrentPageName(formContext)) return false;
  return isViewableStepAvailable(formContext, stepKey);
}

function isViewableStepAvailable(formContext, stepKey) {
  if (!formContext.data.entity.getId()) return false;

  const step = VIEWABLE_STEPS[stepKey];
  const submittedAttr =
    step.submittedAttribute && formContext.getAttribute(step.submittedAttribute);
  if (submittedAttr) {
    return submittedAttr.getValue() === true;
  }

  const stage = formContext
    .getAttribute("new_admingovernanceprocessstep")
    ?.getValue();
  const stageIndex = STAGE_ORDER.indexOf(stage);
  return (
    stageIndex !== -1 &&
    stageIndex > STAGE_ORDER.indexOf(step.reachedAfterStage)
  );
}

function renderViewedStep(formContext, stepKey) {
  const step = VIEWABLE_STEPS[stepKey];

  setVisibleSections(formContext, step.sections);
  updateBusinessCaseSectionContent(formContext, stepKey, { showSubmit: false });
  updateSoftwareAcquisitionVisibility(formContext);
  lockControlsForViewMode(formContext);
  hideSubgridCommandBarsForViewMode(formContext);

  // The request helper reads getViewedProcessStep to show a "previous step"
  // card instead of the current step's guidance.
  updateRequestHelper(formContext);
  refreshViewProcessStepCommands(formContext);
}

function returnToCurrentStep(formContext) {
  resetViewProcessStepState();
  showHideFields(formContext);
  onDecisionChange(formContext);
  updateEditRequestsHelper(formContext);
  updateRequestHelper(formContext);
  refreshViewProcessStepCommands(formContext);
}

/**
 * Re-evaluates the "View Process Step" ribbon enable rules, which depend on
 * in-memory state the platform cannot observe.
 */
function refreshViewProcessStepCommands(formContext) {
  try {
    formContext?.ui?.refreshRibbon?.();
  } catch (e) {
    console.warn("Unable to refresh the command bar.", e);
  }
}

/** The step being viewed ({ key, label }), or null on the current step. */
function getViewedProcessStep() {
  return viewedStepKey
    ? { key: viewedStepKey, label: VIEWABLE_STEPS[viewedStepKey].label }
    : null;
}

/** Undoes everything view mode changed, without re-rendering sections. */
function resetViewProcessStepState() {
  viewedStepKey = null;

  viewModeDisabledControls.forEach((control) => {
    try {
      control.setDisabled(false);
    } catch (e) {
      // Control may belong to a form that has since been unloaded.
    }
  });
  viewModeDisabledControls = [];

  viewModeHiddenCommandBars.forEach((bar) => {
    bar.style.display = "";
  });
  viewModeHiddenCommandBars.clear();
}

/**
 * Disables every enabled field control and remembers which ones, so
 * returning restores exactly those. Controls locked for other reasons
 * (read-only on the form, ready for review, closed) stay locked. This
 * intentionally does not use lockAllFields, whose subgrid handling is
 * permanent.
 */
function lockControlsForViewMode(formContext) {
  formContext.data.entity.attributes.forEach((attr) => {
    attr.controls.forEach((control) => {
      try {
        if (control.getDisabled?.() === false) {
          control.setDisabled(true);
          viewModeDisabledControls.push(control);
        }
      } catch (e) {
        console.warn("Unable to lock control for view mode", control, e);
      }
    });
  });
}

function hideSubgridCommandBarsForViewMode(formContext) {
  formContext.ui.controls.forEach((control) => {
    if (control?.getControlType?.() !== "subgrid") return;

    const gridName = control.getName();

    // Grids in newly shown sections render later and re-render on refresh.
    if (!control.__itgovViewModeOnLoadAttached) {
      control.addOnLoad(() => {
        if (viewedStepKey) hideCommandBarsForGrid(gridName);
      });
      control.__itgovViewModeOnLoadAttached = true;
    }

    hideCommandBarsForGrid(gridName);
    setTimeout(() => {
      if (viewedStepKey) hideCommandBarsForGrid(gridName);
    }, 500);
  });
}

function hideCommandBarsForGrid(gridName) {
  // Same DOM lookup as hideSubgridCommandBar in commonJSLibrary.js.
  const doc = window.parent?.document || document;
  const bars = Array.from(doc.querySelectorAll('[data-id*="commandBar"]'));

  bars.forEach((bar) => {
    const commandBarId = bar.getAttribute("data-id") || "";
    let belongsToGrid = commandBarId.includes(gridName);

    let ancestor = bar.parentElement;
    while (!belongsToGrid && ancestor) {
      belongsToGrid = ancestor.getAttribute?.("data-id") === gridName;
      ancestor = ancestor.parentElement;
    }

    // Only track bars this code hid, so bars hidden by lockAllFields stay hidden.
    if (belongsToGrid && bar.style.display !== "none") {
      bar.style.display = "none";
      viewModeHiddenCommandBars.add(bar);
    }
  });
}

function showViewProcessStepAlert(text) {
  return Xrm.Navigation.openAlertDialog({ text });
}

// Ribbon scripts and web resources may run in a different frame from this
// form script (see parent.lockAllFields in commonJSLibrary.js), so expose
// the API on this window, its parent and the top window.
function exposeViewProcessStepApi(name, fn) {
  [window, window.parent, window.top].forEach((host) => {
    try {
      if (host) host[name] = fn;
    } catch (e) {
      // Host window not accessible; callers try the others.
    }
  });
}

exposeViewProcessStepApi("ITGov_SetViewedProcessStep", setViewedProcessStep);
exposeViewProcessStepApi("ITGov_GetViewedProcessStep", getViewedProcessStep);
exposeViewProcessStepApi("ITGov_CanViewProcessStep", canViewProcessStep);
