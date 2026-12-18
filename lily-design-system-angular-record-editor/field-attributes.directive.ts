// FieldAttributesDirective — puts a field's `attributes` (rows, autocomplete, maxlength, …) on its control. Angular
// templates cannot spread an object of attributes, so this sets and removes them as the object changes. One given as a
// function is read again when the control takes focus: a date's `max` left open over midnight becomes the new today
// before the person picks. Internal to the package.

import { Directive, effect, ElementRef, inject, input, Renderer2 } from "@angular/core";
import { resolveAttributes, type RecordField } from "./record-draft";

@Directive({
    selector: "[lilyFieldAttributes]",
    standalone: true,
    host: { "(focus)": "apply()" },
})
export class FieldAttributesDirective {
    readonly lilyFieldAttributes = input<RecordField<string>["attributes"]>(undefined);
    private readonly element = inject<ElementRef<HTMLElement>>(ElementRef);
    private readonly renderer = inject(Renderer2);
    private applied: string[] = [];

    constructor() {
        effect(() => this.apply());
    }

    protected apply(): void {
        const attributes: Record<string, unknown> =
            resolveAttributes(this.lilyFieldAttributes()) ?? {};
        for (const name of this.applied)
            if (!(name in attributes))
                this.renderer.removeAttribute(this.element.nativeElement, name);
        this.applied = [];
        for (const [name, value] of Object.entries(attributes)) {
            if (value === undefined || value === null || value === false) {
                this.renderer.removeAttribute(this.element.nativeElement, name);
                continue;
            }
            this.renderer.setAttribute(
                this.element.nativeElement,
                name,
                value === true ? "" : String(value),
            );
            this.applied.push(name);
        }
    }
}
