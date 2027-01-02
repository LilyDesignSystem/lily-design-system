import { LilyValue } from "./live-value";
import {
    ChangeDetectionStrategy,
    Component,
    computed,
    effect,
    ElementRef,
    afterNextRender,
    inject,
    input,
    model,
    OnInit,
} from "@angular/core";
import { acceptQuantityEdit } from "./quantity-edit";
import { restoreOnFormReset, restoreOnOwnFormReset } from "./form-reset";
import { warnMissingName, warnMissingProp } from "./dev-warning";

let nextId = 0;

export interface QuantityUnit {
    value: string;
    label: string;
    min?: number;
    max?: number;
    step?: number | "any";
}

/**
 * QuantityInputDiv: a quantity entered as a number and a unit, each unit with its own min, max and step (tasks.md P29-T8).
 * A group with a labelled number input and, for more than one unit, a labelled unit `<select>`; one unit is text linked by
 * aria-describedby. Nothing is converted. Props: QuantityInputDiv.md.
 */
@Component({
    selector: "lily-quantity-input-div",
    standalone: true,
    imports: [LilyValue],
    template: `<div class="quantity-input-div {{ className() }}" role="group" [attr.aria-label]="label() || ariaLabel() || null" [attr.aria-labelledby]="ariaLabelledby() || null">
        <label [attr.for]="baseId() + '-magnitude'">{{ magnitudeLabel() }}</label>
        <input
            class="quantity-input-div-magnitude"
            [id]="baseId() + '-magnitude'"
            [attr.form]="form() ?? null" [attr.name]="name() ? name() + '-magnitude' : null"
            type="number"
            inputmode="decimal"
            [attr.min]="chosen()?.min ?? null"
            [attr.max]="chosen()?.max ?? null"
            [attr.step]="chosen()?.step ?? null"
            [lilyValue]="magnitude()"
            (input)="editMagnitude($any($event.target))"
            [attr.aria-describedby]="units().length === 1 ? baseId() + '-unit' : null"
            [required]="required()"
            [disabled]="disabled()"
        />
        @if (units().length > 1) {
            <label [attr.for]="baseId() + '-unit'">{{ unitLabel() }}</label>
            <select
                class="quantity-input-div-unit"
                [id]="baseId() + '-unit'"
                [attr.form]="form() ?? null" [attr.name]="name() ? name() + '-unit' : null"
                (change)="editUnit($any($event.target))"
                [required]="required()"
                [disabled]="disabled()"
            >
                @for (option of units(); track option.value) {
                    <option [value]="option.value" [selected]="option.value === chosen()?.value">{{ option.label }}</option>
                }
            </select>
        } @else if (units().length === 1) {
            <span class="quantity-input-div-unit" [id]="baseId() + '-unit'">{{ units()[0].label }}</span>
            @if (name()) {
                <input type="hidden" [attr.form]="form() ?? null" [attr.name]="name() + '-unit'" [value]="units()[0].value" [disabled]="disabled()" />
            }
        }
    </div>`,
    host: { "[attr.aria-label]": "null", "[attr.aria-labelledby]": "null" },
    changeDetection: ChangeDetectionStrategy.OnPush,
})
export class QuantityInputDiv implements OnInit {
    private readonly lilyHost = inject<ElementRef<HTMLElement>>(ElementRef);

    readonly className = input<string>("");
    /** The group's name. */
    readonly label = input<string>("");
    /** The id of visible text that names this, written as `aria-labelledby`; it goes on the element inside, not the host. */
    readonly ariaLabelledby = input<string | undefined>(undefined, { alias: "aria-labelledby" });
    /** An accessible name written as `aria-label`; like `label`, it goes on the element inside, not the host. */
    readonly ariaLabel = input<string | undefined>(undefined, { alias: "aria-label" });
    /** The number input's label. */
    readonly magnitudeLabel = input<string>("");
    /** The unit select's label; required when there is more than one unit. */
    readonly unitLabel = input<string>("");
    /** The units offered, each with its own limits; the first is the default. */
    readonly units = input<QuantityUnit[]>([]);
    /** The number as typed. Two-way. */
    readonly magnitude = model<string>("");
    /** The unit chosen. Two-way; "" means the first unit. */
    readonly unit = model<string>("");
    readonly name = input<string>("");
    readonly form = input<string>();
    readonly required = input<boolean>(false);
    readonly disabled = input<boolean>(false);
    readonly id = input<string>("");

    private readonly generatedId = `quantity-input-div-${++nextId}`;
    protected readonly baseId = computed(() => this.id() || this.generatedId);
    protected readonly currentUnit = computed(() => this.unit() || this.units()[0]?.value || "");
    protected readonly chosen = computed(
        () => this.units().find((u) => u.value === this.currentUnit()) ?? this.units()[0],
    );

    private readonly takeUnitReset: () => boolean;

    protected editMagnitude(field: HTMLInputElement): void {
        if (acceptQuantityEdit(field, this.magnitude())) this.magnitude.set(field.value);
    }

    protected editUnit(field: HTMLSelectElement): void {
        if (!acceptQuantityEdit(field, this.chosen()!.value)) return;
        this.takeUnitReset();
        this.unit.set(field.value);
    }

    constructor() {
        effect(() => {
            const current = this.unit();
            const available = this.chosen()?.value ?? "";
            if (current && current !== available) this.unit.set(available);
        });
        // A form reset puts the native controls back; put the models back with them.
        let initialUnit: string;
        afterNextRender(() => {
            initialUnit = this.chosen()?.value ?? "";
        });
        restoreOnFormReset(this.magnitude, 0, this.form);
        this.takeUnitReset = restoreOnOwnFormReset(
            () => {
                this.form();
                return this.lilyHost.nativeElement.querySelector("input")?.form ?? null;
            },
            () => {
                const restored =
                    this.units().find((option) => option.value === initialUnit) ?? this.units()[0];
                this.unit.set(restored?.value ?? "");
                const select = this.lilyHost.nativeElement.querySelector("select");
                if (select) select.value = restored?.value ?? "";
            },
        );
    }

    ngOnInit(): void {
        warnMissingName("QuantityInputDiv", this.label(), this.ariaLabel(), this.ariaLabelledby());
        warnMissingProp(
            "QuantityInputDiv",
            "magnitudeLabel",
            this.magnitudeLabel(),
            "the number needs a label.",
        );
        if (this.units().length > 1)
            warnMissingProp(
                "QuantityInputDiv",
                "unitLabel",
                this.unitLabel(),
                "the unit choice needs a label.",
            );
    }
}
