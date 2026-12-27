import { ChangeDetectionStrategy, Component, signal } from "@angular/core";
import { JsonPipe } from "@angular/common";
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from "@angular/forms";
import { LilyFormControl } from "../components/form-control";
import { TextInput } from "../components/TextInput";
import { Select } from "../components/Select";
import { RadioGroup } from "../components/RadioGroup";
import { SwitchButton } from "../components/SwitchButton";
import { CheckboxInput } from "../components/CheckboxInput";

// Lily's form controls in an Angular reactive form (tasks.md P96-T47): LilyFormControl, the forms adapter, lets
// formControlName reach TextInput, Select, RadioGroup, SwitchButton and CheckboxInput. The form owns every value, its
// validity and its touched state; the page shows them back, so the binding is visible both ways.
@Component({
    selector: "lily-angular-forms-page",
    standalone: true,
    imports: [
        JsonPipe,
        ReactiveFormsModule,
        LilyFormControl,
        TextInput,
        Select,
        RadioGroup,
        SwitchButton,
        CheckboxInput,
    ],
    template: `
    <article class="page-wrapper">
      <h1>Appointment preferences</h1>
      <p>An Angular reactive form: each Lily control is bound with <code>formControlName</code>.</p>

      <form [formGroup]="form" (submit)="submit($event)" novalidate>
        <p>
          <label for="preferences-name">Full name</label>
          <lily-text-input
            id="preferences-name"
            formControlName="name"
            [required]="true"
          />
        </p>
        @if (form.controls.name.invalid && form.controls.name.touched) {
          <p class="error-message" role="alert">Enter your full name</p>
        }

        <p>
          <span>Clinic</span>
          <lily-select label="Clinic" formControlName="clinic">
            <option value="riverside">Riverside Health Centre</option>
            <option value="four-elms">Four Elms Medical Centre</option>
          </lily-select>
        </p>

        <lily-radio-group label="How should we contact you?" formControlName="contact">
          <label><input type="radio" name="contact" value="text" /> Text message</label>
          <label><input type="radio" name="contact" value="email" /> Email</label>
          <label><input type="radio" name="contact" value="phone" /> Phone call</label>
        </lily-radio-group>

        <p>
          <span>Reminders</span>
          <lily-switch-button label="Reminders" formControlName="reminders" />
        </p>

        <p>
          <lily-checkbox-input id="preferences-consent" formControlName="consent" />
          <label for="preferences-consent">I agree to be contacted about this appointment</label>
        </p>

        <p>
          <button class="button" type="submit">Save preferences</button>
          <button class="button" type="button" (click)="toggleDisabled()">
            {{ form.disabled ? "Unlock the form" : "Lock the form" }}
          </button>
        </p>
      </form>

      <h2>The form's value</h2>
      <pre class="angular-forms-value">{{ form.getRawValue() | json }}</pre>
      @if (saved()) {
        <p role="status">Preferences saved.</p>
      }
    </article>
  `,
    changeDetection: ChangeDetectionStrategy.OnPush,
})
export default class AngularFormsPage {
    protected readonly form = new FormGroup({
        name: new FormControl("", { nonNullable: true, validators: Validators.required }),
        clinic: new FormControl("four-elms", { nonNullable: true }),
        contact: new FormControl("email", { nonNullable: true }),
        reminders: new FormControl(true, { nonNullable: true }),
        consent: new FormControl(false, { nonNullable: true }),
    });
    protected readonly saved = signal(false);

    protected submit(event: Event): void {
        event.preventDefault();
        this.form.markAllAsTouched();
        this.saved.set(this.form.valid);
    }

    protected toggleDisabled(): void {
        if (this.form.disabled) this.form.enable();
        else this.form.disable();
    }
}
