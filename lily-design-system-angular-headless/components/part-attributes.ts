// A consumer's attributes on an element a component renders inside (tasks.md P85-T8), for the catalogs whose templates cannot
// spread an object: Angular and Web Components. Classes join the component's own; the attributes the component owns, such as
// its role, ARIA and popover wiring, are left alone.

/** true writes an empty attribute; false, null and undefined write none. Listeners are not attributes. */
export type PartAttributes = Record<string, string | number | boolean | null | undefined>;

/** Write `attributes` on `element`, but none named in `own`. The function returned takes them off again. */
export function applyPartAttributes(
    element: Element,
    attributes: PartAttributes | undefined,
    own: readonly string[],
): () => void {
    const undo: (() => void)[] = [];
    for (const [name, value] of Object.entries(attributes ?? {})) {
        if (value === false || value === null || value === undefined || own.includes(name))
            continue;
        if (name === "class") {
            const added = String(value)
                .split(/\s+/)
                .filter((part) => part && !element.classList.contains(part));
            element.classList.add(...added);
            undo.push(() => element.classList.remove(...added));
        } else {
            element.setAttribute(name, value === true ? "" : String(value));
            undo.push(() => element.removeAttribute(name));
        }
    }
    return () => undo.forEach((step) => step());
}
