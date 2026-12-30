import { effect, ElementRef, inject } from "@angular/core";

/**
 * Writes attributes on the host element only while the component has a value for them. A `host` binding would clear a
 * consumer's own `[attr.aria-sort]` on the same element whenever the component had nothing to say.
 */
export function ownAttributes(values: () => Record<string, string | number | undefined>): void {
    const host = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
    const owned = new Set<string>();
    effect(() => {
        for (const [name, value] of Object.entries(values())) {
            if (value !== undefined) {
                host.setAttribute(name, String(value));
                owned.add(name);
            } else if (owned.delete(name)) {
                host.removeAttribute(name);
            }
        }
    });
}
