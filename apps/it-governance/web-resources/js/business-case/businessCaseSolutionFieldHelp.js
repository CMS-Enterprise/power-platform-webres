(function () {
  var NOTIFICATION_ID_SUFFIX = "_itgov_help";
  var PROS_HELP =
    "Summarize how the technology or tools meet user and stakeholder requirements. Include the immediate impact to your team or project and the downstream impact to CMS, other systems, or other users if this solution is selected.";
  var CONS_HELP =
    "Summarize how the technology or tools may not meet user and stakeholder requirements. Include downsides if this solution is selected and the immediate and downstream impacts if it is not selected.";

  var FIELD_HELP = {
    cr69a_sumary:
      "Include a brief summary of the proposed IT solution and associated software products, the implementation approach and phases, costs such as services, software, and operations and maintenance, and potential acquisition approaches.",
    cr69a_acquisitionapproachmulti:
      "Describe how the products and services required to deliver the system will be acquired. Address the contract vehicle, whether it is an IDIQ, sole source versus competition, small-business set-asides, and any other relevant information.",
    cr69a_targetcontractaward:
      "If you are unsure, estimate the date. Use mm/dd/yyyy format.",
    cr69a_targetcompletionofdevelopmentwork:
      "If you are unsure, estimate the date. Use mm/dd/yyyy format.",
    cr69a_zerotrustprinciplealignment:
      "Learn more about Zero Trust and CMS Zero Trust policies at https://security.cms.gov/learn/zero-trust.",
    cr69a_pros: PROS_HELP,
    cr69a_prosmulti: PROS_HELP,
    cr69a_cons: CONS_HELP,
    cr69a_consmulti: CONS_HELP,
    cr69a_costimpact:
      "Include old systems going away, contract hours or new full-time employees that will not be needed, and other direct or indirect savings.",
  };

  function getFormContext(executionContext) {
    if (
      executionContext &&
      typeof executionContext.getFormContext === "function"
    ) {
      return executionContext.getFormContext();
    }

    if (typeof Xrm !== "undefined" && Xrm.Page) {
      return Xrm.Page;
    }

    return null;
  }

  function showFieldHelp(formContext, fieldName, message) {
    var attribute = formContext.getAttribute(fieldName);
    if (!attribute || !attribute.controls) return;

    var notificationId = fieldName + NOTIFICATION_ID_SUFFIX;

    attribute.controls.forEach(function (control) {
      if (!control || typeof control.addNotification !== "function") return;

      control.clearNotification(notificationId);
      if (!message) return;

      var notification = {
        messages: [message],
        notificationLevel: "RECOMMENDATION",
        uniqueId: notificationId,
      };
      if (fieldName === "cr69a_zerotrustprinciplealignment") {
        notification.actions = [
          {
            message: "Open CMS Zero Trust policy information.",
            actions: [
              function () {
                var url = "https://security.cms.gov/learn/zero-trust";
                if (
                  typeof Xrm !== "undefined" &&
                  Xrm.Navigation &&
                  typeof Xrm.Navigation.openUrl === "function"
                ) {
                  Xrm.Navigation.openUrl(url);
                } else {
                  window.open(url, "_blank", "noopener,noreferrer");
                }
              },
            ],
          },
        ];
      }
      control.addNotification(notification);
    });
  }

  window.ITGov_BusinessCaseSolutionFieldHelpOnLoad = function (
    executionContext,
  ) {
    var formContext = getFormContext(executionContext);

    if (!formContext) {
      console.log("[businessCaseSolutionFieldHelp] form context unavailable");
      return;
    }

    Object.keys(FIELD_HELP).forEach(function (fieldName) {
      showFieldHelp(formContext, fieldName, FIELD_HELP[fieldName]);
    });
  };
})();
