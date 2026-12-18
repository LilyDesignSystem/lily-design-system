// A development warning for a form field nobody can name (tasks.md P85-T24). It looks once the field is in the page, so a
// <label for> or a wrapping <label> counts as a name, as label, aria-label and aria-labelledby do.
import { onMounted, useAttrs } from "vue";
import type { Ref } from "vue";
import { warnMissingName } from "./dev-warning";

type Field = HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement;

/** Warn when `component`'s field has no name. */
export function useNameWarning(
    component: string,
    props: { label?: string },
    field: Ref<Field | null>,
): void {
    const attrs = useAttrs();
    onMounted(() =>
        warnMissingName(
            component,
            props.label,
            attrs["aria-label"],
            attrs["aria-labelledby"],
            field.value?.labels?.length,
        ),
    );
}
