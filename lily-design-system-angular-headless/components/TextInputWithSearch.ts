import { ChangeDetectionStrategy, Component, input, model, OnInit, output } from "@angular/core";
import { restoreOnFormReset } from "./form-reset";
import { searchValue } from "./search-action";
import { warnMissingName } from "./dev-warning";
import { provideFormValue } from "./form-value";

/**
 * TextInputWithSearch — a single-line text input field <input type="text"> with search capability
 *
 * Headless Angular component: a search landmark with a field and a button. Enter searches instead of submitting a form.
 * Ships zero CSS.
 */
@Component({
    selector: "lily-text-input-with-search",
    providers: [provideFormValue(() => TextInputWithSearch, "value")],
    standalone: true,
    template: `<div class="text-input-with-search {{ className() }}" role="search" [attr.aria-label]="label() || ariaLabel() || null" [attr.aria-labelledby]="ariaLabelledby() || null">
        <input #field [attr.name]="name() || null" [attr.form]="form() || null"
            type="text"
            [attr.aria-label]="inputLabel() || null"
            [value]="value()"
            [attr.placeholder]="placeholder() || null"
            [required]="required()"
            [disabled]="disabled()"
            (input)="value.set($any($event.target).value)"
            (keydown)="onSearch(field, $event)"
        />
        <button
            type="button"
            [attr.aria-label]="searchLabel() || null"
            [disabled]="disabled()"
            (click)="onSearch(field, $event)"
        >
            {{ searchLabel() }}
        </button>
    </div>`,
    host: { "[attr.aria-label]": "null", "[attr.aria-labelledby]": "null" },
    changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TextInputWithSearch implements OnInit {
    readonly label = input<string>("");
    /** The id of visible text that names this, written as `aria-labelledby`; it goes on the element inside, not the host. */
    readonly ariaLabelledby = input<string | undefined>(undefined, { alias: "aria-labelledby" });
    /** An accessible name written as `aria-label`; like `label`, it goes on the element inside, not the host. */
    readonly ariaLabel = input<string | undefined>(undefined, { alias: "aria-label" });
    readonly inputLabel = input.required<string>();
    /** Form field name, on the inner control, so a form submits what was typed. */
    readonly name = input<string>("");
    /** The id of the form the control belongs to, when the component is outside it. */
    readonly form = input<string>();
    readonly searchLabel = input.required<string>();
    readonly value = model<string>("");
    readonly placeholder = input<string>("");
    readonly required = input<boolean>(false);
    readonly disabled = input<boolean>(false);
    readonly className = input<string>("");
    readonly search = output<string>();

    private readonly reset = restoreOnFormReset(this.value);

    protected onSearch(field: HTMLInputElement, event: Event): void {
        this.reset.flush();
        const query = searchValue(field, event);
        if (query !== undefined) this.search.emit(query);
    }

    ngOnInit(): void {
        warnMissingName(
            "TextInputWithSearch",
            this.label(),
            this.ariaLabel(),
            this.ariaLabelledby(),
        );
    }
}
