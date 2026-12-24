// restoreOnFormReset — put a form control back to its initial value when its form resets.
//
// A control bound with `[value]="value()"` and `(input)="value.set(...)"` keeps its
// value in the component's model, which the browser's own reset knows nothing
// about: the field blanks while the model keeps what the user typed, so the page
// and the form disagree. Call this from the component's constructor with its
// model. One tick after `reset`, once the browser has reset the DOM, and not when
// a listener cancelled it, the model goes back to the value it had after the
// first render and the control is rewritten to match, even if the model did
// not change. For Angular Forms the accessor has already supplied the value,
// so only the native control needs updating.
//
// `index` picks which native control of the host the model drives (default the first).
// `formId`, when it returns an id, names the form to follow instead of the one around the host (a control whose
// `form` attribute puts it in a form elsewhere).

import { LILY_FORM_MANAGED } from "./form-value";
import { restoreRating } from "./rating-scale";
import { followReset, formOwner } from "./after-form-reset";
import {
    DestroyRef,
    ElementRef,
    afterNextRender,
    afterRenderEffect,
    inject,
    type ModelSignal,
} from "@angular/core";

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

export function restoreOnFormReset<T>(
    model: ModelSignal<T>,
    index = 0,
    formId?: () => string | undefined,
    afterReset?: () => void,
    formatInitial?: (initial: T) => T,
) {
    const host = inject<ElementRef<HTMLElement>>(ElementRef);
    const managed = inject(LILY_FORM_MANAGED, { self: true, optional: true });
    const field = () =>
        host.nativeElement.querySelectorAll<Field>("input, select, textarea")[index];
    // Read the model once, even if an external form changes later.
    let initial: T;
    // A localized text field can change its separators between mounting and reset.
    const initialValue = () => (formatInitial ? formatInitial(initial) : initial);
    const restore = () => {
        // Angular Forms already reset its model. Writing the initial value
        // back would replace null and mark a freshly reset control dirty.
        if (!managed) {
            const value = initialValue();
            model.set(Array.isArray(value) ? ([...value] as T) : value);
        }
        const control = field();
        if (control) write(control, model());
        afterReset?.();
    };
    const follow = followReset(restore);
    inject(DestroyRef).onDestroy(() => follow(null));
    afterNextRender(() => {
        const value = model();
        initial = Array.isArray(value) ? ([...value] as T) : value;
        if (!formId) follow(host.nativeElement.closest("form"), field());
    });
    if (formId) {
        // Read the signal after Angular has written the new form attribute.
        // A picker without a name has no hidden input to ask for its owner.
        afterRenderEffect(() => {
            const id = formId();
            const control = field();
            follow(formOwner(control ?? host.nativeElement, id), control);
        });
    }
    // Actions such as Search need the restored field for native validation
    // before the deferred callback. Other edits can still just take the reset.
    return Object.assign(follow.takeReset, {
        // A picker can calculate the next selection without emitting an
        // intermediate change for the reset itself.
        value: () => (managed ? model() : initialValue()),
    });
}

/** Angular binds checked as a property. Restore the selected radio even if
 * the signal is unchanged. A forms adapter supplies its own reset value. */
export function restoreRadiosOnFormReset(
    model: ModelSignal<string>,
    formId: () => string | undefined,
) {
    const host = inject<ElementRef<HTMLElement>>(ElementRef);
    const managed = inject(LILY_FORM_MANAGED, { self: true, optional: true });
    let initial: string;
    afterNextRender(() => {
        initial = model();
    });
    return restoreOnOwnFormReset(
        () => formOwner(host.nativeElement.querySelector("fieldset"), formId()),
        () => {
            if (!managed) model.set(initial);
            restoreRating(host.nativeElement, model());
        },
    );
}

/** Read the form after the view query and native form attribute have settled.
 * Keep a pending reset when a rerender leaves the owner unchanged. */
export function restoreOnOwnFormReset(
    owner: () => HTMLFormElement | null,
    restore: () => void,
): () => boolean {
    const follow = followReset(restore);
    afterRenderEffect(() => follow(owner()));
    inject(DestroyRef).onDestroy(() => follow(null));
    return follow.takeReset;
}
