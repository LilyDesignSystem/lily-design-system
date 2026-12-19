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

/**
 * ClipboardCopyButton — a button that copies text to the clipboard
 *
 * Headless Angular component. data-copied is true for two seconds after a copy, for the consumer's CSS; the words that say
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
        (click)="copy()"
    ><ng-content /></button>`,
    host: { "[attr.aria-label]": "null", "[attr.aria-labelledby]": "null" },
    changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ClipboardCopyButton implements OnInit {
    readonly text = input.required<string>();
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

    protected async copy(): Promise<void> {
        try {
            await navigator.clipboard.writeText(this.text());
        } catch (error) {
            this.copyError.emit(error);
            return;
        }
        this.copied.set(true);
        this.copySuccess.emit();
        clearTimeout(this.resetTimer);
        this.resetTimer = setTimeout(() => this.copied.set(false), 2000);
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
