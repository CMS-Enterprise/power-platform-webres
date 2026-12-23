(function () {
  const ACTIVITY_TYPE_ISSUE_LCID = 216640001;
  const NOTIFICATION_ID_SUFFIX = "_itgov_help";

  const ISSUE_LCID_FIELD_HELP = {
    cr3ee_lifecycleid:
      "Choose whether to generate a new LCID for this Request or associate an LCID that has already been issued.",
    cr3ee_lcid:
      "Select the existing LCID that should be associated with this Request. This action will not create or update the selected LCID.",
    new_lcidtype:
      "When generating a new LCID, select New System for a newly established system or Recompete for a recompeted effort.",
    new_lcidcomponent:
      "When generating a new LCID, select the CMS component responsible for the LCID. The component becomes part of the generated LCID's display name.",
    new_lcidisshortened:
      "Select Yes when the generated LCID should include the shortened designation. This adds S to its display name.",
    new_lcidislowit:
      "Select Yes when the effort qualifies as Low IT. This adds L to the generated LCID's display name.",
    cr3ee_expirationdate:
      "Enter the date on which the newly generated LCID will expire.",
    cr3ee_scopeofthelifecycleid:
      "Summarize the systems, services, contracts, or work covered by the new LCID, including relevant boundaries or exclusions.",
    cr3ee_projectcostbaseline:
      "When generating a new LCID, enter the project cost baseline to store on the LCID. This value is not used when associating an existing LCID.",
    cr3ee_trbconsult:
      "Indicate whether a Technical Review Board consultation should be recommended and how strongly it is recommended.",
    cr3ee_nextsteps:
      "Describe what the requester should do after the LCID is issued. This value is copied to the Request.",
    new_additionalinformation:
      "Add any other supporting information that should be retained with this Issue LCID activity.",
    new_adminnote:
      "Add an optional note for the Request timeline. Users who can view the Request timeline may be able to see this note.",
  };

  function forEachControl(formContext, fieldName, callback) {
    const attribute = formContext?.getAttribute?.(fieldName);
    if (!attribute?.controls) return;

    attribute.controls.forEach(function (control) {
      if (control) callback(control);
    });
  }

  function clearManagedNotifications(formContext) {
    Object.keys(ISSUE_LCID_FIELD_HELP).forEach(function (fieldName) {
      const notificationId = fieldName + NOTIFICATION_ID_SUFFIX;

      forEachControl(formContext, fieldName, function (control) {
        if (typeof control.clearNotification === "function") {
          control.clearNotification(notificationId);
        }
      });
    });
  }

  function addRecommendation(formContext, fieldName, message) {
    const notificationId = fieldName + NOTIFICATION_ID_SUFFIX;

    forEachControl(formContext, fieldName, function (control) {
      if (typeof control.addNotification !== "function") return;

      control.addNotification({
        messages: [message],
        notificationLevel: "RECOMMENDATION",
        uniqueId: notificationId,
      });
    });
  }

  function apply(formContext) {
    if (!formContext) return;

    clearManagedNotifications(formContext);

    const activityType = formContext
      .getAttribute?.("cr3ee_activitytype")
      ?.getValue?.();

    if (activityType !== ACTIVITY_TYPE_ISSUE_LCID) return;

    Object.entries(ISSUE_LCID_FIELD_HELP).forEach(function ([fieldName, message]) {
      addRecommendation(formContext, fieldName, message);
    });
  }

  window.ITGov_ActivityLogFieldHelp = { apply };
})();
