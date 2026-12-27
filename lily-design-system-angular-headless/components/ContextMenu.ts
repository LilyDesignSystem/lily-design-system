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
import { popoverSupported, syncPopover, toggleOpened } from "./Popover";
import { keepOpenThroughOpeningRelease } from "./context-menu-release";

/**
 * ContextMenu — a menu that appears on right-click or long-press
 *
 * Headless Angular component. Renders the semantic HTML root with the
 * kebab-case class hook `context-menu` and the consumer-provided `className`.
 * Ships zero CSS; the consumer styles via the class hook.
 */
let nextSubjectId = 0;
const ITEMS = "[role='menuitem'], [role='menuitemcheckbox'], [role='menuitemradio']";

@Component({
    selector: "lily-context-menu",
    standalone: true,
    template: `<div
    #menu
    class="context-menu {{ className() }}"
    role="menu"
    tabindex="-1"
    [attr.aria-label]="subjectLabel() ? null : label() || ariaLabel() || null"
    [attr.aria-labelledby]="subjectLabel() ? subjectId : ariaLabelledby() || null"
    popover="auto"
    (toggle)="open.set(toggled($event))"
    (keydown)="onKeydown($event)"
      (click)="onMenuClick($event)"
  >@if (subjectLabel()) {<div class="context-menu-subject" [id]="subjectId" role="none">{{ subjectLabel() }}</div>}<ng-content /></div>`,
    host: { "[attr.aria-label]": "null", "[attr.aria-labelledby]": "null" },
    changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ContextMenu implements OnInit {
    readonly label = input<string>("");
    /** The id of visible text that names this, written as `aria-labelledby`; it goes on the element inside, not the host. */
    readonly ariaLabelledby = input<string | undefined>(undefined, { alias: "aria-labelledby" });
    /** An accessible name written as `aria-label`; like `label`, it goes on the element inside, not the host. */
    readonly ariaLabel = input<string | undefined>(undefined, { alias: "aria-label" });
    /** Whose record or what the menu acts on, in the consumer's words: a non-interactive first part, .context-menu-subject, that names the menu (aria-labelledby). */
    readonly subjectLabel = input<string>("");
    protected readonly subjectId = `context-menu-subject-${++nextSubjectId}`;
    /** Whether the menu is visible. Two-way bindable; Escape sets it to false. */
    readonly open = model<boolean>(false);
    readonly className = input<string>("");

    protected readonly toggled = toggleOpened;
    private readonly menu = viewChild<ElementRef<HTMLElement>>("menu");

    constructor() {
        // popover="auto" with no declarative trigger (a right-click or long-press opens it, tasks.md P18-T11): `open`
        // shows it with showPopover() in the top layer; Escape and light dismiss come from the browser and the toggle
        // event writes `open` back. Positioning at the pointer stays the consumer's CSS.
        afterRenderEffect(() => {
            const menu = this.menu()?.nativeElement;
            if (menu) syncPopover(menu, this.open());
        });
        // A right-click's own release does not close the menu it opened (macOS fires contextmenu on the press; tasks.md
        // P75-T1). Watched only while the menu is open, and only in the browser (afterRenderEffect never runs on the server).
        afterRenderEffect((onCleanup) => {
            const menu = this.menu()?.nativeElement;
            if (this.open() && menu) onCleanup(keepOpenThroughOpeningRelease(menu));
        });
        const injector = inject(Injector);
        effect(() => {
            if (this.open()) {
                afterNextRender(
                    () => {
                        const menu = this.menu()?.nativeElement;
                        if (menu) (ownItems(menu)[0] ?? menu).focus();
                    },
                    { injector },
                );
            }
        });
    }

    // A chosen item closes the menu, by pointer or key (tasks.md P75-T2a). The browser hands focus back to the opener.
    protected onMenuClick(event: MouseEvent): void {
        const item = (event.target as Element | null)?.closest?.(ITEMS);
        if (item && item.getAttribute("aria-disabled") !== "true") this.open.set(false);
    }

    // Tab closes the menu first: the browser hands focus back to what had it, and its own Tab goes on from there.
    private leave(): void {
        const menu = this.menu()?.nativeElement;
        if (menu && popoverSupported(menu)) menu.hidePopover();
        else this.open.set(false);
    }

    /** Roving focus over the usable items (WAI-ARIA APG menu pattern). */
    protected onKeydown(event: KeyboardEvent): void {
        popupMenuKeydown(
            event,
            event.currentTarget as HTMLElement,
            () => this.open.set(false),
            () => this.leave(),
        );
    }

    ngOnInit(): void {
        warnMissingName(
            "ContextMenu",
            this.label() || this.subjectLabel(),
            this.ariaLabel(),
            this.ariaLabelledby(),
        );
    }
}
