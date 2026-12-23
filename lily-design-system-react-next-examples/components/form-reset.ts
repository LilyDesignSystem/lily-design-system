// useFormReset — run a callback after the control's form resets.
//
// React keeps a controlled field's default value in step with its value, so the
// browser's own reset is a no-op for a field whose value lives in component
// state: the DOM stays as the user left it. A component that keeps a form
// control's value in state calls this with a function that restores the value
// it started with. The callback runs one tick after `reset`, once the browser
// has reset the DOM, and not at all when a listener cancelled the reset.

import { useLayoutEffect, useRef, useState, type RefObject } from "react";
import { followReset, formOwner } from "./after-form-reset";

export function useFormReset(
    ref: RefObject<Element | null>,
    onReset: () => void,
    formId?: string,
): () => boolean {
    const latest = useRef(onReset);
    const [follow] = useState(() => followReset(() => latest.current()));
    useLayoutEffect(() => {
        latest.current = onReset;
        follow(formOwner(ref.current, formId));
    });
    useLayoutEffect(() => () => follow(null), [follow]);
    return follow.takeReset;
}
