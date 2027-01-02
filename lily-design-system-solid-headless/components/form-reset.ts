// form-reset — restore a stateful input when its form is reset, the Solid 2 port of the other catalogs' helper.
//
// A native <input> restores its own value on form reset, but a component that holds its value in a signal does not:
// the signal keeps the edited value and writes it straight back. useFormReset listens for "reset" on the element's
// <form> (its own form, a form attribute counting, for a form control) and, on the next task (after the browser has restored the native controls), calls onReset unless the reset
// event was cancelled. Call it during the component's setup with an accessor for the element.
import { afterFormReset, formOwner } from "./after-form-reset";
import { createEffect, onCleanup, onSettled, untrack } from "solid-js";
import { followed } from "./followed";

export function useFormReset(
    element: () => Element | null | undefined,
    onReset: () => void,
    formId?: () => string | undefined,
) {
    let stop: ReturnType<typeof afterFormReset> | undefined;
    let listening: Element | null = null;
    const listen = () => {
        const owner = formOwner(element(), formId?.());
        // The same form keeps its listener: a new one would forget a reset still waiting for the next task.
        if (owner === listening) return;
        stop?.();
        listening = owner;
        stop = owner ? afterFormReset(owner, () => untrack(onReset)) : undefined;
    };
    onCleanup(() => stop?.());
    // A form prop or a conditional field can change after mount. Resolve the
    // native owner after Solid has applied those changes to the DOM.
    if (formId)
        createEffect(
            followed(() => [formId(), element()]),
            () => untrack(listen),
        );
    else onSettled(listen);
    return Object.assign(() => stop?.takeReset() ?? false, {
        flush: () => stop?.flush() ?? false,
    });
}
