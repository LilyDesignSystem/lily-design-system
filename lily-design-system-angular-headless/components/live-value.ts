// Writes an input's value only when what the box holds differs from it. A browser reports a half-typed number or date
// ("-", "1e", "1.", a date with one part) as blank, so writing that blank back would wipe what was typed.

import { Directive, ElementRef, inject, Input } from "@angular/core";

/** `[lilyValue]` in place of `[value]` on an input. */
@Directive({ selector: "input[lilyValue]", standalone: true })
export class LilyValue {
    private readonly field: HTMLInputElement = inject(ElementRef).nativeElement;

    @Input()
    set lilyValue(value: unknown) {
        const next = value === null || value === undefined ? "" : String(value);
        const shown = this.field.value;
        // "1.0" is the number 1: rewriting it would stop "1.05" being typed.
        const same =
            shown === next ||
            (this.field.type === "number" &&
                shown !== "" &&
                next !== "" &&
                Number(shown) === Number(next));
        if (!same) this.field.value = next;
    }
}
