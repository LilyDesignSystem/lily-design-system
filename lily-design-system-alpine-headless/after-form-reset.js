// Generated from shared/after-form-reset.ts by bin/sync-shared-modules; edit the shared module, never this copy.
/** Run after the browser restores the native controls. Cancellation can
 * happen later in the event dispatch. A cancelled second reset must not
 * hide a successful first one in the same task. When a field is supplied,
 * a newer input event takes precedence, even if its text matches the default. */
export function afterFormReset(form         , restore            , field          ) {
    return listenForReset(form, () => form, restore, field);
}

/** Hidden fields in standalone widgets can change their form attribute
 * without a render. Observe resets in their own document or shadow tree. */
export function afterFieldReset(
    field                                                            ,
    restore            ,
    editor          ,
) {
    return listenForReset(field.getRootNode(), () => field.form, restore, editor);
}

function listenForReset(
    target      ,
    owner                      ,
    restore            ,
    field          ,
) {
    // Shadow DOM events may lose their target after dispatch.
    let pending                                    = [];
    // A switch toggled before the timer runs needs the reset state as its
    // starting point. A reset still dispatching can yet be cancelled.
    const takeReset = () => {
        if (!pending.length) return false;
        const current = owner();
        const accepted = pending.some(
            ({ event, form }) =>
                event.eventPhase === 0 && form === current && !event.defaultPrevented,
        );
        pending = pending.filter(({ event }) => event.eventPhase !== 0);
        return accepted;
    };
    // A keyboard action may need the restored state before the timer runs.
    // Return whether the action should start from that state, even when a
    // framework batches the corresponding render.
    const flush = () => {
        if (!takeReset()) return false;
        restore();
        return true;
    };
    let timer                                           ;
    const onReset = (event       )       => {
        const form = owner();
        if (!form || event.target !== form) return;
        pending.push({ event, form });
        if (timer !== undefined) return;
        timer = setTimeout(() => {
            timer = undefined;
            flush();
        }, 0);
    };
    const onInput = () => {
        takeReset();
    };
    field?.addEventListener("input", onInput);
    target.addEventListener("reset", onReset, true);
    const dispose = () => {
        pending.length = 0;
        clearTimeout(timer);
        field?.removeEventListener("input", onInput);
        target.removeEventListener("reset", onReset, true);
    };
    return Object.assign(dispose, { takeReset, flush });
}

/** Keep the listener across renders of the same form. A field may be moved
 * to a different owner with its form attribute. Follow the optional native
 * field too so a new edit takes precedence. Pass null to disconnect. */
export function followReset(restore            ) {
    let owner                         = null;
    let current                     ;
    let detach                                               ;
    const follow = (form                        , field          )       => {
        if (form === owner && field === current) return;
        detach?.();
        owner = form;
        current = field;
        detach = form ? afterFormReset(form, restore, field) : undefined;
    };
    const takeReset = Object.assign(() => detach?.takeReset() ?? false, {
        flush: () => detach?.flush() ?? false,
    });
    return Object.assign(follow, { takeReset });
}

/** Prefer the native owner. A custom control such as a listbox can name
 * its form without rendering an input. Resolve that id in its own tree. */
export function formOwner(
    element                            ,
    formId         ,
)                         {
    if (!element) return null;
    if ("form" in element) return (element                    ).form;
    if (!formId) return element.closest("form");
    const root = element.getRootNode()                         ;
    const owner = root.getElementById?.(formId);
    return owner?.localName === "form" ? (owner                   ) : null;
}
