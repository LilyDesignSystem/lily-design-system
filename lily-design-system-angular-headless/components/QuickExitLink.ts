import {
    ChangeDetectionStrategy,
    Component,
    DestroyRef,
    effect,
    inject,
    input,
    output,
} from "@angular/core";
import { DOCUMENT } from "@angular/common";
import { quickExit, watchShiftShortcut } from "./quick-exit";

/**
 * QuickExitLink — a link that leaves the page at once for a safe site, for a person who may be at risk from someone
 * who can see their screen. Activating it emits `exit`, then replaces the current history entry with `href`, so Back
 * does not return. With `shortcut` (the default), Shift pressed on its own three times leaves from anywhere on the
 * page. The logic is shared/quick-exit.ts. See components/quick-exit-link/AGENTS.md.
 */
@Component({
    selector: "lily-quick-exit-link",
    standalone: true,
    template: `<a
        class="quick-exit-link {{ className() }}"
        [attr.href]="href()"
        rel="nofollow noreferrer"
        [attr.aria-label]="label() || null"
        (click)="onClick($event)"
        ><ng-content
    /></a>`,
    changeDetection: ChangeDetectionStrategy.OnPush,
})
export class QuickExitLink {
    /** The safe page to leave for. */
    readonly href = input<string>("");
    /** aria-label when the visible text alone is not enough. */
    readonly label = input<string>("");
    /** Leave when Shift is pressed on its own three times in a row. */
    readonly shortcut = input<boolean>(true);
    readonly className = input<string>("");
    /** Emitted just before leaving. */
    readonly exit = output<void>();

    private readonly document = inject(DOCUMENT);
    private watched: { destroy(): void } | undefined;

    constructor() {
        effect(() => {
            this.watched?.destroy();
            this.watched = this.shortcut()
                ? watchShiftShortcut(this.document, () => this.leave())
                : undefined;
        });
        inject(DestroyRef).onDestroy(() => this.watched?.destroy());
    }

    onClick(event: Event): void {
        event.preventDefault();
        this.leave();
    }

    private leave(): void {
        quickExit(this.href(), () => this.exit.emit());
    }
}
