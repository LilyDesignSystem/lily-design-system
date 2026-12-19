import {
    ChangeDetectionStrategy,
    Component,
    DestroyRef,
    inject,
    input,
    OnInit,
    output,
    signal,
} from "@angular/core";
import { warnMissingName } from "./dev-warning";
import { selectText } from "./select-text";

/**
 * ClipboardCopyButton — a button that copies text to the clipboard
 *
 * Headless Angular component. data-copied is true for `duration` (two seconds) after a copy, for the consumer's CSS; the words that say
 * so are the consumer's. Copying needs a secure context and a user gesture, so listen for `copyError`. Ships zero CSS.
 */
@Component({
    selector: "lily-clipboard-copy-button",
    standalone: true,
    template: `<button
        class="clipboard-copy-button {{ className() }}"
        type="button"
        [attr.aria-label]="label() || ariaLabel() || null"
        [attr.aria-labelledby]="ariaLabelledby() || null"
        [attr.data-copied]="copied()"
        (click)="press()"
    ><ng-content /></button>`,
    host: { "[attr.aria-label]": "null", "[attr.aria-labelledby]": "null" },
    changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ClipboardCopyButton implements OnInit {
    /** The text to copy to the clipboard; required unless `copy` is given */
    readonly text = input<string | undefined>(undefined);
    /** Returns the text to copy at click time, after any work it needs (wins over `text`; tasks.md P85-T9) */
    readonly copy = input<(() => string | Promise<string>) | undefined>(undefined);
    /** An element whose text is selected for a manual copy when the copy fails */
    readonly fallback = input<HTMLElement | null | undefined>(undefined);
    /** Milliseconds `data-copied` stays "true" after a copy (default 2000) */
    readonly duration = input<number>(2000);
    /** Accessible name. */
    readonly label = input<string>("");
    /** The id of visible text that names this, written as `aria-labelledby`; it goes on the element inside, not the host. */
    readonly ariaLabelledby = input<string | undefined>(undefined, { alias: "aria-labelledby" });
    /** An accessible name written as `aria-label`; like `label`, it goes on the element inside, not the host. */
    readonly ariaLabel = input<string | undefined>(undefined, { alias: "aria-label" });
    /** Extra CSS classes appended to the base class. */
    readonly className = input<string>("");
    readonly copySuccess = output<void>();
    readonly copyError = output<unknown>();

    protected readonly copied = signal(false);
    private resetTimer: ReturnType<typeof setTimeout> | undefined;

    constructor() {
        inject(DestroyRef).onDestroy(() => clearTimeout(this.resetTimer));
    }

    protected async press(): Promise<void> {
        clearTimeout(this.resetTimer);
        this.copied.set(false);
        try {
            const copy = this.copy();
            // `text` is required unless `copy` is given; no default text is invented for neither.
            await navigator.clipboard.writeText(copy ? await copy() : this.text()!);
        } catch (error) {
            const fallback = this.fallback();
            if (fallback) selectText(fallback);
            this.copyError.emit(error);
            return;
        }
        this.copied.set(true);
        this.copySuccess.emit();
        this.resetTimer = setTimeout(() => this.copied.set(false), this.duration());
    }

    ngOnInit(): void {
        warnMissingName(
            "ClipboardCopyButton",
            this.label(),
            this.ariaLabel(),
            this.ariaLabelledby(),
        );
    }
}
