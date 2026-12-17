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
 * With no `label`, project your own. Ships zero CSS.
 */
@Component({
    selector: "lily-field",
    standalone: true,
    template: `<div #root class="field {{ className() }}" [attr.data-required]="required() || null">
        @if (label()) {
            <label [attr.for]="fieldId()">
                {{ label() }}
                @if (required()) {
                    <span aria-hidden="true"> *</span>
                }
            </label>
        }
        @if (description()) {
            <p [id]="fieldId() + '-desc'">{{ description() }}</p>
        }
        <ng-content />
        @if (error()) {
            <p [id]="fieldId() + '-error'" role="alert">{{ error() }}</p>
        }
    </div>`,
    changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Field {
    readonly label = input<string>("");
    readonly description = input<string>("");
    readonly error = input<string>("");
    readonly required = input<boolean>(false);
    readonly inputId = input<string>("");
    readonly className = input<string>("");

    private readonly generatedId = `field-${++nextId}`;
    protected readonly fieldId = computed(() => this.inputId() || this.generatedId);

    private readonly root = viewChild<ElementRef<HTMLElement>>("root");
    private readonly memory = newFieldLinkMemory();
    // Link the description and the error to the control the label points at (tasks.md P96-T46).
    private readonly link = afterRenderEffect((onCleanup) => {
        const root = this.root()?.nativeElement;
        const id = this.fieldId();
        const describedBy =
            [this.description() ? `${id}-desc` : "", this.error() ? `${id}-error` : ""]
                .filter(Boolean)
                .join(" ") || undefined;
        if (!root) return;
        onCleanup(
            attachFieldLink(root, { id, describedBy, invalid: Boolean(this.error()) }, this.memory),
        );
    });
}
