import {
    afterRenderEffect,
    ChangeDetectionStrategy,
    Component,
    ElementRef,
    input,
    model,
    output,
    viewChild,
    OnInit,
} from "@angular/core";
import { warnMissingName } from "./dev-warning";

import { popoverSupported, syncPopover, toggleOpened } from "./Popover";

let nextId = 0;

/**
 * SplitButton — a button with a primary action and a dropdown for related actions
 *
 * Headless Angular component: a `<div role="group">` holding the primary button, a menu trigger and the menu
 * (projected content). Ships zero CSS; the consumer styles via the class hooks `split-button`,
 * `split-button-primary`, `split-button-menu-trigger` and `split-button-menu`.
 *
 * The menu is `popover="auto"` (tasks.md P18-T11): the trigger's `command="toggle-popover"` opens and closes it
 * with no script, the browser closes it on Escape and on a click outside, and its `toggle` event writes `menuOpen`
 * back. Where the Popover API is missing the trigger's click toggles `menuOpen` (unless a `menuToggle` listener
 * calls `preventDefault()`) and the menu is shown or hidden with `hidden`. Ported from the Svelte reference on
 * 2026-10-30; it was a bare `<button>` stub before.
 */
@Component({
    selector: "lily-split-button",
    standalone: true,
    template: `<div class="split-button {{ className() }}" role="group" [attr.aria-label]="label() || ariaLabel() || null" [attr.aria-labelledby]="ariaLabelledby() || null">
    <button
      class="split-button-primary"
      type="button"
      [disabled]="disabled()"
      (click)="primaryClick.emit($event)"
    >{{ primaryLabel() }}</button>
    <button
      #trigger
      class="split-button-menu-trigger"
      type="button"
      [disabled]="disabled()"
      aria-haspopup="menu"
      [attr.aria-expanded]="menuOpen() ? 'true' : 'false'"
      [attr.aria-label]="menuLabel() || null"
      [attr.aria-controls]="menuId"
      command="toggle-popover"
      [attr.commandfor]="menuId"
      [attr.popovertarget]="menuId"
      (click)="onMenuToggle($event)"
    ></button>
    <div
      #menu
      class="split-button-menu"
      [id]="menuId"
      popover="auto"
      (toggle)="menuOpen.set(toggled($event))"
      (click)="onMenuClick($event)"
    ><ng-content /></div>
  </div>`,
    host: { "[attr.aria-label]": "null", "[attr.aria-labelledby]": "null" },
    changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SplitButton implements OnInit {
    /** Accessible label for the group. */
    readonly label = input<string>("");
    /** The id of visible text that names this, written as `aria-labelledby`; it goes on the element inside, not the host. */
    readonly ariaLabelledby = input<string | undefined>(undefined, { alias: "aria-labelledby" });
    /** An accessible name written as `aria-label`; like `label`, it goes on the element inside, not the host. */
    readonly ariaLabel = input<string | undefined>(undefined, { alias: "aria-label" });
    /** Visible text of the primary button. */
    readonly primaryLabel = input<string>("");
    /** Accessible label for the menu trigger. */
    readonly menuLabel = input<string>("");
    /** Whether the menu is open. Two-way bindable; the browser's toggle writes back. */
    readonly menuOpen = model<boolean>(false);
    /** Disables both buttons. */
    readonly disabled = input<boolean>(false);
    /** Extra CSS classes appended to the base class. */
    readonly className = input<string>("");
    readonly primaryClick = output<MouseEvent>();
    /** The trigger's click; call preventDefault() to keep the menu as it is. */
    readonly menuToggle = output<MouseEvent>();

    protected readonly menuId = `split-button-menu-${++nextId}`;
    protected readonly toggled = toggleOpened;
    private readonly menu = viewChild.required<ElementRef<HTMLElement>>("menu");
    private readonly trigger = viewChild.required<ElementRef<HTMLButtonElement>>("trigger");

    constructor() {
        afterRenderEffect(() => syncPopover(this.menu().nativeElement, this.menuOpen()));
    }

    protected onMenuToggle(event: MouseEvent): void {
        this.menuToggle.emit(event);
        if (event.defaultPrevented) return;
        if (!popoverSupported(this.menu().nativeElement)) this.menuOpen.set(!this.menuOpen());
    }

    // A chosen item closes the menu and focus goes back to the trigger (tasks.md P75-T2b, the APG menu button). Enter
    // and Space click the item through the consumer's menu. A disabled item and a submenu's parent (aria-controls)
    // leave it open. WebKit does not hand focus back when script hides a popover, so it is moved here.
    protected onMenuClick(event: MouseEvent): void {
        const item = (event.target as Element).closest("[role='menuitem']");
        if (
            !item ||
            item.getAttribute("aria-disabled") === "true" ||
            item.hasAttribute("aria-controls")
        )
            return;
        const hadFocus = this.menu().nativeElement.contains(document.activeElement);
        this.menuOpen.set(false);
        if (hadFocus) this.trigger().nativeElement.focus();
    }

    ngOnInit(): void {
        warnMissingName("SplitButton", this.label(), this.ariaLabel(), this.ariaLabelledby());
    }
}
