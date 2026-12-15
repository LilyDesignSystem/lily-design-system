// FieldAttributesDirective — puts a field's `attributes` (rows, autocomplete, maxlength, …) on its control. Angular
// templates cannot spread an object of attributes, so this sets and removes them as the object changes. Internal to
// the package.

import { Directive, effect, ElementRef, inject, input, Renderer2 } from "@angular/core";

@Directive({ selector: "[lilyFieldAttributes]", standalone: true })
export class FieldAttributesDirective {
    readonly lilyFieldAttributes = input<Record<string, unknown> | undefined>(undefined);
    private readonly element = inject<ElementRef<HTMLElement>>(ElementRef);
    private readonly renderer = inject(Renderer2);
    private applied: string[] = [];

    constructor() {
        effect(() => {
            const attributes = this.lilyFieldAttributes() ?? {};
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
        });
    }
}
