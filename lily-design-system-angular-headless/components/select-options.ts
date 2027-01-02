// Options a page adds after a select's value is set, such as a list that was loading (tasks.md P96-T58).
//
// A `<select>` drops a value it has no option for, then shows the first option that arrives; Angular writes the
// `[value]` binding again only when the value changes. So each time the options change, put the value back.

import { DestroyRef, ElementRef, inject } from "@angular/core";

/** Call from a constructor: `apply` runs on the host's select after its options change. */
export function followOptions(apply: (select: HTMLSelectElement) => void): void {
    const host = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
    const destroyRef = inject(DestroyRef);
    // On the server there is no observer, and nothing arrives later.
    if (typeof MutationObserver === "undefined") return;
    // Each of these components always draws its select.
    const observer = new MutationObserver(() => apply(host.querySelector("select")!));
    observer.observe(host, { childList: true, subtree: true });
    destroyRef.onDestroy(() => observer.disconnect());
}

/** Selects the option a single select's value names; a value no option has is left alone. */
export function showValue(select: HTMLSelectElement, value: string): void {
    if (Array.from(select.options).some((option) => option.value === value)) select.value = value;
}

/** Selects the options a multiple select's value names. */
export function showValues(select: HTMLSelectElement, values: readonly string[]): void {
    for (const option of Array.from(select.options))
        option.selected = values.includes(option.value);
}
