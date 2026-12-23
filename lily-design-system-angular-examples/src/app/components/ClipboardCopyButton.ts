import {
    booleanAttribute,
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
import { createClipboardCopy } from "./clipboard-copy";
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
        [disabled]="disabled()"
        [attr.aria-disabled]="ariaDisabled() ? 'true' : null"
        [attr.aria-label]="label() || ariaLabel() || null"
        [attr.aria-labelledby]="ariaLabelledby() || null"
        [attr.data-copied]="copied()"
        (click)="press($event)"
    ><ng-content /></button>`,
    host: {
        "[attr.aria-disabled]": "null",
        "[attr.aria-label]": "null",
        "[attr.aria-labelledby]": "null",
    },
    changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ClipboardCopyButton implements OnInit {
    /** Disable the native button or keep it focusable with aria-disabled. */
    readonly disabled = input(false, { transform: booleanAttribute });
    readonly ariaDisabled = input(false, { alias: "aria-disabled", transform: booleanAttribute });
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
    private readonly clipboard = createClipboardCopy((value) => this.copied.set(value));

    constructor() {
        inject(DestroyRef).onDestroy(this.clipboard.cancel);
    }

    protected async press(event: MouseEvent): Promise<void> {
        if (
            event.defaultPrevented ||
            (event.currentTarget as HTMLButtonElement).matches(':disabled, [aria-disabled="true"]')
        )
            return;
        return this.clipboard.copy({
            source: () => {
                const copy = this.copy();
                return copy ? copy() : this.text();
            },
            duration: this.duration(),
            success: () => this.copySuccess.emit(),
            failure: (error) => this.copyError.emit(error),
            fallback: () => {
                const fallback = this.fallback();
                if (fallback) selectText(fallback);
            },
        });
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
