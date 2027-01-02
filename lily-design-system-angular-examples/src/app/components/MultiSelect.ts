import {
    ChangeDetectionStrategy,
    Component,
    ElementRef,
    effect,
    input,
    model,
    viewChild,
    AfterViewInit,
    inject,
} from "@angular/core";
import { warnMissingName } from "./dev-warning";
import { restoreOnFormReset } from "./form-reset";
import { followOptions, showValues } from "./select-options";
import { provideFormValue } from "./form-value";

/**
 * MultiSelect — a native select that allows choosing several options at once
 *
 * Headless Angular component. Renders `<select multiple>` with the kebab-case
 * class hook `multi-select` plus the consumer-provided `className`; project
 * `<option lily-option>` children. `value` is a bindable string[].
 * Native keyboard only. Ships zero CSS.
 *
 * Deviation from the Svelte canonical: no rest-props spread (attributes land
 * on the host element); use the named inputs.
 */
@Component({
    selector: "lily-multi-select",
    providers: [provideFormValue(() => MultiSelect, "value")],
    standalone: true,
    template: `<select
    [attr.id]="id() ?? null"
    #select
    class="multi-select {{ className() }}"
    multiple
    [attr.aria-label]="label() || ariaLabel() || null"
    [attr.aria-labelledby]="ariaLabelledby() || null" [attr.aria-describedby]="ariaDescribedby() || null" [attr.aria-invalid]="ariaInvalid() ?? null"
    [attr.size]="size() ?? null"
    [required]="required()"
    [disabled]="disabled()"
    (change)="onChange()"
  ><ng-content /></select>`,
    // The id belongs on the field: left on the host too it would be a duplicate.
    host: {
        "[attr.id]": "null",
        "[attr.aria-label]": "null",
        "[attr.aria-describedby]": "null",
        "[attr.aria-invalid]": "null",
        "[attr.aria-labelledby]": "null",
    },
    changeDetection: ChangeDetectionStrategy.OnPush,
})
export class MultiSelect implements AfterViewInit {
    private readonly lilyHost = inject(ElementRef);

    /** Accessible label, applied to aria-label; optional when a <label for>, a wrapping <label> or aria-labelledby names it (P85-T24). */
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
    /** The id of the inner control, so a <label for> or lily-field inputId reaches it (the host gets none). */
    readonly id = input<string | undefined>(undefined);
    readonly className = input<string>("");
    /** Bindable selected option values. */
    readonly value = model<string[]>([]);
    /** Number of visible rows. */
    readonly size = input<number | undefined>(undefined);
    readonly required = input<boolean>(false);
    readonly disabled = input<boolean>(false);

    private readonly select = viewChild.required<ElementRef<HTMLSelectElement>>("select");

    constructor() {
        restoreOnFormReset(this.value);
        followOptions((select) => showValues(select, this.value()));
        effect(() => {
            const selected = this.value();
            for (const option of Array.from(this.select().nativeElement.options)) {
                option.selected = selected.includes(option.value);
            }
        });
    }

    protected onChange(): void {
        this.value.set(Array.from(this.select().nativeElement.selectedOptions).map((o) => o.value));
    }

    // After the view, so a <label for> or a wrapping <label> counts as a name too (tasks.md P85-T24).
    ngAfterViewInit(): void {
        const host: HTMLElement = this.lilyHost.nativeElement;
        warnMissingName(
            "MultiSelect",
            this.label(),
            this.ariaLabel(),
            this.ariaLabelledby(),
            host.querySelector("select")?.labels?.length,
        );
    }
}
