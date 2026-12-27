import {
    ChangeDetectionStrategy,
    Component,
    input,
    model,
    OnInit,
    linkedSignal,
} from "@angular/core";
import { restoreOnFormReset } from "./form-reset";
import { warnMissingName } from "./dev-warning";
import { provideFormValue } from "./form-value";

/**
 * PasswordInputOrTextInputDiv — an input for entering a password <input type="password"> or text <input type="text"> with show/hide toggle
 *
 * Headless Angular component: a password input with a button that shows or hides the text. Ships zero CSS.
 */
@Component({
    selector: "lily-password-input-or-text-input-div",
    providers: [provideFormValue(() => PasswordInputOrTextInputDiv, "value")],
    standalone: true,
    template: `<div class="password-input-or-text-input-div {{ className() }}">
        <input [attr.name]="name() || null" [attr.form]="form() || null"
            [type]="visible() ? 'text' : 'password'"
            [attr.aria-label]="label() || ariaLabel() || null"
            [attr.id]="inputId() || null" [attr.aria-labelledby]="labelledBy() || ariaLabelledby() || null" [attr.aria-describedby]="ariaDescribedby() || null" [attr.aria-invalid]="ariaInvalid() ?? null" [attr.aria-errormessage]="ariaErrormessage() || null"
            [value]="value()"
            [required]="required()"
            [disabled]="disabled()"
            autocomplete="current-password"
            spellcheck="false"
            (input)="value.set($any($event.target).value)"
        />
        @if (showToggle()) {
            <button
                type="button"
                [attr.aria-label]="toggleLabel()"
                [attr.aria-pressed]="visible()"
                [disabled]="disabled()"
                (click)="visible.set(!visible())"
            >
                {{ toggleLabel() }}
            </button>
        }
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
export class PasswordInputOrTextInputDiv implements OnInit {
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
    /** The id of a visible label (a heading, a legend) for the inner control, as its aria-labelledby (tasks.md P85-T24). */
    readonly labelledBy = input<string | undefined>();
    /** Form field name, on the inner control, so a form submits what was typed. */
    readonly name = input<string>("");
    /** The id of the form the control belongs to, when the component is outside it. */
    readonly form = input<string>();
    readonly toggleLabel = input.required<string>();
    readonly value = model<string>("");
    readonly showToggle = input<boolean>(true);
    readonly required = input<boolean>(false);
    readonly disabled = input<boolean>(false);
    readonly className = input<string>("");

    protected readonly visible = linkedSignal({
        source: () => this.showToggle() && !this.disabled(),
        computation: () => false,
    });

    constructor() {
        restoreOnFormReset(this.value, 0, undefined, () => this.visible.set(false));
    }

    ngOnInit(): void {
        warnMissingName(
            "PasswordInputOrTextInputDiv",
            this.label(),
            this.ariaLabel(),
            this.inputId(),
            this.labelledBy(),
            this.ariaLabelledby(),
        );
    }
}
