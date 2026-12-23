import { IInputs, IOutputs } from "./generated/ManifestTypes";

/*
 * Model-driven form sections cannot be collapsed natively, and a PCF control
 * only renders inside its own field slot. This control renders a header in
 * that slot and hides/shows every *other* control in its section through the
 * form API. Section visibility itself is left to the form scripts.
 *
 * PCF does not expose the form context, so the form API is reached through the
 * global Xrm.Page object, which is still available to controls hosted on
 * model-driven forms.
 */

interface FormAttribute {
  getName(): string;
}

interface FormControl {
  getName(): string;
  getVisible(): boolean;
  setVisible(visible: boolean): void;
  getAttribute?(): FormAttribute | null | undefined;
}

interface ItemCollection<T> {
  get(name: string): T | null | undefined;
  forEach(callback: (item: T) => void): void;
}

interface FormSection {
  getName(): string;
  controls: ItemCollection<FormControl>;
}

interface FormTab {
  sections: ItemCollection<FormSection>;
}

interface FormPage {
  ui?: { tabs?: ItemCollection<FormTab> };
  data?: {
    entity?: {
      getEntityName?(): string;
      addOnSave?(handler: () => void): void;
      removeOnSave?(handler: () => void): void;
    };
  };
}

const MAX_SECTION_LOOKUPS = 20;
const SECTION_LOOKUP_DELAY_MS = 300;
const STORAGE_PREFIX = "itgov.collapsibleSection";

export class CollapsibleSection
  implements ComponentFramework.StandardControl<IInputs, IOutputs>
{
  private container!: HTMLDivElement;
  private button!: HTMLButtonElement;
  private label!: HTMLSpanElement;
  private context!: ComponentFramework.Context<IInputs>;

  private collapsed = false;
  private initialized = false;
  private lookupTimer: number | undefined;
  private saveHandlerRegistered = false;

  /** Controls this header hid, so only those are re-shown on expand. */
  private hiddenControls: FormControl[] = [];

  private readonly onSave = (): void => {
    if (this.collapsed && this.getEnum("expandOnSave") === "yes") {
      this.setCollapsed(false, false);
    }
  };

  public init(
    context: ComponentFramework.Context<IInputs>,
    _notifyOutputChanged: () => void,
    _state: ComponentFramework.Dictionary,
    container: HTMLDivElement,
  ): void {
    this.context = context;

    this.button = document.createElement("button");
    this.button.type = "button";
    this.button.className = "itgov-collapsible__header";
    this.button.setAttribute("aria-expanded", "true");
    this.button.addEventListener("click", () => {
      this.setCollapsed(!this.collapsed, true);
    });

    const chevron = document.createElement("span");
    chevron.className = "itgov-collapsible__chevron";
    chevron.setAttribute("aria-hidden", "true");

    this.label = document.createElement("span");
    this.label.className = "itgov-collapsible__label";

    this.button.append(chevron, this.label);

    this.container = document.createElement("div");
    this.container.className = "itgov-collapsible";
    this.container.appendChild(this.button);
    container.appendChild(this.container);
  }

  public updateView(context: ComponentFramework.Context<IInputs>): void {
    this.context = context;
    this.label.textContent =
      context.parameters.headerText.raw ?? this.getSectionName();

    if (!this.initialized) {
      this.initialized = true;
      this.applyInitialState(0);
    }
  }

  public getOutputs(): IOutputs {
    // The bound field is only a placeholder; never write to it.
    return {};
  }

  public destroy(): void {
    if (this.lookupTimer !== undefined) {
      window.clearTimeout(this.lookupTimer);
    }
    if (this.saveHandlerRegistered) {
      this.getPage()?.data?.entity?.removeOnSave?.(this.onSave);
    }
    // Leave the form usable if the control is unloaded while collapsed.
    this.showHiddenControls();
  }

  private applyInitialState(attempt: number): void {
    // Sections and their controls may not be registered yet on first render.
    if (!this.findSection()) {
      if (attempt < MAX_SECTION_LOOKUPS) {
        this.lookupTimer = window.setTimeout(
          () => this.applyInitialState(attempt + 1),
          SECTION_LOOKUP_DELAY_MS,
        );
      } else {
        console.warn(
          `CollapsibleSection: section "${this.getSectionName()}" not found.`,
        );
        this.button.disabled = true;
      }
      return;
    }

    this.registerSaveHandler();

    const remembered = this.readRememberedState();
    const startCollapsed =
      remembered ?? this.getEnum("defaultState") === "collapsed";

    this.setCollapsed(startCollapsed, false);
  }

  private setCollapsed(collapsed: boolean, userInitiated: boolean): void {
    this.collapsed = collapsed;
    this.button.setAttribute("aria-expanded", String(!collapsed));
    this.container.classList.toggle("itgov-collapsible--collapsed", collapsed);

    if (collapsed) {
      this.hideSectionControls();
    } else {
      this.showHiddenControls();
    }

    if (userInitiated) {
      this.writeRememberedState(collapsed);
    }
  }

  private hideSectionControls(): void {
    const section = this.findSection();
    if (!section) return;

    const placeholder = this.getPlaceholderFieldName();

    section.controls.forEach((control) => {
      if (this.isPlaceholderControl(control, placeholder)) return;
      if (!control.getVisible()) return;

      control.setVisible(false);
      if (!this.hiddenControls.includes(control)) {
        this.hiddenControls.push(control);
      }
    });
  }

  private showHiddenControls(): void {
    this.hiddenControls.forEach((control) => {
      try {
        control.setVisible(true);
      } catch {
        // Control may have been removed from the form; ignore.
      }
    });
    this.hiddenControls = [];
  }

  private isPlaceholderControl(
    control: FormControl,
    placeholderField: string | undefined,
  ): boolean {
    if (!placeholderField) return false;
    try {
      return control.getAttribute?.()?.getName() === placeholderField;
    } catch {
      return false;
    }
  }

  private findSection(): FormSection | undefined {
    const tabs = this.getPage()?.ui?.tabs;
    const sectionName = this.getSectionName();
    if (!tabs || !sectionName) return undefined;

    const tabName = this.context.parameters.tabName?.raw?.trim();
    if (tabName) {
      return tabs.get(tabName)?.sections.get(sectionName) ?? undefined;
    }

    let found: FormSection | undefined;
    tabs.forEach((tab) => {
      found ??= tab.sections.get(sectionName) ?? undefined;
    });
    return found;
  }

  private registerSaveHandler(): void {
    if (this.saveHandlerRegistered) return;
    const entity = this.getPage()?.data?.entity;
    if (entity?.addOnSave) {
      entity.addOnSave(this.onSave);
      this.saveHandlerRegistered = true;
    }
  }

  private getPage(): FormPage | undefined {
    const xrm = (window as unknown as { Xrm?: { Page?: FormPage } }).Xrm;
    return xrm?.Page;
  }

  private getSectionName(): string {
    return this.context.parameters.sectionName.raw?.trim() ?? "";
  }

  private getPlaceholderFieldName(): string | undefined {
    return this.context.parameters.placeholderField.attributes?.LogicalName;
  }

  private getEnum(
    name: "defaultState" | "rememberState" | "expandOnSave",
  ): string {
    return String(this.context.parameters[name].raw ?? "");
  }

  private storageKey(): string {
    const entity =
      this.getPage()?.data?.entity?.getEntityName?.() ?? "unknown";
    return `${STORAGE_PREFIX}.${entity}.${this.getSectionName()}`;
  }

  private readRememberedState(): boolean | undefined {
    if (this.getEnum("rememberState") !== "yes") return undefined;
    try {
      const value = window.sessionStorage.getItem(this.storageKey());
      return value === null ? undefined : value === "collapsed";
    } catch {
      return undefined;
    }
  }

  private writeRememberedState(collapsed: boolean): void {
    if (this.getEnum("rememberState") !== "yes") return;
    try {
      window.sessionStorage.setItem(
        this.storageKey(),
        collapsed ? "collapsed" : "expanded",
      );
    } catch {
      // Storage can be unavailable (private mode, policy); state just won't persist.
    }
  }
}
