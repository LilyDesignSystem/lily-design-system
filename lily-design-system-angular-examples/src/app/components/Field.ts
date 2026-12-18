import { NgTemplateOutlet } from "@angular/common";
import {
    afterRenderEffect,
    ChangeDetectionStrategy,
    Component,
    computed,
    ElementRef,
    input,
    viewChild,
} from "@angular/core";
import { attachFieldLink, newFieldLinkMemory } from "./field-control";

let nextId = 0;

/**
 * Field — a form field wrapper with label, input, and error message
 *
 * Headless Angular component: a label, a description, the projected control and an error. Give the control the same id as
 * `inputId`; Field then puts the description and error ids first in its aria-describedby, keeping the consumer's own,
 * and aria-invalid="true" while an error is shown, in the browser (shared/field-control.ts, tasks.md P96-T46).
 * The error is static text, not role="alert": the control names it, and on submit the error-summary takes focus (P86-T3).
 * `requiredText` and `optionalText` are your words after the label; there is no asterisk. `as="fieldset"` is for a group of
 * controls: the label is the legend, and the description and the error describe the fieldset.
 * With no `label`, project your own. Ships zero CSS.
 */
@Component({
    selector: "lily-field",
    standalone: true,
    imports: [NgTemplateOutlet],
    template: `<ng-template #words>{{ label() }}@if (required() && requiredText()) {{{ " " }}<span class="field-required">{{ requiredText() }}</span>}@if (!required() && optionalText()) {{{ " " }}<span class="field-optional">{{ optionalText() }}</span>}</ng-template>
        <ng-template #errorText>
            <p class="field-error" [id]="fieldId() + '-error'">@if (errorPrefix()) {<span class="field-error-prefix">{{ errorPrefix() }}</span>{{ " " }}}{{ error() }}</p>
        </ng-template>
        <ng-template #body>
            @if (description()) {
                <p class="field-description" [id]="fieldId() + '-desc'">{{ description() }}</p>
            }
            @if (error() && errorPosition() === "before") {
                <ng-container [ngTemplateOutlet]="errorText" />
            }
            <ng-content />
            @if (error() && errorPosition() !== "before") {
                <ng-container [ngTemplateOutlet]="errorText" />
            }
        </ng-template>
        @if (!grouped()) {
            <div #root class="field {{ className() }}" [attr.data-required]="required() || null" [attr.data-invalid]="error() ? '' : null">
                @if (label()) {
                    <label class="field-label" [attr.for]="fieldId()"><ng-container [ngTemplateOutlet]="words" /></label>
                }
                <ng-container [ngTemplateOutlet]="body" />
            </div>
        } @else {
            <fieldset #root class="field {{ className() }}" [attr.data-required]="required() || null" [attr.data-invalid]="error() ? '' : null" [attr.aria-describedby]="describedByIds() || null">
                @if (label()) {
                    <legend class="field-label"><ng-container [ngTemplateOutlet]="words" /></legend>
                }
                <ng-container [ngTemplateOutlet]="body" />
            </fieldset>
        }`,
    changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Field {
    readonly label = input<string>("");
    readonly description = input<string>("");
    readonly error = input<string>("");
    /** Words read before the error, such as "Error:", in a `field-error-prefix` span. */
    readonly errorPrefix = input<string>("");
    /** Where the error sits: after the control (default) or before it. */
    readonly errorPosition = input<"before" | "after">("after");
    /** More ids that describe the control, read after the description and the error. */
    readonly describedBy = input<string>("");
    readonly required = input<boolean>(false);
    /** Your words after the label of a required field, such as "(required)". */
    readonly requiredText = input<string>("");
    /** Your words after the label of a field that is not required, such as "(optional)". */
    readonly optionalText = input<string>("");
    /** "fieldset" for a group of controls; the label is its legend. */
    readonly as = input<"div" | "fieldset">("div");
    readonly inputId = input<string>("");
    readonly className = input<string>("");

    private readonly generatedId = `field-${++nextId}`;
    protected readonly fieldId = computed(() => this.inputId() || this.generatedId);

    protected readonly grouped = computed(() => this.as() === "fieldset");
    protected readonly describedByIds = computed(
        () =>
            [
                this.description() ? `${this.fieldId()}-desc` : "",
                this.error() ? `${this.fieldId()}-error` : "",
                this.describedBy(),
            ]
                .filter(Boolean)
                .join(" ") || undefined,
    );

    private readonly root = viewChild<ElementRef<HTMLElement>>("root");
    private readonly memory = newFieldLinkMemory();
    // Link the description and the error to the control the label points at (tasks.md P96-T46). A fieldset is
    // described itself, in the template.
    private readonly link = afterRenderEffect((onCleanup) => {
        const root = this.root()?.nativeElement;
        const id = this.fieldId();
        const describedBy = this.describedByIds();
        if (!root || this.grouped()) return;
        onCleanup(
            attachFieldLink(root, { id, describedBy, invalid: Boolean(this.error()) }, this.memory),
        );
    });
}
