// useFormReset — restore a form control's initial value when its form resets.
//
// A control bound with v-model keeps its value in the component's model, and the
// browser's own reset knows nothing about it: the field blanks (or unchecks)
// while the model keeps what the user typed, so the page and the form disagree.
// The component calls this with its model and the control; one tick after
// `reset`, once the browser has reset the DOM, and not when a listener cancelled
// it, the model goes back to the value it had when the component was created
// (the consumer hears it through update:modelValue) and the control is rewritten
// to match, so the field is right even when the model did not change.

import { onBeforeUnmount, onMounted, onUpdated, type Ref } from "vue";

import { followReset, formOwner } from "./after-form-reset";

type Field = HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement;

function write(el: Field, value: unknown): void {
    if (el instanceof HTMLSelectElement && el.multiple) {
        const selected = Array.isArray(value) ? value.map(String) : [];
        for (const option of Array.from(el.options))
            option.selected = selected.includes(option.value);
    } else if (el instanceof HTMLInputElement && (el.type === "checkbox" || el.type === "radio")) {
        el.checked = Boolean(value);
    } else {
        el.value = value === undefined || value === null ? "" : String(value);
    }
}

export function useFormReset<T>(
    model: Ref<T>,
    field: Ref<Field | null>,
    afterReset?: () => void,
): () => boolean {
    const initial = Array.isArray(model.value) ? ([...model.value] as T) : model.value;
    return useFormResetOf(field, () => {
        model.value = Array.isArray(initial) ? ([...initial] as T) : initial;
        if (field.value) write(field.value, initial);
        afterReset?.();
    });
}

/** For a control whose checked state is a prop, restore the current prop. */
export function useFormResetToProp(field: Ref<Field | null>, current: () => unknown): void {
    useFormResetOf(field, () => {
        if (field.value) write(field.value, current());
    });
}

/** Follow the control's native owner, including a form attribute or a
 * conditional hidden input that appears after the component mounts. */
export function useFormResetOf(
    field: Ref<Element | null>,
    restore: () => void,
    formId?: () => string | undefined,
): () => boolean {
    const follow = followReset(restore);
    const sync = () => {
        const el = field.value;
        // A composite control manages its own parts. Only a native control's
        // own input event can supersede its pending reset.
        follow(formOwner(el, formId?.()), el?.matches("input,textarea,select") ? el : undefined);
    };
    onMounted(sync);
    onUpdated(sync);
    onBeforeUnmount(() => follow(null));
    return follow.takeReset;
}
