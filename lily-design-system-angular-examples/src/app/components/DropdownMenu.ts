import {
    afterNextRender,
    afterRenderEffect,
    ChangeDetectionStrategy,
    Component,
    effect,
    ElementRef,
    inject,
    Injector,
    input,
    model,
    viewChild,
    OnInit,
} from "@angular/core";
import { warnMissingName } from "./dev-warning";

import { ownItems, popupMenuKeydown } from "./menu-keys";
import { applyPartAttributes, type PartAttributes } from "./part-attributes";
import { popoverSupported, syncPopover, toggleOpened } from "./Popover";

let nextId = 0;
const ITEMS = "[role='menuitem'], [role='menuitemcheckbox'], [role='menuitemradio']";

// The attributes the component owns on its two parts; a consumer's cannot replace them.
const TRIGGER_OWN = [
    "type",
    "aria-haspopup",
    "aria-expanded",
    "aria-label",
    "aria-labelledby",
    "aria-controls",
    "command",
    "commandfor",
    "popovertarget",
];
const POPUP_OWN = ["id", "role", "tabindex", "aria-label", "aria-labelledby", "popover", "hidden"];

/**
 * DropdownMenu — a menu that opens below a trigger button
 *
 * Headless Angular component. Renders the semantic HTML root with the
 * kebab-case class hook `dropdown-menu` and the consumer-provided `className`.
 * Ships zero CSS; the consumer styles via the class hook.
 */
@Component({
    selector: "lily-dropdown-menu",
    standalone: true,
    template: `<div class="dropdown-menu {{ className() }}">
    <button
      #trigger
      type="button"
      class="dropdown-menu-trigger"
      aria-haspopup="true"
      [attr.aria-expanded]="open()"
      [attr.aria-label]="label() || ariaLabel() || null"
      [attr.aria-labelledby]="ariaLabelledby() || null"
      [attr.aria-controls]="menuId"
      command="toggle-popover"
      [attr.commandfor]="menuId"
      [attr.popovertarget]="menuId"
      (click)="onTriggerClick($event)"
      (keydown)="onTriggerKeydown($event)"
    ><ng-content select="[trigger]">{{ label() }}</ng-content></button>
    <div
      #menu
      [id]="menuId"
      class="dropdown-menu-popup"
      role="menu"
      tabindex="-1"
      [attr.aria-label]="subjectLabel() ? null : menuLabel() || label() || ariaLabel() || null"
      [attr.aria-labelledby]="subjectLabel() ? subjectId : menuLabel() ? null : ariaLabelledby() || null"
      popover="auto"
      (toggle)="open.set(toggled($event))"
      (keydown)="onKeydown($event)"
      (click)="onMenuClick($event)"
    >@if (subjectLabel()) {<div class="dropdown-menu-subject" [id]="subjectId" role="none">{{ subjectLabel() }}</div>}<ng-content /></div>
  </div>`,
    host: { "[attr.aria-label]": "null", "[attr.aria-labelledby]": "null" },
    changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DropdownMenu implements OnInit {
    readonly label = input<string>("");
    /** The id of visible text that names this, written as `aria-labelledby`; it goes on the element inside, not the host. */
    readonly ariaLabelledby = input<string | undefined>(undefined, { alias: "aria-labelledby" });
    /** An accessible name written as `aria-label`; like `label`, it goes on the element inside, not the host. */
    readonly ariaLabel = input<string | undefined>(undefined, { alias: "aria-label" });
    /** Whose record or what the menu acts on, in the consumer's words: a non-interactive first part, .dropdown-menu-subject, that names the menu (aria-labelledby). */
    readonly subjectLabel = input<string>("");
    /**
     * The menu's own name, when it differs from the button's: a trigger that shows the current value ("English") keeps that
     * text in its `label` ("Language: English", WCAG 2.5.3) while the menu is named "Language". Defaults to `label`;
     * `subjectLabel` wins over both (tasks.md P87-T16).
     */
    readonly menuLabel = input<string | undefined>(undefined);
    /**
     * Where focus goes when Enter, Space or ArrowDown opens the menu: "checked", the checked radio or checkbox item, or else
     * the first; "first", always the first item, for a menu of actions followed by a group of choices (tasks.md P85-T8).
     */
    readonly initialFocus = input<"checked" | "first">("checked");
    /**
     * More attributes for the trigger button (.dropdown-menu-trigger): `disabled`, `data-*`, a class, or a style that sets
     * `anchor-name` for CSS anchor positioning. Its class joins the hook; a click on it is heard on the component's tag;
     * the ARIA and popover attributes stay the component's (tasks.md P85-T8).
     */
    readonly triggerAttributes = input<PartAttributes | undefined>(undefined);
    /**
     * More attributes for the popup (.dropdown-menu-popup), such as a style with `position-anchor`. Its class joins the hook;
     * the role, ARIA and popover attributes stay the component's (tasks.md P85-T8).
     */
    readonly popupAttributes = input<PartAttributes | undefined>(undefined);
    /** Whether the menu is open. Two-way bindable; Escape sets it to false. */
    readonly open = model<boolean>(false);
    readonly className = input<string>("");

    protected readonly menuId = `dropdown-menu-${++nextId}`;
    protected readonly subjectId = `${this.menuId}-subject`;
    protected readonly toggled = toggleOpened;
    private readonly menu = viewChild<ElementRef<HTMLElement>>("menu");
    private readonly trigger = viewChild<ElementRef<HTMLButtonElement>>("trigger");

    constructor() {
        // popover="auto" (tasks.md P18-T11): the trigger's command="toggle-popover" opens and closes the menu, Escape
        // and light dismiss come from the browser, and the toggle event writes `open` back. Without the API the click
        // toggles `open` and syncPopover sets `hidden`.
        afterRenderEffect(() => {
            const menu = this.menu()?.nativeElement;
            if (menu) syncPopover(menu, this.open());
        });
        // Attributes on the two parts, taken off again before new ones go on (tasks.md P85-T8).
        effect((onCleanup) => {
            const trigger = this.trigger()?.nativeElement;
            if (trigger)
                onCleanup(applyPartAttributes(trigger, this.triggerAttributes(), TRIGGER_OWN));
        });
        effect((onCleanup) => {
            const menu = this.menu()?.nativeElement;
            if (menu) onCleanup(applyPartAttributes(menu, this.popupAttributes(), POPUP_OWN));
        });
        const injector = inject(Injector);
        effect(() => {
            if (this.open()) {
                afterNextRender(
                    () => {
                        const menu = this.menu()?.nativeElement;
                        if (menu) this.focusOnOpen(menu);
                    },
                    { injector },
                );
            }
        });
    }

    // Where focus goes when the menu opens (tasks.md P85-T8): "first" is the checked item, or else the first.
    private openFocus: "first" | "last" | "menu" = "first";

    private focusOnOpen(menu: HTMLElement): void {
        const items = ownItems(menu);
        const target =
            this.openFocus === "menu" || items.length === 0
                ? menu
                : this.openFocus === "last"
                  ? items[items.length - 1]
                  : (this.initialFocus() === "checked" &&
                        items.find((item) => item.getAttribute("aria-checked") === "true")) ||
                    items[0];
        target?.focus();
        this.openFocus = "first";
    }

    /** Enter, Space and ArrowDown open on the checked or first item, ArrowUp on the last (APG menu button). */
    protected onTriggerKeydown(event: KeyboardEvent): void {
        if (event.altKey || event.ctrlKey || event.metaKey) return;
        if (event.key === "Enter" || event.key === " ") this.openFocus = "first";
        else if (event.key === "ArrowDown" || event.key === "ArrowUp") {
            event.preventDefault();
            this.openFocus = event.key === "ArrowDown" ? "first" : "last";
            if (this.open()) return;
            const menu = this.menu()?.nativeElement;
            // `source` makes the trigger the popup's anchor, as a click does, so an ArrowDown opening is placed under it too.
            if (menu && popoverSupported(menu))
                menu.showPopover({ source: this.trigger()?.nativeElement } as never);
            else this.open.set(true);
        }
    }

    protected onTriggerClick(event: MouseEvent): void {
        // A click from a pointer has a detail of 1 or more; Enter and Space give 0 (tasks.md P85-T8).
        if (event.detail > 0) this.openFocus = "menu";
        const menu = this.menu()?.nativeElement;
        if (menu && !popoverSupported(menu)) this.open.set(!this.open());
    }

    // Closing puts focus back on the trigger while it is still in the menu (APG menu button). The browser's own return
    // goes to whatever had focus before the menu opened, and in WebKit, which never focuses a clicked button, that is
    // nothing: focus stayed on the closed menu (tasks.md P96-T26, P96-T35). Focus an item's action moved elsewhere stays.
    private close(): void {
        if (this.menu()?.nativeElement.contains(document.activeElement))
            this.trigger()?.nativeElement.focus();
        this.open.set(false);
    }

    // A chosen item closes the menu, by pointer or key (tasks.md P75-T2a).
    protected onMenuClick(event: MouseEvent): void {
        const item = (event.target as Element | null)?.closest?.(ITEMS);
        if (item && item.getAttribute("aria-disabled") !== "true") this.close();
    }

    // Tab closes the menu and goes on from the trigger, after it or before it (APG menu button, tasks.md P87-T16).
    private leave(): void {
        this.trigger()?.nativeElement.focus();
        const menu = this.menu()?.nativeElement;
        if (menu && popoverSupported(menu)) menu.hidePopover();
        else this.open.set(false);
    }

    /** Roving focus over the usable items (WAI-ARIA APG menu pattern). */
    protected onKeydown(event: KeyboardEvent): void {
        popupMenuKeydown(
            event,
            event.currentTarget as HTMLElement,
            () => this.close(),
            () => this.leave(),
        );
    }

    ngOnInit(): void {
        warnMissingName("DropdownMenu", this.label(), this.ariaLabel(), this.ariaLabelledby());
    }
}
