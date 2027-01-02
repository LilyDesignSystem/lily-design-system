import {
    ChangeDetectionStrategy,
    Component,
    computed,
    effect,
    ElementRef,
    input,
    model,
    OnInit,
    signal,
    viewChild,
    viewChildren,
    inject,
    untracked,
} from "@angular/core";
import { LILY_FORM_MANAGED } from "./form-value";
import { warnMissingName } from "./dev-warning";
import { restoreOnOwnFormReset } from "./form-reset";
import { pinEntry, pinKey, pinSlots } from "./pin-keys";
import { provideFormValue } from "./form-value";

/**
 * PinInputDiv — a series of single-digit inputs for entering a PIN or OTP code
 *
 * Headless Angular component. Renders the semantic HTML root with the
 * kebab-case class hook `pin-input-div` and the consumer-provided `className`.
 * Ships zero CSS; the consumer styles via the class hook.
 */
@Component({
    selector: "lily-pin-input-div",
    providers: [provideFormValue(() => PinInputDiv, "value")],
    standalone: true,
    template: `<div class="pin-input-div {{ className() }}" role="group" [attr.aria-label]="label() || ariaLabel() || null" [attr.aria-labelledby]="ariaLabelledby() || null">
    @for (i of indexes(); track i) {
      <input
        #digit
        type="text"
        inputmode="numeric"
        maxlength="1"
        [attr.aria-labelledby]="digitName(i) ? null : ariaLabelledby() || null" [attr.aria-label]="digitName(i) || null"
        [value]="digits()[i] ?? ''"
        [disabled]="disabled()"
        (input)="onInput(i, $event)"
        (keydown)="onKeydown(i, $event)"
      />
    }
    @if (name()) {
      <input #hidden type="hidden" [attr.name]="name()" [attr.form]="form() || null" [value]="digits().join('')" [disabled]="disabled()" />
    }
  </div>`,
    host: { "[attr.aria-label]": "null", "[attr.aria-labelledby]": "null" },
    changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PinInputDiv implements OnInit {
    readonly label = input<string>("");
    /** The id of visible text that names this, written as `aria-labelledby`; it goes on the element inside, not the host. */
    readonly ariaLabelledby = input<string | undefined>(undefined, { alias: "aria-labelledby" });
    /** An accessible name written as `aria-label`; like `label`, it goes on the element inside, not the host. */
    readonly ariaLabel = input<string | undefined>(undefined, { alias: "aria-label" });
    readonly length = input<number>(4);
    /** Accessible name of one box, e.g. `(n, total) => ...`. Falls back to `label`. */
    readonly digitLabel = input<((position: number, length: number) => string) | undefined>(
        undefined,
    );
    /** The digits entered so far, as one string. Two-way bindable. */
    readonly value = model<string>("");
    /** Form field name. A form then submits the whole code, from a hidden field. */
    readonly name = input<string>("");
    /** The id of the form the code belongs to, when the component is outside it. */
    readonly form = input<string>("");
    readonly disabled = input<boolean>(false);
    readonly className = input<string>("");

    protected readonly digits = signal<string[]>([]);
    protected readonly indexes = computed(() => Array.from({ length: this.length() }, (_, i) => i));
    private readonly inputs = viewChildren<ElementRef<HTMLInputElement>>("digit");
    private readonly hidden = viewChild<ElementRef<HTMLInputElement>>("hidden");
    private initial = "";
    private readonly managed = inject(LILY_FORM_MANAGED, { self: true, optional: true });
    private readonly takeReset: () => boolean;

    constructor() {
        // The model leads: a value set from outside fills the boxes. Digits with a gap join to the same value, so
        // what is typed stays where it was typed.
        effect(() => {
            const value = this.value();
            const size = this.indexes().length;
            untracked(() => {
                const digits = this.digits();
                if (digits.length === size && digits.join("") === value) return;
                this.commit(pinSlots(digits.join("") === value ? digits : value, size));
            });
        });
        this.takeReset = restoreOnOwnFormReset(
            // The hidden field knows its owner, which `form` may put elsewhere in the document.
            () => (this.hidden() ?? this.inputs()[0])?.nativeElement.form ?? null,
            () => this.restore(pinSlots(this.kept(), this.length())),
        );
    }

    private commit(next: string[]): void {
        this.digits.set(next);
        this.value.set(next.join(""));
    }

    /** What a reset goes back to: Angular Forms has already reset its own value. */
    private kept(): string {
        return this.managed ? this.value() : this.initial;
    }

    private restore(next: string[]): void {
        this.commit(next);
        this.inputs().forEach((ref, i) => (ref.nativeElement.value = next[i] ?? ""));
    }

    ngOnInit(): void {
        warnMissingName("PinInputDiv", this.label(), this.ariaLabel(), this.ariaLabelledby());
        this.initial = this.value();
        this.digits.set(pinSlots(this.initial, this.length()));
    }

    protected digitName(index: number): string | null {
        const fn = this.digitLabel();
        return (fn ? fn(index + 1, this.length()) : this.label()) || null;
    }

    private enter(index: number, text: string, backspace = false): void {
        const reset = this.takeReset();
        const base = reset ? pinSlots(this.kept(), this.length()) : this.digits();
        const target = backspace && !base[index] && index > 0 ? index - 1 : index;
        const next = pinEntry(base, target, text);
        if (reset) this.restore(next);
        else this.commit(next);
        if (text || target !== index)
            this.inputs()[Math.min(target + text.length, this.length() - 1)]?.nativeElement.focus();
    }

    protected onInput(index: number, event: Event): void {
        const field = event.target as HTMLInputElement;
        const text = field.value;
        if (this.disabled() || field.matches(":disabled") || !/^[0-9]*$/.test(text)) {
            field.value = this.digits()[index] ?? "";
            return;
        }
        if (text.length > 1) field.value = text[0];
        this.enter(index, text);
    }

    protected onKeydown(index: number, event: KeyboardEvent): void {
        if (this.disabled()) return;
        const action = pinKey(event, event.currentTarget as HTMLInputElement, index, this.length());
        if (action === "Backspace") this.enter(index, "", true);
        else if (action !== undefined) this.inputs()[action]?.nativeElement.focus();
    }
}
