// A development warning for a form field nobody can name (tasks.md P85-T24). It looks once the field is in the page, so a
// <label for> or a wrapping <label> counts as a name, as label, aria-label and aria-labelledby do.
import { warnMissingName } from "./dev-warning";

type Field = HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement;

/** A ref for `component`'s field that warns when the field has no name. */
export function nameWarning(
    component: string,
    props: { label?: string; [key: string]: unknown },
): (field: Field) => void {
    return (field) =>
        queueMicrotask(() =>
            warnMissingName(
                component,
                props.label,
                props["aria-label"],
                props["aria-labelledby"],
                field.labels?.length,
            ),
        );
}
