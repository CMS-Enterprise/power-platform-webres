const GRT_MEETING_DATE_FIELD = "new_grtmeetingdate";
const GRB_REVIEW_MEETING_DATE_FIELD = "new_grbreviewmeetingdate";

// new_process_target_step option-set values
const PROCESS_TARGET_STEP_GRT_MEETING = 971270002;
const PROCESS_TARGET_STEP_GRB_REVIEW_MEETING = 971270004;

const ACTIVITY_TYPES = {
  ProgressToNewStep: 216640000,
  IssueALifeCycleID: 216640001,
  NotAnITGovernanceRequest: 216640002,
  NotApprovedByGRB: 216640003,
  CloseRequest: 216640004,
  EditRequest: 216640005, // not used in this context; separate quick create
  ReopenRequest: 216640006,
  SetAdminLead: 216640007,
  UpdateRequestDetails: 216640008,
  ReassignRequester: 216640009,
};

const ACTIVITY_TITLES = {
  216640000: "Progress to a New Step",
  216640001: "Issue a Life Cycle ID",
  216640002: "Not an IT Gov Request",
  216640003: "Not Approved by GRB",
  216640004: "Close Request",
  216640006: "Re-open Request",
  216640007: "Set Admin Lead",
  216640008: "Make Changes to Request",
  216640009: "Reassign Requester",
};

const WHY_CLOSING_FIELD = "cr3ee_whyareyouclosingthisrequest";
const WHY_REOPENING_FIELD = "new_whyareyoureopeningthisrequest";

const REQUEST_CHANGE_FIELD_MAP = {
  new_requesttitle: "new_name",
  new_requestbusinessneed: "cr3ee_business_need_multi",
};

let requestChangesInitialized = false;
let requestChangesInitializationPromise = null;

const FIELD_DEFAULT_LABELS = {
  [WHY_CLOSING_FIELD]: "Why are you closing this request?",
  [WHY_REOPENING_FIELD]: "Why are you reopening this request?",
};

const TYPE_FIELD_LABELS = {
  [ACTIVITY_TYPES.NotAnITGovernanceRequest]: {
    [WHY_CLOSING_FIELD]: "Why is this not an IT Governance request?",
  },
  [ACTIVITY_TYPES.NotApprovedByGRB]: {
    [WHY_CLOSING_FIELD]: "Why was this request not approved by the GRB?",
  },
  [ACTIVITY_TYPES.CloseRequest]: {
    [WHY_CLOSING_FIELD]: "Why are you closing this request?",
  },
  [ACTIVITY_TYPES.ReopenRequest]: {
    [WHY_REOPENING_FIELD]: "Why are you reopening this request?",
  },
};

// cr3ee_lifecycleid option-set values
// 216640000 = Generate new LCID
const LIFECYCLE_ID_SELECTION_GENERATE_NEW = 216640000;

// All fields managed by the quick create rules
const ALL_FIELDS = [
  "cr3ee_lifecycleid",
  "cr3ee_lcid",
  "new_lcidtype",
  "new_lcidcomponent",
  "new_lcidisshortened",
  "new_lcidislowit",
  "cr3ee_projectcostbaseline",
  "cr3ee_expirationdate",
  "cr3ee_scopeofthelifecycleid",
  "cr3ee_trbconsult",
  "cr3ee_reason",
  "new_process_target_step",
  WHY_CLOSING_FIELD,
  "new_requester_feedback",
  "new_recommendationsforthegrb",
  "new_additionalinformation",
  "new_adminnote",
  "cr3ee_nextsteps",
  WHY_REOPENING_FIELD,
  GRT_MEETING_DATE_FIELD,
  GRB_REVIEW_MEETING_DATE_FIELD,
  "new_adminlead",
  "new_newrequester",
  "new_previousrequester",
  ...Object.keys(REQUEST_CHANGE_FIELD_MAP),
];

// Config per activity type
const TYPE_RULES = {
  [ACTIVITY_TYPES.ProgressToNewStep]: {
    show: [
      "new_requester_feedback",
      "new_recommendationsforthegrb",
      "new_additionalinformation",
      "new_adminnote",
    ],
    hide: [
      "cr3ee_lifecycleid",
      "cr3ee_lcid",
      "new_lcidtype",
      "new_lcidcomponent",
      "new_lcidisshortened",
      "new_lcidislowit",
      "cr3ee_projectcostbaseline",
      "cr3ee_expirationdate",
      "cr3ee_scopeofthelifecycleid",
      "cr3ee_trbconsult",
      "cr3ee_reason",
      WHY_CLOSING_FIELD,
      "cr3ee_nextsteps",
      WHY_REOPENING_FIELD,
      GRT_MEETING_DATE_FIELD,
      GRB_REVIEW_MEETING_DATE_FIELD,
    ],
    require: ["new_process_target_step"],
  },

  [ACTIVITY_TYPES.IssueALifeCycleID]: {
    show: [
      "cr3ee_lifecycleid",
      "cr3ee_nextsteps",
      "cr3ee_trbconsult",
      "cr3ee_projectcostbaseline",
      "new_additionalinformation",
      "new_adminnote",
    ],
    hide: [
      "cr3ee_lcid",
      "new_lcidtype",
      "new_lcidislowit",
      "new_lcidcomponent",
      "new_lcidisshortened",
      "cr3ee_scopeofthelifecycleid",
      "cr3ee_expirationdate",
      "cr3ee_reason",
      "new_process_target_step",
      WHY_CLOSING_FIELD,
      "new_requester_feedback",
      "new_recommendationsforthegrb",
      WHY_REOPENING_FIELD,
      GRT_MEETING_DATE_FIELD,
      GRB_REVIEW_MEETING_DATE_FIELD,
    ],
    require: ["cr3ee_lifecycleid", "cr3ee_nextsteps", "cr3ee_trbconsult"],
  },

  [ACTIVITY_TYPES.NotAnITGovernanceRequest]: {
    show: [WHY_CLOSING_FIELD, "new_additionalinformation", "new_adminnote"],
    hide: [
      "cr3ee_lifecycleid",
      "cr3ee_lcid",
      "new_lcidtype",
      "new_lcidcomponent",
      "new_lcidisshortened",
      "new_lcidislowit",
      "cr3ee_projectcostbaseline",
      "cr3ee_expirationdate",
      "cr3ee_scopeofthelifecycleid",
      "cr3ee_trbconsult",
      "cr3ee_reason",
      "new_process_target_step",
      "new_requester_feedback",
      "new_recommendationsforthegrb",
      "cr3ee_nextsteps",
      WHY_REOPENING_FIELD,
      GRT_MEETING_DATE_FIELD,
      GRB_REVIEW_MEETING_DATE_FIELD,
    ],
    require: [],
  },

  [ACTIVITY_TYPES.NotApprovedByGRB]: {
    show: [
      WHY_CLOSING_FIELD,
      "new_recommendationsforthegrb",
      "new_additionalinformation",
      "new_adminnote",
      "cr3ee_nextsteps",
    ],
    hide: [
      "cr3ee_lifecycleid",
      "cr3ee_lcid",
      "new_lcidtype",
      "new_lcidcomponent",
      "new_lcidisshortened",
      "new_lcidislowit",
      "cr3ee_projectcostbaseline",
      "cr3ee_expirationdate",
      "cr3ee_scopeofthelifecycleid",
      "cr3ee_trbconsult",
      "cr3ee_reason",
      "new_process_target_step",
      "new_requester_feedback",
      WHY_REOPENING_FIELD,
      GRT_MEETING_DATE_FIELD,
      GRB_REVIEW_MEETING_DATE_FIELD,
    ],
    require: [WHY_CLOSING_FIELD],
  },

  [ACTIVITY_TYPES.CloseRequest]: {
    show: [WHY_CLOSING_FIELD, "new_additionalinformation", "new_adminnote"],
    hide: [
      "cr3ee_lifecycleid",
      "cr3ee_lcid",
      "new_lcidtype",
      "new_lcidcomponent",
      "new_lcidisshortened",
      "new_lcidislowit",
      "cr3ee_projectcostbaseline",
      "cr3ee_expirationdate",
      "cr3ee_scopeofthelifecycleid",
      "cr3ee_trbconsult",
      "cr3ee_reason",
      "new_process_target_step",
      "new_requester_feedback",
      "new_recommendationsforthegrb",
      "cr3ee_nextsteps",
      WHY_REOPENING_FIELD,
      GRT_MEETING_DATE_FIELD,
      GRB_REVIEW_MEETING_DATE_FIELD,
    ],
    require: [WHY_CLOSING_FIELD],
  },

  [ACTIVITY_TYPES.ReopenRequest]: {
    show: [WHY_REOPENING_FIELD, "new_additionalinformation", "new_adminnote"],
    hide: [
      "cr3ee_lifecycleid",
      "cr3ee_lcid",
      "new_lcidtype",
      "new_lcidcomponent",
      "new_lcidisshortened",
      "new_lcidislowit",
      "cr3ee_projectcostbaseline",
      "cr3ee_expirationdate",
      "cr3ee_scopeofthelifecycleid",
      "cr3ee_trbconsult",
      "cr3ee_reason",
      "new_process_target_step",
      "new_requester_feedback",
      "new_recommendationsforthegrb",
      "cr3ee_nextsteps",
      WHY_CLOSING_FIELD,
      GRT_MEETING_DATE_FIELD,
      GRB_REVIEW_MEETING_DATE_FIELD,
    ],
    require: [],
  },

  [ACTIVITY_TYPES.SetAdminLead]: {
    show: ["new_adminlead", "cr3ee_reason"],
    hide: [
      "cr3ee_lifecycleid",
      "cr3ee_lcid",
      "new_lcidtype",
      "new_lcidcomponent",
      "new_lcidisshortened",
      "new_lcidislowit",
      "cr3ee_projectcostbaseline",
      "cr3ee_expirationdate",
      "cr3ee_scopeofthelifecycleid",
      "cr3ee_trbconsult",
      "new_process_target_step",
      WHY_CLOSING_FIELD,
      "new_requester_feedback",
      "new_recommendationsforthegrb",
      "new_additionalinformation",
      "new_adminnote",
      "cr3ee_nextsteps",
      WHY_REOPENING_FIELD,
      GRT_MEETING_DATE_FIELD,
      GRB_REVIEW_MEETING_DATE_FIELD,
    ],
    require: ["new_adminlead", "cr3ee_reason"],
  },

  [ACTIVITY_TYPES.UpdateRequestDetails]: {
    show: [...Object.keys(REQUEST_CHANGE_FIELD_MAP), "cr3ee_reason"],
    require: ["cr3ee_reason"],
  },

  [ACTIVITY_TYPES.ReassignRequester]: {
    show: ["new_newrequester", "cr3ee_reason"],
    require: ["new_newrequester", "cr3ee_reason"],
  },
};

function onLoad(executionContext) {
  const formContext = executionContext.getFormContext();

  formContext.data.entity.addOnSave(preventUninitializedRequestChangesSave);
  applyRules(formContext);
  updateProcessTargetStepVisibility(formContext);
  updateLifecycleIdSelectionVisibility(formContext);
  applyActivityLogFieldHelp(formContext);
  initializeRequestChangeFields(formContext);
}

function onActivityTypeChange(executionContext) {
  const formContext = executionContext.getFormContext();

  applyRules(formContext);
  updateProcessTargetStepVisibility(formContext);
  updateLifecycleIdSelectionVisibility(formContext);
  applyActivityLogFieldHelp(formContext);
  initializeRequestChangeFields(formContext);
}

function applyActivityLogFieldHelp(formContext) {
  window.ITGov_ActivityLogFieldHelp?.apply?.(formContext);
}

function preventUninitializedRequestChangesSave(saveContext) {
  const formContext = saveContext.getFormContext();
  const activityType = formContext
    .getAttribute("cr3ee_activitytype")
    ?.getValue();

  if (
    activityType === ACTIVITY_TYPES.UpdateRequestDetails &&
    !requestChangesInitialized
  ) {
    saveContext.getEventArgs().preventDefault();
    formContext.ui.setFormNotification(
      "Wait for the current Request values to finish loading before saving.",
      "ERROR",
      "request-changes-not-loaded",
    );
  }
}

async function initializeRequestChangeFields(formContext) {
  const activityType = formContext
    .getAttribute("cr3ee_activitytype")
    ?.getValue();

  if (activityType !== ACTIVITY_TYPES.UpdateRequestDetails) {
    return;
  }

  if (requestChangesInitialized) {
    return;
  }

  if (requestChangesInitializationPromise) {
    return requestChangesInitializationPromise;
  }

  requestChangesInitializationPromise = loadRequestChangeFields(formContext);

  try {
    await requestChangesInitializationPromise;
  } finally {
    requestChangesInitializationPromise = null;
  }
}

async function loadRequestChangeFields(formContext) {
  const requestLookup = formContext.getAttribute("new_systemintake")?.getValue();
  const requestId = requestLookup?.[0]?.id?.replace(/[{}]/g, "");
  const missingFields = Object.keys(REQUEST_CHANGE_FIELD_MAP).filter(
    (fieldName) => !formContext.getAttribute(fieldName),
  );

  if (!requestId) {
    formContext.ui.setFormNotification(
      "A related Request is required before its values can be loaded.",
      "ERROR",
      "request-changes-not-loaded",
    );
    return;
  }

  if (missingFields.length > 0) {
    console.error(
      "[activityLogQuickCreate] Request change fields are missing from the form",
      missingFields,
    );
    formContext.ui.setFormNotification(
      "The Request change fields are not configured on this form. Close the form and contact your system administrator.",
      "ERROR",
      "request-changes-not-loaded",
    );
    return;
  }

  setRequestChangeControlsDisabled(formContext, true);
  Xrm.Utility.showProgressIndicator("Loading current Request values...");

  try {
    const requestFields = Object.values(REQUEST_CHANGE_FIELD_MAP);
    const request = await Xrm.WebApi.retrieveRecord(
      "new_systemintake",
      requestId,
      `?$select=${requestFields.join(",")}`,
    );

    Object.entries(REQUEST_CHANGE_FIELD_MAP).forEach(
      ([activityLogField, requestField]) => {
        const attribute = formContext.getAttribute(activityLogField);
        if (!attribute) return;

        attribute.setValue(request[requestField] ?? null);
        attribute.setSubmitMode("always");
      },
    );

    requestChangesInitialized = true;
    formContext.ui.clearFormNotification("request-changes-not-loaded");
  } catch (error) {
    console.error(
      "[activityLogQuickCreate] unable to load Request values",
      error,
    );
    formContext.ui.setFormNotification(
      "The current Request values could not be loaded. Close this form and try again.",
      "ERROR",
      "request-changes-not-loaded",
    );
  } finally {
    Xrm.Utility.closeProgressIndicator();
    setRequestChangeControlsDisabled(formContext, !requestChangesInitialized);
  }
}

function setRequestChangeControlsDisabled(formContext, disabled) {
  Object.keys(REQUEST_CHANGE_FIELD_MAP).forEach((fieldName) => {
    formContext.getControl(fieldName)?.setDisabled(disabled);
  });
}

function onProcessTargetStepChange(executionContext) {
  const formContext = executionContext.getFormContext();

  updateProcessTargetStepVisibility(formContext);
  updateProgressToNewStepTitle(formContext);
}

function onLifecycleIDSelectionChange(executionContext) {
  const formContext = executionContext.getFormContext();
  updateLifecycleIdSelectionVisibility(formContext);
  applyActivityLogFieldHelp(formContext);
}

function updateLifecycleIdSelectionVisibility(formContext) {
  const activityType = formContext
    .getAttribute("cr3ee_activitytype")
    ?.getValue();

  // Only manage these fields for Issue a Life Cycle ID
  if (activityType !== ACTIVITY_TYPES.IssueALifeCycleID) {
    setVisible(formContext, "cr3ee_lcid", false);
    setRequired(formContext, "cr3ee_lcid", false);
    clearValue(formContext, "cr3ee_lcid");

    setVisible(formContext, "cr3ee_expirationdate", false);
    setRequired(formContext, "cr3ee_expirationdate", false);
    clearValue(formContext, "cr3ee_expirationdate");

    setVisible(formContext, "cr3ee_scopeofthelifecycleid", false);
    clearValue(formContext, "cr3ee_scopeofthelifecycleid");

    return;
  }

  const lifecycleIdSelection = formContext
    .getAttribute("cr3ee_lifecycleid")
    ?.getValue();

  if (lifecycleIdSelection === LIFECYCLE_ID_SELECTION_GENERATE_NEW) {
    // Generate new LCID
    setVisible(formContext, "cr3ee_lcid", false);
    setRequired(formContext, "cr3ee_lcid", false);
    clearValue(formContext, "cr3ee_lcid");

    setVisible(formContext, "cr3ee_expirationdate", true);
    setRequired(formContext, "cr3ee_expirationdate", true);
    setVisible(formContext, "new_lcidtype", true);
    setRequired(formContext, "new_lcidtype", true);
    setVisible(formContext, "new_lcidcomponent", true);
    setRequired(formContext, "new_lcidcomponent", true);
    setVisible(formContext, "new_lcidisshortened", true);
    setRequired(formContext, "new_lcidisshortened", true);
    setVisible(formContext, "new_lcidislowit", true);
    setRequired(formContext, "new_lcidislowit", true);

    setVisible(formContext, "cr3ee_scopeofthelifecycleid", true);
  } else {
    // Use existing LCID
    setVisible(formContext, "cr3ee_lcid", true);
    setRequired(formContext, "cr3ee_lcid", true);

    setVisible(formContext, "cr3ee_expirationdate", false);
    setRequired(formContext, "cr3ee_expirationdate", false);
    clearValue(formContext, "cr3ee_expirationdate");

    setVisible(formContext, "cr3ee_scopeofthelifecycleid", false);
    clearValue(formContext, "cr3ee_scopeofthelifecycleid");
  }
}

function updateProcessTargetStepVisibility(formContext) {
  const activityType = formContext
    .getAttribute("cr3ee_activitytype")
    ?.getValue();
  const stepValue = formContext
    .getAttribute("new_process_target_step")
    ?.getValue();

  const grtDateAttr = formContext.getAttribute(GRT_MEETING_DATE_FIELD);
  const grbReviewDateAttr = formContext.getAttribute(
    GRB_REVIEW_MEETING_DATE_FIELD,
  );

  setVisible(formContext, GRT_MEETING_DATE_FIELD, false);
  setVisible(formContext, GRB_REVIEW_MEETING_DATE_FIELD, false);
  setRequired(formContext, GRT_MEETING_DATE_FIELD, false);
  setRequired(formContext, GRB_REVIEW_MEETING_DATE_FIELD, false);

  if (activityType !== ACTIVITY_TYPES.ProgressToNewStep) {
    clearValue(formContext, GRT_MEETING_DATE_FIELD);
    clearValue(formContext, GRB_REVIEW_MEETING_DATE_FIELD);
    return;
  }

  if (stepValue === PROCESS_TARGET_STEP_GRT_MEETING) {
    setVisible(formContext, GRT_MEETING_DATE_FIELD, true);

    if (grbReviewDateAttr) {
      grbReviewDateAttr.setValue(null);
    }
  } else if (stepValue === PROCESS_TARGET_STEP_GRB_REVIEW_MEETING) {
    setVisible(formContext, GRB_REVIEW_MEETING_DATE_FIELD, true);

    if (grtDateAttr) {
      grtDateAttr.setValue(null);
    }
  } else {
    if (grtDateAttr) {
      grtDateAttr.setValue(null);
    }
    if (grbReviewDateAttr) {
      grbReviewDateAttr.setValue(null);
    }
  }
}

function updateProgressToNewStepTitle(formContext) {
  const activityType = formContext
    .getAttribute("cr3ee_activitytype")
    ?.getValue();

  if (activityType !== ACTIVITY_TYPES.ProgressToNewStep) {
    return;
  }

  const stepAttr = formContext.getAttribute("new_process_target_step");
  const activityAttr = formContext.getAttribute("new_activity");

  if (!stepAttr || !activityAttr) return;

  const stepValue = stepAttr.getValue();
  if (stepValue === null || stepValue === undefined) {
    activityAttr.setValue(ACTIVITY_TITLES[ACTIVITY_TYPES.ProgressToNewStep]);
    return;
  }

  const stepText = stepAttr.getText();
  if (!stepText) {
    activityAttr.setValue(ACTIVITY_TITLES[ACTIVITY_TYPES.ProgressToNewStep]);
    return;
  }

  activityAttr.setValue("Request moved to " + stepText);
}

function applyRules(formContext) {
  const activityType = formContext
    .getAttribute("cr3ee_activitytype")
    ?.getValue();
  const rules = TYPE_RULES[activityType];

  ALL_FIELDS.forEach((fieldName) => setRequired(formContext, fieldName, false));

  if (!rules) {
    ALL_FIELDS.forEach((fieldName) =>
      setVisible(formContext, fieldName, false),
    );
    applyFieldLabels(formContext, activityType);
    setVisible(formContext, "new_additionalinformation", true);
    setVisible(formContext, "new_adminnote", true);
    return;
  }

  applyFieldLabels(formContext, activityType);
  ALL_FIELDS.forEach((fieldName) => setVisible(formContext, fieldName, false));

  (rules.show || []).forEach((fieldName) =>
    setVisible(formContext, fieldName, true),
  );

  (rules.require || []).forEach((fieldName) => {
    setVisible(formContext, fieldName, true);
    setRequired(formContext, fieldName, true);
  });

  (rules.hide || []).forEach((fieldName) => {
    setRequired(formContext, fieldName, false);
    setVisible(formContext, fieldName, false);
  });

  if (activityType === ACTIVITY_TYPES.ProgressToNewStep) {
    updateProgressToNewStepTitle(formContext);
  } else {
    setActivityLogTitle(formContext, ACTIVITY_TITLES[activityType]);
  }
}

function setVisible(formContext, logicalName, visible) {
  const ctrl = formContext.getControl(logicalName);
  if (!ctrl) return;
  ctrl.setVisible(visible);
}

function setLabel(formContext, logicalName, label) {
  const ctrl = formContext.getControl(logicalName);
  if (!ctrl || typeof ctrl.setLabel !== "function") return;
  ctrl.setLabel(label);
}

function applyFieldLabels(formContext, activityType) {
  Object.entries(FIELD_DEFAULT_LABELS).forEach(([logicalName, label]) => {
    setLabel(formContext, logicalName, label);
  });

  Object.entries(TYPE_FIELD_LABELS[activityType] || {}).forEach(
    ([logicalName, label]) => {
      setLabel(formContext, logicalName, label);
    },
  );
}

function setRequired(formContext, logicalName, required) {
  const attr = formContext.getAttribute(logicalName);
  if (!attr) return;
  attr.setRequiredLevel(required ? "required" : "none");
}

function clearValue(formContext, logicalName) {
  const attr = formContext.getAttribute(logicalName);
  if (!attr) return;
  attr.setValue(null);
}

function setActivityLogTitle(formContext, title) {
  // 1) Set the Dataverse column on the form (this is the supported part)
  const activityAttr = formContext?.getAttribute("new_activity");
  if (activityAttr) {
    activityAttr.setValue(title);
  } else {
    console.log("could not find new_activity");
  }

  // 2) Try to find the header DOM across likely contexts, with retries
  const MAX_ATTEMPTS = 30; // ~3s total with 100ms delay
  const DELAY_MS = 100;

  let attempts = 0;

  const findHeader = () => {
    attempts++;

    // Try current document first
    let header =
      document.querySelector("[data-id='quickHeaderTitle']") ||
      document.querySelector("[data-id='header_title']"); // fallback selector if needed

    // Try parent document (host) next
    if (!header && typeof parent !== "undefined" && parent.document) {
      header =
        parent.document.querySelector("[data-id='quickHeaderTitle']") ||
        parent.document.querySelector("[data-id='header_title']");
    }

    // Try dialog iframes (some hosts render quick create in an iframe)
    if (!header) {
      const docList = [];
      docList.push(...document.querySelectorAll("iframe"));
      if (typeof parent !== "undefined" && parent.document) {
        docList.push(...parent.document.querySelectorAll("iframe"));
      }
      for (const frame of docList) {
        try {
          const d = frame.contentDocument || frame.contentWindow?.document;
          if (!d) continue;
          header =
            d.querySelector("[data-id='quickHeaderTitle']") ||
            d.querySelector("[data-id='header_title']");
          if (header) break;
        } catch (e) {
          // cross-origin or inaccessible iframe; ignore
        }
      }
    }

    if (header) {
      header.textContent = title;
      // Re-apply after reflow (defensive)
      setTimeout(() => {
        if (header && header.textContent !== title) {
          header.textContent = title;
        }
      }, 250);
      return true;
    }

    if (attempts < MAX_ATTEMPTS) {
      setTimeout(findHeader, DELAY_MS);
      return false;
    }

    console.log("header not found after retries");
    return false;
  };

  // Start the search (slight delay to let dialog mount)
  setTimeout(findHeader, 50);
}
