import { ChangeDetectionStrategy, Component, input, model, OnInit } from "@angular/core";
import { restoreOnFormReset } from "./form-reset";
import { followOptions, showValue } from "./select-options";
import { warnMissingName } from "./dev-warning";
import { provideFormValue } from "./form-value";

/**
 * SelectWithExtras — a select dropdown with additional features like search or groups
 *
 * Headless Angular component: a select with content around it. Mark that content with the `before` or `after` attribute;
 * the rest is the options. Ships zero CSS.
 */
@Component({
    selector: "lily-select-with-extras",
    providers: [provideFormValue(() => SelectWithExtras, "value")],
    standalone: true,
    template: `<div class="select-with-extras {{ className() }}">
        <ng-content select="[before]" />
        <select
            [attr.aria-label]="label() || ariaLabel() || null"
            [attr.name]="name()" [attr.form]="form()"
            [attr.id]="inputId() || null" [attr.aria-labelledby]="labelledBy() || ariaLabelledby() || null" [attr.aria-describedby]="ariaDescribedby() || null" [attr.aria-invalid]="ariaInvalid() ?? null" [attr.aria-errormessage]="ariaErrormessage() || null"
            [required]="required()"
            [disabled]="disabled()"
            [value]="value()"
            (change)="value.set($any($event.target).value)"
        >
            <ng-content />
        </select>
        <ng-content select="[after]" />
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
export class SelectWithExtras implements OnInit {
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
    /** The id of the inner control, for a <label for> such as Field's; a visible label then names it, and label is optional (tasks.md P85-T24). */
    readonly inputId = input<string | undefined>();
    readonly name = input<string | undefined>();
    readonly form = input<string | undefined>();
    /** The id of a visible label (a heading, a legend) for the inner control, as its aria-labelledby (tasks.md P85-T24). */
    readonly labelledBy = input<string | undefined>();
    readonly value = model<string>("");
    readonly required = input<boolean>(false);
    readonly disabled = input<boolean>(false);
    readonly className = input<string>("");

    constructor() {
        restoreOnFormReset(this.value, 0, this.form);
        followOptions((select) => showValue(select, this.value()));
    }

    ngOnInit(): void {
        warnMissingName(
            "SelectWithExtras",
            this.label(),
            this.ariaLabel(),
            this.inputId(),
            this.labelledBy(),
            this.ariaLabelledby(),
        );
    }
}
