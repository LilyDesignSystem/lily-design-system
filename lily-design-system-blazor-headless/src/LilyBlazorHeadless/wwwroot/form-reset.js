// form-reset.js: a form reset for a hidden form field a Blazor component renders itself (SwitchButton's and Combobox's,
// tasks.md P96-T45). A hidden input keeps its value through a reset, and the component's state is C#'s, so one tick after
// the form's `reset`, and not when a listener cancelled it, the module calls back the component's [JSInvokable] method,
// which puts its state back to what it was given first. The form is the field's own, so a `form` attribute counts.
// Under static rendering nothing runs this.

export function attachFormReset(field, dotnet, method) {
    const form = field?.form;
    let timer;
    const onReset = (event) => {
        clearTimeout(timer);
        timer = setTimeout(() => {
            if (!event.defaultPrevented) dotnet.invokeMethodAsync(method);
        }, 0);
    };
    form?.addEventListener("reset", onReset);
    return {
        dispose() {
            clearTimeout(timer);
            form?.removeEventListener("reset", onReset);
        },
    };
}
