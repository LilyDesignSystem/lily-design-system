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

import { syncPopover, toggleOpened } from "./Popover";
import { keepOpenThroughOpeningRelease } from "./context-menu-release";

/**
 * ContextMenu — a menu that appears on right-click or long-press
 *
 * Headless Angular component. Renders the semantic HTML root with the
 * kebab-case class hook `context-menu` and the consumer-provided `className`.
 * Ships zero CSS; the consumer styles via the class hook.
 */
let nextSubjectId = 0;

@Component({
    selector: "lily-context-menu",
    standalone: true,
    template: `<div
    #menu
    class="context-menu {{ className() }}"
    role="menu"
    [attr.aria-label]="subjectLabel() ? null : label() || null"
    [attr.aria-labelledby]="subjectLabel() ? subjectId : null"
    popover="auto"
    (toggle)="open.set(toggled($event))"
    (keydown)="onKeydown($event)"
      (click)="onMenuClick($event)"
  >@if (subjectLabel()) {<div class="context-menu-subject" [id]="subjectId" role="none">{{ subjectLabel() }}</div>}<ng-content /></div>`,
    changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ContextMenu implements OnInit {
    private readonly lilyHost = inject(ElementRef);

    readonly label = input<string>("");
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
                    () =>
                        this.menu()
                            ?.nativeElement.querySelector<HTMLElement>("[role='menuitem']")
                            ?.focus(),
                    { injector },
                );
            }
        });
    }

    /** Roving focus over the `role="menuitem"` descendants (WAI-ARIA APG menu pattern). */
    // A chosen item closes the menu, by pointer or key (tasks.md P75-T2a). The browser hands focus back to the opener.
    protected onMenuClick(event: MouseEvent): void {
        const item = (event.target as Element | null)?.closest?.("[role='menuitem']");
        if (item && item.getAttribute("aria-disabled") !== "true") this.open.set(false);
    }

    protected onKeydown(event: KeyboardEvent): void {
        // Alt, Ctrl and Meta arrows are the browser's, Back and Forward among them (tasks.md P69-T2).
        if (event.altKey || event.ctrlKey || event.metaKey) return;
        const root = event.currentTarget as HTMLElement;
        const items = Array.from(root.querySelectorAll<HTMLElement>("[role='menuitem']"));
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
                this.open.set(false);
                break;
        }
    }

    ngOnInit(): void {
        const host: HTMLElement = this.lilyHost.nativeElement;
        warnMissingName(
            "ContextMenu",
            this.label() || this.subjectLabel(),
            host.getAttribute("aria-label"),
            host.getAttribute("aria-labelledby"),
        );
    }
}
