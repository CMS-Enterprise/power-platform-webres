(function () {
  var NOTIFICATION_ID_SUFFIX = "_itgov_help";

  var FIELD_HELP = {
    new_name:
      "Your request title should match the title of your Acquisition Plan or Interagency Agreement.",
    cr3ee_business_need_multi:
      "Include an explanation of the business need, issue, or problem that this project will address. Please be brief.",
    cr3ee_proposedsolution:
      "Let us know if you have a solution in mind. Please be brief.",
    new_organizationalpriorityalignment:
      "Does this effort support any Administrator priorities or new legislative or regulatory mandates? Include any relevant deadlines.",
    cr69a_current_process_status:
      "Choose the option that best matches the status of the work in the scope of this intake. This helps the Governance Team provide the right type of guidance for your request. Some options have follow-up questions.",
    cr69a_enterprise_architecture_support:
      'If you are unsure, mark "Yes" and someone from the EA team will assess your needs. You may also reach out to EA directly at EnterpriseArchitecture@cms.hhs.gov.',
    cr69a_ai_technologies_used:
      'Select "Yes" if you are considering using AI for this request, even if you are not yet sure. This could be for new development or enhancement to an existing solution. For general AI-related questions, contact the AI team at AI@cms.hhs.gov. For targeted inquiries, reach out to the Technical Review Board (TRB) for assistance.',
    cr69a_software_products:
      "This could include commercial off-the-shelf products, infrastructure products, or other engineering and development tools. Contact the Division of Vendor and Software Management (DVSM) to learn about software and Enterprise License Agreement options at CMS. If you mark \"I'm not sure,\" someone from DVSM may contact you.",
    cr69a_howwillthesoftwarebeacquired: "Select all that apply.",
    cr69a_cmsbusinessownername:
      "This person owns a line of business related to this request and will champion the request moving forward.",
    cr69a_cmsprojectproductmanager:
      "This person may be contacted for follow-ups and to understand the state of the contract.",
    cr69a_collaborators:
      "Select all teams you have collaborated with and disclose the name of each person you worked with. This helps the Governance Team locate additional information about your request.",
    new_protectedcmsdataused:
      "Protected CMS data includes Personally Identifiable Information (PII), Protected Health Information (PHI), and other Controlled Unclassified Information (CUI), such as commercially sensitive or proprietary data. CMS-controlled information systems or environments are owned, operated, or formally authorized by CMS, with CMS responsible for security, access controls, continuous monitoring, and compliance with federal and agency policies. Examples include the Integrated Data Repository and Chronic Conditions Data Warehouse.",
    cr3ee_currentannualspending:
      "Enter the total estimated cost of this work if it is currently being performed (e.g., existing contract, FTE hours, or manual process). Enter $0 only if this is entirely new work that is not currently being done at CMS.",
    cr3ee_plannedannualspendingoffirstyear:
      "Enter the estimated total cost of this effort going forward, including all option years (e.g., total contract value per IGCE or estimated FTE hours).",
    new_businessoruserneed:
      "Include any legislative mandates or regulations that must be met, expected benefits from investing organizational resources, relevant deadlines, and the benefits of developing an IT solution for this need.",
    new_internalorexternalsupportneeded:
      "Provide a brief summary of any internal or external collaborations that you anticipate needing.",
    new_currentprocess:
      "Provide a brief summary of the solution currently in place, including associated software products and costs such as services, software, and operations and maintenance.",
    new_howwillcmsbenefit:
      "Summarize how this effort benefits CMS. Include how it supports CMS's mission and strategic goals, creates efficiencies or cost savings, or reduces risk.",
    new_successcriteria:
      "Include performance indicators that demonstrate improved business outcomes. Describe who will do what, by how much, and by when. Consider which variables will change and how that will affect stakeholders.",
    new_grt_feedback_implementation:
      "Leave this question blank until after you attend a GRT meeting. You may enter N/A if a GRT meeting was not scheduled or the GRT made no recommendations.",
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

      control.addNotification({
        messages: [message],
        notificationLevel: "RECOMMENDATION",
        uniqueId: notificationId,
      });
    });
  }

  window.ITGov_IntakeRequestFieldHelpOnLoad = function (executionContext) {
    var formContext = getFormContext(executionContext);

    if (!formContext) {
      console.log("[intakeRequestFieldHelp] form context not available");
      return;
    }

    Object.keys(FIELD_HELP).forEach(function (fieldName) {
      showFieldHelp(formContext, fieldName, FIELD_HELP[fieldName]);
    });
  };
})();
