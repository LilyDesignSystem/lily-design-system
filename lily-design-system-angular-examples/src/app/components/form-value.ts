// form-value — the model a Lily form control offers to LilyFormControl (form-control.ts), the Angular forms adapter.
//
// A component whose state is a form value provides it here with `provideFormValue(() => TextInput, "value")`. The
// token holds the component's own two-way model (`value`, `checked` or `pressed`), so the adapter reads and writes
// the very signal the template renders: no second copy of the value. This file has no @angular/forms import, so a
// component that provides the token does not make an app without forms load them (tasks.md P96-T47).

import {
    inject,
    InjectionToken,
    type ModelSignal,
    type Provider,
    type Type,
    type WritableSignal,
} from "@angular/core";

/** The two-way model that holds a Lily form control's value. */
export const LILY_FORM_VALUE = new InjectionToken<ModelSignal<unknown>>("LILY_FORM_VALUE");

/** The forms directive owns reset values, including null for nullable controls. */
export const LILY_FORM_MANAGED = new InjectionToken<boolean>("LILY_FORM_MANAGED");

/** Provide `type`'s model named `key` as the component's form value. `type` is a thunk, read when first injected. */
export function provideFormValue<T>(type: () => Type<T>, key: keyof T & string): Provider {
    return {
        provide: LILY_FORM_VALUE,
        useFactory: () => (inject(type()) as Record<string, unknown>)[key] as ModelSignal<unknown>,
    };
}

/**
 * Where a component whose template decides what is disabled takes the form's disabled state: one it draws itself (a
 * `role="slider"`), or native controls it creates or disables on its own, which setting the DOM would miss or undo.
 */
export const LILY_FORM_DISABLED = new InjectionToken<WritableSignal<boolean>>("LILY_FORM_DISABLED");

/** Provide `type`'s writable signal named `key` as where the form's disabled state goes. */
export function provideFormDisabled<T>(type: () => Type<T>, key: keyof T & string): Provider {
    return {
        provide: LILY_FORM_DISABLED,
        useFactory: () =>
            (inject(type()) as Record<string, unknown>)[key] as WritableSignal<boolean>,
    };
}
