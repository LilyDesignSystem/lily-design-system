// FieldValueDirective — puts a field's value in its input, only when it differs. Half a number or date reads as blank, and
// writing that blank, as a [value] binding does, would wipe what the person is typing. Internal to the package.

import { Directive, effect, ElementRef, inject, input } from "@angular/core";

@Directive({ selector: "input[lilyFieldValue]", standalone: true })
export class FieldValueDirective {
    readonly lilyFieldValue = input.required<string>();
    private readonly element = inject<ElementRef<HTMLInputElement>>(ElementRef).nativeElement;

    constructor() {
        effect(() => {
            const value = this.lilyFieldValue();
            if (this.element.value !== value) this.element.value = value;
        });
    }
}
