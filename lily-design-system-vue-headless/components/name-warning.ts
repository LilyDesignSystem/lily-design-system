// A development warning for a form field, or a group of them, that nobody can name (tasks.md P85-T24). It looks once the
// element is in the page, so a <label for>, a wrapping <label> or a <legend> counts as a name, as label, aria-label and
// aria-labelledby do.
import { onMounted, useAttrs } from "vue";
import type { Ref } from "vue";
import { warnMissingName } from "./dev-warning";

type Named = HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement | HTMLFieldSetElement;

/** The visible name an element already has: a field's <label>s, or a fieldset's own <legend>. */
const visibleName = (element: Named | null | undefined): unknown =>
    element && "labels" in element
        ? element.labels?.length
        : element?.querySelector(":scope > legend")?.textContent?.trim();

/** Warn when `component`'s field has no name. */
export function useNameWarning(
    component: string,
    props: { label?: string },
    field: Ref<Named | null>,
): void {
    const attrs = useAttrs();
    onMounted(() =>
        warnMissingName(
            component,
            props.label,
            attrs["aria-label"],
            attrs["aria-labelledby"],
            visibleName(field.value),
        ),
    );
}
