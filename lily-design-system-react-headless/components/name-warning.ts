// A development warning for a form field nobody can name (tasks.md P85-T24). It looks once the field is in the page, so a
// <label for> or a wrapping <label> counts as a name, as label, aria-label and aria-labelledby do.
import { useCallback, useEffect, useRef } from "react";
import type { MutableRefObject } from "react";
import { warnMissingName } from "./dev-warning";

type Field = HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement;

/**
 * Warn when `component`'s field has no name. Put the returned ref on the field after `{...restProps}`: it fills the
 * component's `own` ref, when it has one, and the consumer's, which React 19 passes as a prop.
 */
export function useNameWarning<T extends Field>(
    component: string,
    label: string | undefined,
    restProps: Record<string, unknown>,
    own?: MutableRefObject<T | null>,
): (node: T | null) => void | (() => void) {
    const field = useRef<T | null>(null);
    const consumerRef = restProps.ref;
    useEffect(() => {
        warnMissingName(
            component,
            label,
            restProps["aria-label"],
            restProps["aria-labelledby"],
            field.current?.labels?.length,
        );
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);
    return useCallback(
        (node: T | null) => {
            field.current = node;
            if (own) own.current = node;
            if (typeof consumerRef === "function") return consumerRef(node);
            if (consumerRef && typeof consumerRef === "object")
                (consumerRef as MutableRefObject<T | null>).current = node;
        },
        [own, consumerRef],
    );
}
