import {
    afterNextRender,
    ChangeDetectionStrategy,
    Component,
    computed,
    effect,
    ElementRef,
    inject,
    input,
    model,
    OnInit,
    signal,
    untracked,
} from "@angular/core";
import { LILY_FORM_MANAGED } from "./form-value";
import { warnMissingName, warnMissingProp } from "./dev-warning";
import { restoreOnOwnFormReset } from "./form-reset";
import { provideFormValue } from "./form-value";

let nextId = 0;

import {
    dateParts,
    dateSequence,
    join,
    split,
    type Part,
    type Parts,
    type Precision,
    restoreDateFields,
} from "./date-parts";

/**
 * DateField — a structured field for entering date components
 *
 * Headless Angular component: a date asked for as three parts, day, month and year, in a
 * `<fieldset>` named by its `<legend>`, in the consumer's `order` ("ymd", the ISO 8601 order,
 * by default), with a description and an error linked from the fieldset. `value` is
 * `YYYY-MM-DD` once all three parts are filled, else "". `precision` "month" or "year" asks for
 * fewer parts, and the value is `YYYY-MM` or `YYYY`, never padded with an invented day or month.
 * Every label is the consumer's.
 * Ships zero CSS.
 */
@Component({
    selector: "lily-date-field",
    providers: [provideFormValue(() => DateField, "value")],
    standalone: true,
    template: `<fieldset
        [attr.form]="form() ?? null"
        [attr.aria-label]="ariaLabel() || null" [attr.aria-labelledby]="ariaLabelledby() || null"
        class="date-field {{ className() }}"
        [attr.data-precision]="precision() === 'day' ? null : precision()"
        [attr.aria-describedby]="describedBy()"
        [disabled]="disabled()"
    >
        <legend>{{ label() }}</legend>
        @for (part of sequence(); track part) {
            <label [attr.for]="baseId() + '-' + part">{{ labels()[part] }}</label>
            <input
                [class]="'date-field-' + part"
                [id]="baseId() + '-' + part"
                [attr.form]="form() ?? null"
                [attr.name]="name() ? name() + '-' + part : null"
                type="text"
                inputmode="numeric"
                [attr.autocomplete]="autocomplete() === 'bday' ? 'bday-' + part : null"
                [attr.maxlength]="part === 'year' ? 4 : 2"
                [value]="parts()[part]"
                [required]="required()"
                [attr.aria-invalid]="error() ? true : null"
                (input)="update(part, $any($event.target).value)"
            />
        }
        @if (description()) {
            <p [id]="baseId() + '-desc'">{{ description() }}</p>
        }
        @if (error()) {
            <p [id]="baseId() + '-error'" role="alert">{{ error() }}</p>
        }
    </fieldset>`,
    host: { "[attr.aria-label]": "null", "[attr.aria-labelledby]": "null" },
    changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DateField implements OnInit {
    private readonly lilyHost = inject<ElementRef<HTMLElement>>(ElementRef);

    /** The legend, naming the whole date. */
    readonly label = input.required<string>();
    /** The id of visible text that names this, written as `aria-labelledby`; it goes on the element inside, not the host. */
    readonly ariaLabelledby = input<string | undefined>(undefined, { alias: "aria-labelledby" });
    /** An accessible name written as `aria-label`; like `label`, it goes on the element inside, not the host. */
    readonly ariaLabel = input<string | undefined>(undefined, { alias: "aria-label" });
    /** The day part's label; required when precision is "day". */
    readonly dayLabel = input<string>("");
    /** The month part's label; required unless precision is "year". */
    readonly monthLabel = input<string>("");
    /** The year part's label. */
    readonly yearLabel = input.required<string>();
    /** The order of the parts. Default "ymd" (ISO 8601). */
    readonly order = input<"ymd" | "dmy" | "mdy">("ymd");
    /** How much of the date is asked for. Default "day". */
    readonly precision = input<Precision>("day");
    /** YYYY-MM-DD once all three parts are filled, else "". Two-way. */
    readonly value = model<string>("");
    /** Base name: the parts are {name}-day, {name}-month, {name}-year. */
    readonly name = input<string>("");
    readonly form = input<string>();
    /** "bday" for a date of birth. */
    readonly autocomplete = input<"bday" | undefined>(undefined);
    readonly description = input<string>("");
    readonly error = input<string>("");
    readonly required = input<boolean>(false);
    readonly disabled = input<boolean>(false);
    /** Base id for the parts; auto-generated if omitted. */
    readonly id = input<string>("");
    readonly className = input<string>("");

    private readonly generatedId = `date-field-${++nextId}`;
    protected readonly baseId = computed(() => this.id() || this.generatedId);
    protected readonly describedBy = computed(
        () =>
            [
                this.description() ? `${this.baseId()}-desc` : "",
                this.error() ? `${this.baseId()}-error` : "",
            ]
                .filter(Boolean)
                .join(" ") || null,
    );
    protected readonly shown = computed(() => dateParts(this.precision()));
    protected readonly sequence = computed(() => dateSequence(this.order(), this.shown()));
    protected readonly labels = computed<Parts>(() => ({
        day: this.dayLabel(),
        month: this.monthLabel(),
        year: this.yearLabel(),
    }));
    protected readonly parts = signal<Parts>({ year: "", month: "", day: "" });

    private initial = "";
    private readonly managed = inject(LILY_FORM_MANAGED, { self: true, optional: true });
    private readonly takeReset: () => boolean;
    private readonly root = () => this.lilyHost.nativeElement.querySelector("fieldset");

    constructor() {
        let previous: Part[] | undefined;
        effect(() => {
            const value = this.value();
            const shown = this.shown();
            if (previous !== shown || value !== join(untracked(this.parts), shown))
                this.parts.set(split(value, shown));
            previous = shown;
        });
        afterNextRender(() => {
            this.initial = this.value();
        });
        this.takeReset = restoreOnOwnFormReset(
            () => {
                this.form(); // Recheck the native owner after Angular changes the form attribute.
                return this.root()?.form ?? null;
            },
            () => {
                const shown = this.shown();
                const restored = split(this.kept(), shown);
                // Angular Forms has already reset its own value: only the boxes need it again.
                if (!this.managed) this.value.set(restored.year ? this.initial : "");
                this.parts.set(restored);
                restoreDateFields(this.root(), restored, shown);
            },
        );
    }

    /** What a reset goes back to. */
    private kept(): string {
        return this.managed ? this.value() : this.initial;
    }

    ngOnInit(): void {
        warnMissingName("DateField", this.label(), this.ariaLabel(), this.ariaLabelledby());
        if (this.shown().includes("day"))
            warnMissingProp(
                "DateField",
                "dayLabel",
                this.dayLabel(),
                "the day part needs a label.",
            );
        if (this.shown().includes("month"))
            warnMissingProp(
                "DateField",
                "monthLabel",
                this.monthLabel(),
                "the month part needs a label.",
            );
    }

    protected update(part: Part, text: string): void {
        const shown = this.shown();
        const reset = this.takeReset();
        const base = reset ? split(this.kept(), shown) : this.parts();
        const next = { ...base, [part]: text };
        if (reset) restoreDateFields(this.root(), next, shown);
        this.parts.set(next);
        this.value.set(join(next, shown));
    }
}
