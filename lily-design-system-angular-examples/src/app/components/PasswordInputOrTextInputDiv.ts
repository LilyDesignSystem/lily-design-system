import {
    ChangeDetectionStrategy,
    Component,
    ElementRef,
    inject,
    input,
    model,
    OnInit,
    signal,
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
        <input
            [type]="visible() ? 'text' : 'password'"
            [attr.aria-label]="label() || null"
            [attr.aria-labelledby]="ariaLabelledby() || null"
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
                (click)="visible.set(!visible())"
            >
                {{ toggleLabel() }}
            </button>
        }
    </div>`,
    host: { "[attr.aria-labelledby]": "null" },
    changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PasswordInputOrTextInputDiv implements OnInit {
    private readonly lilyHost = inject(ElementRef);

    readonly label = input<string>("");
    /** The id of visible text that names this, written as `aria-labelledby`; it goes on the element inside, not the host. */
    readonly ariaLabelledby = input<string | undefined>(undefined, { alias: "aria-labelledby" });
    readonly toggleLabel = input.required<string>();
    readonly value = model<string>("");
    readonly showToggle = input<boolean>(true);
    readonly required = input<boolean>(false);
    readonly disabled = input<boolean>(false);
    readonly className = input<string>("");

    protected readonly visible = signal(false);

    constructor() {
        restoreOnFormReset(this.value);
    }

    ngOnInit(): void {
        const host: HTMLElement = this.lilyHost.nativeElement;
        warnMissingName(
            "PasswordInputOrTextInputDiv",
            this.label(),
            host.getAttribute("aria-label"),
            this.ariaLabelledby(),
        );
    }
}
