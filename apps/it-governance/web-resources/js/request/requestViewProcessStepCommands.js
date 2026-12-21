// Classic ribbon handlers for the Request "View Process Step" flyout.
//
// The view logic and its state live in intakeRequest.js (loaded only by the
// Requester View form), which exposes ITGov_SetViewedProcessStep,
// ITGov_GetViewedProcessStep and ITGov_CanViewProcessStep. This file is kept
// separate so the ribbon library never re-runs the form script's top-level
// declarations.
//
// Enable rules (ITGov_ViewProcessStep_*) must be synchronous and must never
// throw: in Unified Interface a command whose enable rule returns false is
// hidden, which is how the flyout only appears on Requester View.
(function () {
  // A section that exists on Requester View but not on Admin View. Used
  // instead of the form selector, which returns no current form when a user
  // can open only one form.
  const REQUESTER_VIEW_TAB = "General";
  const REQUESTER_VIEW_MARKER_SECTION = "section_request_type";

  const STEP_KEYS = ["INTAKE", "BUSINESS_CASE", "FINAL_BUSINESS_CASE"];

  function getFormContext(primaryControl) {
    return primaryControl?.getFormContext?.() || primaryControl;
  }

  // intakeRequest.js may run in a different frame from this ribbon library.
  function getFormScriptApi() {
    const hosts = [];
    try {
      hosts.push(window, window.parent, window.top);
    } catch (e) {
      // Ignore inaccessible frames.
    }

    for (const host of hosts) {
      try {
        if (typeof host?.ITGov_SetViewedProcessStep === "function") {
          return host;
        }
      } catch (e) {
        // Ignore inaccessible frames.
      }
    }
    return null;
  }

  function isRequesterView(formContext) {
    return !!formContext?.ui?.tabs
      ?.get(REQUESTER_VIEW_TAB)
      ?.sections?.get(REQUESTER_VIEW_MARKER_SECTION);
  }

  function safeRule(rule) {
    try {
      return !!rule();
    } catch (error) {
      console.warn("View Process Step enable rule failed:", error);
      return false;
    }
  }

  function canView(formContext, api, stepKey) {
    return (
      typeof api?.ITGov_CanViewProcessStep === "function" &&
      api.ITGov_CanViewProcessStep(formContext, stepKey)
    );
  }

  function isViewingPreviousStep(api) {
    return (
      typeof api?.ITGov_GetViewedProcessStep === "function" &&
      !!api.ITGov_GetViewedProcessStep()
    );
  }

  // ---- Enable rules ------------------------------------------------------

  /** Flyout anchor: Requester View, and at least one item to show. */
  window.ITGov_ViewProcessStep_ShowMenu = function (primaryControl) {
    return safeRule(() => {
      const formContext = getFormContext(primaryControl);
      if (!isRequesterView(formContext)) return false;

      const api = getFormScriptApi();
      return (
        isViewingPreviousStep(api) ||
        STEP_KEYS.some((stepKey) => canView(formContext, api, stepKey))
      );
    });
  };

  /** Step item: pass "INTAKE", "BUSINESS_CASE" or "FINAL_BUSINESS_CASE". */
  window.ITGov_ViewProcessStep_CanView = function (primaryControl, stepKey) {
    return safeRule(() => {
      const formContext = getFormContext(primaryControl);
      return (
        isRequesterView(formContext) &&
        canView(formContext, getFormScriptApi(), stepKey)
      );
    });
  };

  /** "Return to Current Step": only while a previous step is open. */
  window.ITGov_ViewProcessStep_IsViewingPreviousStep = function (
    primaryControl,
  ) {
    return safeRule(
      () =>
        isRequesterView(getFormContext(primaryControl)) &&
        isViewingPreviousStep(getFormScriptApi()),
    );
  };

  // ---- Actions -----------------------------------------------------------

  async function viewProcessStep(primaryControl, stepKey) {
    const formContext = getFormContext(primaryControl);
    const api = getFormScriptApi();

    if (!formContext?.data?.entity || !api) {
      console.warn(
        "View Process Step: missing form context (PrimaryControl parameter) or intakeRequest.js API.",
      );
      await Xrm.Navigation.openAlertDialog({
        text: "Viewing previous steps is not available on this form.",
      });
      return;
    }

    try {
      await api.ITGov_SetViewedProcessStep(formContext, stepKey || null);
    } catch (error) {
      console.error("Failed to change the viewed process step:", error);
      await Xrm.Navigation.openAlertDialog({
        text: "Something went wrong changing the step being viewed.",
      });
    }
  }

  // Generic handler: pass a step key, or nothing to return to the current step.
  window.ITGov_ViewProcessStep = viewProcessStep;

  window.ITGov_ViewIntakeRequest = function (primaryControl) {
    return viewProcessStep(primaryControl, "INTAKE");
  };
  window.ITGov_ViewDraftBusinessCase = function (primaryControl) {
    return viewProcessStep(primaryControl, "BUSINESS_CASE");
  };
  window.ITGov_ViewFinalBusinessCase = function (primaryControl) {
    return viewProcessStep(primaryControl, "FINAL_BUSINESS_CASE");
  };
  window.ITGov_ReturnToCurrentStep = function (primaryControl) {
    return viewProcessStep(primaryControl, null);
  };
})();
