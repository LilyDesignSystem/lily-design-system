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

import { popoverSupported, syncPopover, toggleOpened } from "./Popover";

let nextId = 0;
const ITEMS = "[role='menuitem'], [role='menuitemcheckbox'], [role='menuitemradio']";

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
      [attr.aria-label]="label() || null"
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
      [attr.aria-label]="subjectLabel() ? null : label() || null"
      [attr.aria-labelledby]="subjectLabel() ? subjectId : null"
      popover="auto"
      (toggle)="open.set(toggled($event))"
      (keydown)="onKeydown($event)"
      (click)="onMenuClick($event)"
    >@if (subjectLabel()) {<div class="dropdown-menu-subject" [id]="subjectId" role="none">{{ subjectLabel() }}</div>}<ng-content /></div>
  </div>`,
    changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DropdownMenu implements OnInit {
    private readonly lilyHost = inject(ElementRef);

    readonly label = input<string>("");
    /** Whose record or what the menu acts on, in the consumer's words: a non-interactive first part, .dropdown-menu-subject, that names the menu (aria-labelledby). */
    readonly subjectLabel = input<string>("");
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
        const items = Array.from(menu.querySelectorAll<HTMLElement>(ITEMS));
        const target =
            this.openFocus === "menu"
                ? menu
                : this.openFocus === "last"
                  ? items[items.length - 1]
                  : (items.find((item) => item.getAttribute("aria-checked") === "true") ??
                    items[0]);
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
            if (menu && popoverSupported(menu)) menu.showPopover();
            else this.open.set(true);
        }
    }

    protected onTriggerClick(event: MouseEvent): void {
        // A click from a pointer has a detail of 1 or more; Enter and Space give 0 (tasks.md P85-T8).
        if (event.detail > 0) this.openFocus = "menu";
        const menu = this.menu()?.nativeElement;
        if (menu && !popoverSupported(menu)) this.open.set(!this.open());
    }

    /** Roving focus over the `role="menuitem"` descendants (WAI-ARIA APG menu pattern). */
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

    protected onKeydown(event: KeyboardEvent): void {
        // Alt, Ctrl and Meta arrows are the browser's, Back and Forward among them (tasks.md P69-T2).
        if (event.altKey || event.ctrlKey || event.metaKey) return;
        const root = event.currentTarget as HTMLElement;
        const items = Array.from(root.querySelectorAll<HTMLElement>(ITEMS));
        const index = items.indexOf(document.activeElement as HTMLElement);
        switch (event.key) {
            case "ArrowDown":
                event.preventDefault();
                items[index < items.length - 1 ? index + 1 : 0]?.focus();
                break;
            case "ArrowUp":
                event.preventDefault();
                items[index > 0 ? index - 1 : items.length - 1]?.focus();
                break;
            case "Home":
                event.preventDefault();
                items[0]?.focus();
                break;
            case "End":
                event.preventDefault();
                items[items.length - 1]?.focus();
                break;
            case "Enter":
            case " ":
                // APG menu button: Enter (and Space) activate the focused item and close the menu, and focus goes back to what
                // opened it (tasks.md P75-T2a). The items are role="menuitem" elements, not buttons, so the key does nothing by itself.
                if (index === -1) break;
                event.preventDefault();
                items[index].click();
                break;
            case "Escape":
                event.preventDefault();
                this.close();
                break;
        }
    }

    ngOnInit(): void {
        const host: HTMLElement = this.lilyHost.nativeElement;
        warnMissingName(
            "DropdownMenu",
            this.label(),
            host.getAttribute("aria-label"),
            host.getAttribute("aria-labelledby"),
        );
    }
}
