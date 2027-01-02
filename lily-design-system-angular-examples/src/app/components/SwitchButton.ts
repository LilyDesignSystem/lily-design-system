import {
    ChangeDetectionStrategy,
    Component,
    inject,
    input,
    model,
    ElementRef,
    OnInit,
    viewChild,
    signal,
    computed,
} from "@angular/core";
import { warnMissingName } from "./dev-warning";
import { LILY_FORM_MANAGED, provideFormDisabled, provideFormValue } from "./form-value";
import { restoreOnOwnFormReset } from "./form-reset";

/**
 * SwitchButton — a toggle switch for turning a setting on or off
 *
 * Headless Angular component. Renders the semantic HTML root with the
 * kebab-case class hook `switch-button` and the consumer-provided `className`.
 * Ships zero CSS; the consumer styles via the class hook.
 */
@Component({
    selector: "lily-switch-button",
    providers: [
        provideFormValue(() => SwitchButton, "checked"),
        provideFormDisabled(() => SwitchButton, "formDisabled"),
    ],
    standalone: true,
    template: `<button
    class="switch-button {{ className() }}"
    type="button"
    role="switch"
    [attr.aria-checked]="checked()"
    [attr.aria-label]="label() || ariaLabel() || null"
    [attr.aria-labelledby]="ariaLabelledby() || null"
    [disabled]="unavailable()"
    (click)="toggle($event)"
  >@if (name()) {<input
      #field
      type="hidden"
      [attr.name]="name()"
      [value]="value()"
      [attr.form]="form() || null"
      [disabled]="!checked() || unavailable()"
    />}<ng-content /></button>`,
    host: { "[attr.aria-label]": "null", "[attr.aria-labelledby]": "null" },
    changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SwitchButton implements OnInit {
    readonly label = input<string>("");
    /** The id of visible text that names this, written as `aria-labelledby`; it goes on the element inside, not the host. */
    readonly ariaLabelledby = input<string | undefined>(undefined, { alias: "aria-labelledby" });
    /** An accessible name written as `aria-label`; like `label`, it goes on the element inside, not the host. */
    readonly ariaLabel = input<string | undefined>(undefined, { alias: "aria-label" });
    /** Whether the control is on. Two-way bindable. */
    readonly checked = model<boolean>(false);
    readonly disabled = input<boolean>(false);
    readonly className = input<string>("");
    /** Set by LilyFormControl when the form control is disabled. */
    readonly formDisabled = signal(false);
    protected readonly unavailable = computed(() => this.disabled() || this.formDisabled());
    /**
     * Form field name: with it, a hidden input inside the button sends name=value while the switch is on, and nothing
     * while it is off or disabled, as a checkbox; a form reset puts the switch back to its first state (tasks.md P96-T45).
     */
    readonly name = input<string>("");
    /** What the form sends while the switch is on. Default "on", as a checkbox. */
    readonly value = input<string>("on");
    /** The id of the form the switch belongs to, when it sits outside it. */
    readonly form = input<string>("");

    private readonly field = viewChild<ElementRef<HTMLInputElement>>("field");
    private initialChecked = false;
    private readonly takeReset: () => boolean;

    constructor() {
        // Angular Forms writes the reset value synchronously. A named
        // switch must toggle from that value and leave a reset form pristine.
        if (inject(LILY_FORM_MANAGED, { self: true, optional: true })) {
            this.takeReset = () => false;
            return;
        }
        this.takeReset = restoreOnOwnFormReset(
            () => {
                this.form();
                return this.field()?.nativeElement.form ?? null;
            },
            () => this.checked.set(this.initialChecked),
        );
    }

    /**
     * Space and Enter activate a native <button> through `click`, so no key handler is
     * needed (and none can double-toggle).
     */
    protected toggle(event: MouseEvent): void {
        if (
            this.unavailable() ||
            event.defaultPrevented ||
            (event.currentTarget as HTMLButtonElement).matches(":disabled")
        )
            return;
        this.checked.set(!(this.takeReset() ? this.initialChecked : this.checked()));
    }

    ngOnInit(): void {
        this.initialChecked = this.checked();
        warnMissingName("SwitchButton", this.label(), this.ariaLabel(), this.ariaLabelledby());
    }
}
