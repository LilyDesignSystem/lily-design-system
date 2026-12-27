import {
    ChangeDetectionStrategy,
    Component,
    computed,
    effect,
    input,
    model,
    OnInit,
    signal,
    untracked,
} from "@angular/core";
import { restoreOnFormReset } from "./form-reset";
import { warnMissingName } from "./dev-warning";
import { provideFormValue } from "./form-value";

let nextId = 0;

/**
 * TextAreaInputWithCharacterCounter — a multi-line text area input with a caption below that is a character counter "[number] of [maximum] characters"
 *
 * Headless Angular component: a textarea with a live count. `counterTemplate` is required, with {count} and {max} filled in:
 * the words are the consumer's, in the consumer's language. Ships zero CSS. The visible count is aria-hidden; a visually
 * hidden role="status" takes the same text once typing has paused for `announceDelay` ms (default 1000), so a run of
 * keystrokes is announced once.
 */
@Component({
    selector: "lily-text-area-input-with-character-counter",
    providers: [provideFormValue(() => TextAreaInputWithCharacterCounter, "value")],
    standalone: true,
    template: `<div class="text-area-input-with-character-counter {{ className() }}">
        <textarea [attr.name]="name() || null" [attr.form]="form() || null"
            [attr.aria-label]="label() || ariaLabel() || null"
            [attr.id]="inputId() || null" [attr.aria-labelledby]="labelledBy() || ariaLabelledby() || null" [attr.aria-invalid]="ariaInvalid() ?? null" [attr.aria-errormessage]="ariaErrormessage() || null"
            [attr.aria-describedby]="described()"
            [attr.maxlength]="maxLength()"
            [attr.rows]="rows()"
            [attr.placeholder]="placeholder() || null"
            [required]="required()"
            [disabled]="disabled()"
            [value]="value()"
            (input)="value.set($any($event.target).value)"
        ></textarea>
        <span [attr.id]="counterId"><span aria-hidden="true">{{ counterText() }}</span><span class="screen-reader-span" role="status">{{ announced() }}</span></span>
    </div>`,
    host: {
        "[attr.aria-label]": "null",
        "[attr.aria-labelledby]": "null",
        "[attr.aria-describedby]": "null",
        "[attr.aria-invalid]": "null",
        "[attr.aria-errormessage]": "null",
    },
    changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TextAreaInputWithCharacterCounter implements OnInit {
    readonly label = input<string>("");
    /** The id of visible text that names this, written as `aria-labelledby`; it goes on the element inside, not the host. */
    readonly ariaLabelledby = input<string | undefined>(undefined, { alias: "aria-labelledby" });
    /** An accessible name written as `aria-label`; like `label`, it goes on the element inside, not the host. */
    readonly ariaLabel = input<string | undefined>(undefined, { alias: "aria-label" });
    /** The ids of the description and error text, written as `aria-describedby`; they go on the element inside. */
    readonly ariaDescribedby = input<string | undefined>(undefined, { alias: "aria-describedby" });
    /** `aria-invalid`, for an error found by a script or the server; it goes on the element inside. */
    readonly ariaInvalid = input<boolean | string | undefined>(undefined, {
        alias: "aria-invalid",
    });
    /** The id of the error message, written as `aria-errormessage`; it goes on the element inside. */
    readonly ariaErrormessage = input<string | undefined>(undefined, {
        alias: "aria-errormessage",
    });
    /** The counter first, then the caller's description and error. */
    protected readonly described = computed(() =>
        [this.counterId, this.ariaDescribedby()].filter(Boolean).join(" "),
    );
    /** The id of the inner control, for a <label for> such as Field's; a visible label then names it, and label is optional (tasks.md P85-T24). */
    readonly inputId = input<string | undefined>();
    /** The id of a visible label (a heading, a legend) for the inner control, as its aria-labelledby (tasks.md P85-T24). */
    readonly labelledBy = input<string | undefined>();
    /** Form field name, on the inner control, so a form submits what was typed. */
    readonly name = input<string>("");
    /** The id of the form the control belongs to, when the component is outside it. */
    readonly form = input<string>();
    readonly maxLength = input.required<number>();
    readonly counterTemplate = input.required<string>();
    readonly value = model<string>("");
    readonly rows = input<number | null>(null);
    readonly placeholder = input<string>("");
    readonly required = input<boolean>(false);
    readonly disabled = input<boolean>(false);
    readonly className = input<string>("");
    /** Milliseconds of quiet before the counter's status takes the new count. */
    readonly announceDelay = input<number>(1000);

    protected readonly announced = signal<string | null>(null);
    protected readonly counterId = `counter-${++nextId}`;
    protected readonly counterText = computed(() =>
        this.counterTemplate()
            .replace("{count}", String(this.value().length))
            .replace("{max}", String(this.maxLength())),
    );

    constructor() {
        restoreOnFormReset(this.value);
        // The first text is the status's at once; later ones only after announceDelay ms of quiet.
        effect((onCleanup) => {
            const next = this.counterText();
            if (untracked(this.announced) === null) {
                this.announced.set(next);
                return;
            }
            const timer = setTimeout(() => this.announced.set(next), untracked(this.announceDelay));
            onCleanup(() => clearTimeout(timer));
        });
    }

    ngOnInit(): void {
        warnMissingName(
            "TextAreaInputWithCharacterCounter",
            this.label(),
            this.ariaLabel(),
            this.inputId(),
            this.labelledBy(),
            this.ariaLabelledby(),
        );
    }
}
