console.log("Common JS library loaded");

function hideSubgridCommandBar(executionContext) {
  setTimeout(() => {
    const subgrid = executionContext?.getEventSource?.();
    const subgridName = subgrid?.getName?.();

    if (!subgridName) {
      console.warn("Unable to identify the subgrid whose command bar should be hidden.");
      return;
    }

    const document = window.parent.document;
    const commandBars = Array.from(
      document.querySelectorAll('[data-id*="commandBar"]')
    ).filter((bar) => {
      const commandBarId = bar.getAttribute("data-id") || "";
      if (commandBarId.includes(subgridName)) return true;

      let ancestor = bar.parentElement;
      while (ancestor) {
        if (ancestor.getAttribute?.("data-id") === subgridName) return true;
        ancestor = ancestor.parentElement;
      }

      return false;
    });

    commandBars.forEach((bar) => {
      bar.style.display = "none";
    });

    if (commandBars.length === 0) {
      console.warn(`Command bar not found for subgrid: ${subgridName}`);
    }
  }, 500);
}

parent.lockAllFields = function (formContext, options = {}) {
  if (!formContext) {
    console.warn("lockAllFields: No form context provided.");
    return;
  }

  let lockedCount = 0;
  const subgridsFound = [];
  const editableSubgrids = new Set(options.editableSubgrids || []);

  // Disable all attribute-based controls
  formContext.data.entity.attributes.forEach((attr) => {
    attr.controls.forEach((ctrl) => {
      try {
        ctrl.setDisabled(true);
        lockedCount++;
      } catch (e) {
        console.error("Failed to disable control", ctrl.getName(), e);
      }
    });
  });

  // Find and handle ALL subgrids automatically
  formContext.ui.controls.forEach((control) => {
    // Check if this control is a subgrid
    if (control.getControlType && control.getControlType() === "subgrid") {
      const gridName = control.getName();
      subgridsFound.push(gridName);

      console.log(`Found subgrid: ${gridName}`);

      if (editableSubgrids.has(gridName)) {
        console.log(`Leaving subgrid command bar enabled: ${gridName}`);
        return;
      }

      if (!control.__lockAllFieldsCommandBarHandlerAttached) {
        control.addOnLoad(hideSubgridCommandBar);
        control.__lockAllFieldsCommandBarHandlerAttached = true;
      }
    }
  });

  console.log(
    `Locked ${lockedCount} field controls and found ${subgridsFound.length} subgrids:`,
    subgridsFound
  );
};
