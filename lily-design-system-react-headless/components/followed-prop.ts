// useFollowedProp — state that starts from a prop and follows it when it changes.
//
// A component that keeps a value in state (checked, open, value) and lets the consumer set it must show a changed prop in
// the render that changes it. Copying it in an effect shows the old value for one render first, which a layout effect, a
// ref callback or a fast key press can meet (tasks.md P96-T53, P96-T60). Setting state while rendering makes React render
// again before it commits, so the old value never reaches the page.

import {
    useImperativeHandle,
    useLayoutEffect,
    useRef,
    useState,
    type Dispatch,
    type Ref,
    type SetStateAction,
} from "react";

/**
 * The value and its setter. `prop` is followed when it changes; `undefined` means the consumer does not set it, and leaves
 * the value alone. `same` compares two props, for an array or object written inline, which is new on every render.
 */
export function useFollowedProp<T>(
    prop: T | undefined,
    initial: T | (() => T),
    same: (a: T | undefined, b: T | undefined) => boolean = Object.is,
): [T, Dispatch<SetStateAction<T>>] {
    const [value, setValue] = useState<T>(initial);
    const [seen, setSeen] = useState(() => prop);
    if (!same(seen, prop)) {
        setSeen(() => prop);
        if (prop !== undefined) setValue(() => prop);
    }
    return [value, setValue];
}

/** Whether two lists of chosen values are the same, in the same order. */
export function sameValues(a: string[] | undefined, b: string[] | undefined): boolean {
    return a === b || (a?.length === b?.length && !!a?.every((value, at) => value === b?.[at]));
}

/**
 * The ref for a radio whose selection the browser owns: a changed `checked` prop still selects or clears it (saved data
 * that arrives after the first render, say). `defaultChecked` alone cannot, once React has marked the input as chosen.
 * `forwarded` is the consumer's own ref, which keeps working.
 */
export function useFollowedChecked(checked: boolean, forwarded?: Ref<HTMLInputElement>) {
    const field = useRef<HTMLInputElement>(null);
    const seen = useRef(checked);
    useImperativeHandle(forwarded, () => field.current!, []);
    useLayoutEffect(() => {
        if (seen.current === checked) return;
        seen.current = checked;
        field.current!.checked = checked;
    }, [checked]);
    return field;
}
