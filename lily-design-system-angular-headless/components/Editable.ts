import {
    computed,
    afterRenderEffect,
    ChangeDetectionStrategy,
    Component,
    input,
    model,
    linkedSignal,
    ElementRef,
    OnInit,
    untracked,
    viewChild,
    signal,
    inject,
} from "@angular/core";
import { warnMissingName } from "./dev-warning";
import { restoreOnOwnFormReset } from "./form-reset";
import { LILY_FORM_MANAGED, provideFormDisabled, provideFormValue } from "./form-value";

let nextId = 0;

/**
 * Editable — an inline-editable text element that toggles between view and edit modes
 *
 * Headless Angular component. The root is a <div class="editable {className}">; in display mode it holds a native
 * <button type="button" class="editable-button"> named "value, label", and in edit mode an <input class="editable-input">.
 * Enter commits, Escape cancels; focus moves to the field on edit and back to the button after. Ships zero CSS.
 */
@Component({
    selector: "lily-editable",
    providers: [
        provideFormValue(() => Editable, "value"),
        provideFormDisabled(() => Editable, "formDisabled"),
    ],
    standalone: true,
    template: `<div class="editable {{ className() }}">
  @if (editing()) {
    <input
      #field
      class="editable-input"
      type="text"
      [attr.aria-label]="label() || ariaLabel() || null"
      [attr.id]="inputId() || null" [attr.aria-labelledby]="namedBy() || null" [attr.aria-describedby]="ariaDescribedby() || null" [attr.aria-invalid]="ariaInvalid() ?? null" [attr.aria-errormessage]="ariaErrormessage() || null"
      [attr.name]="name() || null" [attr.form]="form() || null"
      [value]="draft()"
      [disabled]="unavailable()"
      (input)="draft.set($any($event.target).value)"
      (keydown)="onInputKeydown($event)"
    />
  } @else {
    <button
      #view
      class="editable-button"
      type="button"
      [id]="value() || namedBy() ? viewId : inputId() || viewId"
      [attr.aria-label]="value() && label() ? value() + ', ' + label() : label() || ariaLabel() || null"
      [attr.aria-labelledby]="namedBy() ? viewId + ' ' + namedBy() : null"
      [attr.aria-describedby]="ariaDescribedby() || null"
      [disabled]="unavailable()"
      (click)="startEditing()"
    >{{ value() }}</button>
    @if (name()) {
      <input #hidden type="hidden" [attr.name]="name()" [attr.form]="form() || null" [value]="value()" [disabled]="unavailable()" />
    }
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
export class Editable implements OnInit {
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
    /** The committed value. Two-way bindable. */
    readonly value = model<string>("");
    /** Whether the text field is showing. Two-way bindable. */
    readonly editing = model<boolean>(false);
    /** Form field name. A form then submits what is shown: the draft while editing, else the value. */
    readonly name = input<string>("");
    /** The id of the form the control belongs to, when the component is outside it. */
    readonly form = input<string>("");
    readonly disabled = input<boolean>(false);
    readonly className = input<string>("");

    /** Set by LilyFormControl when the form control is disabled. */
    readonly formDisabled = signal(false);
    protected readonly unavailable = computed(() => this.disabled() || this.formDisabled());
    private readonly managed = inject(LILY_FORM_MANAGED, { self: true, optional: true });

    protected readonly namedBy = computed(() => this.labelledBy() || this.ariaLabelledby());
    /** With aria-labelledby, the button's name is its own value, then the visible text. */
    protected readonly viewId = `editable-${++nextId}`;
    protected readonly draft = linkedSignal(() => (this.editing() ? this.value() : ""));
    private readonly field = viewChild<ElementRef<HTMLInputElement>>("field");
    private readonly view = viewChild<ElementRef<HTMLButtonElement>>("view");
    // The element that had focus is removed by the switch, so focus follows the user to the element that replaces it.
    private readonly hidden = viewChild<ElementRef<HTMLInputElement>>("hidden");
    private initial = "";
    private focusNext: "field" | "view" | null = null;
    private readonly moveFocus = afterRenderEffect(() => {
        const field = this.field();
        const view = this.view();
        untracked(() => {
            if (this.focusNext === "field") field?.nativeElement.focus();
            else if (this.focusNext === "view") view?.nativeElement.focus();
            this.focusNext = null;
        });
    });

    constructor() {
        // A named control joins its form, so a reset restores what it started with, as a native field does.
        restoreOnOwnFormReset(
            () =>
                this.name() ? ((this.field() ?? this.hidden())?.nativeElement.form ?? null) : null,
            () => {
                // Angular Forms already reset its model: writing the first value back would undo that.
                if (!this.managed) this.value.set(this.initial);
                this.draft.set(this.value());
                const field = this.field()?.nativeElement;
                if (field) field.value = this.value();
            },
        );
    }

    protected startEditing(): void {
        if (this.unavailable()) return;
        this.draft.set(this.value());
        this.focusNext = "field";
        this.editing.set(true);
    }

    protected onInputKeydown(event: KeyboardEvent): void {
        if (this.unavailable() || event.defaultPrevented || event.isComposing) return;
        if (event.key === "Enter") {
            event.preventDefault();
            this.value.set(this.draft());
            this.focusNext = "view";
            this.editing.set(false);
        } else if (event.key === "Escape") {
            event.preventDefault();
            this.draft.set(this.value());
            this.focusNext = "view";
            this.editing.set(false);
        }
    }

    ngOnInit(): void {
        this.initial = this.value();
        warnMissingName(
            "Editable",
            this.label(),
            this.ariaLabel(),
            this.inputId(),
            this.labelledBy(),
            this.ariaLabelledby(),
        );
    }
}
