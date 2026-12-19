// A development warning for a form field, or a group of them, that nobody can name (tasks.md P85-T24). It looks once the
// element is in the page, so a <label for>, a wrapping <label> or a <legend> counts as a name, as label, aria-label and
// aria-labelledby do.
import { warnMissingName } from "./dev-warning";

type Named = HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement | HTMLFieldSetElement;

/** The visible name an element already has: a field's <label>s, or a fieldset's own <legend>. */
const visibleName = (element: Named | null | undefined): unknown =>
    element && "labels" in element
        ? element.labels?.length
        : element?.querySelector(":scope > legend")?.textContent?.trim();

/** A ref for `component`'s field that warns when the field has no name. */
export function nameWarning(
    component: string,
    props: { label?: string; [key: string]: unknown },
): (field: Named) => void {
    return (field) =>
        queueMicrotask(() =>
            warnMissingName(
                component,
                props.label,
                props["aria-label"],
                props["aria-labelledby"],
                visibleName(field),
            ),
        );
}
