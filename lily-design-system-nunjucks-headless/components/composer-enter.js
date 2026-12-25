// Generated from shared/composer-enter.ts by bin/sync-shared-modules; edit the shared module, never this copy.
/** Keep Enter on the same form validation and cancellation path as a click on Send. */
export function composerEnter(
    event               ,
    field                     ,
    button                          ,
    shortcuts = false,
)       {
    if (
        event.key !== "Enter" ||
        event.defaultPrevented ||
        event.shiftKey ||
        event.altKey ||
        (!shortcuts && (event.ctrlKey || event.metaKey)) ||
        event.isComposing ||
        event.keyCode === 229 ||
        field.matches(":disabled")
    )
        return;

    // A held key must not send multiple messages or insert newlines. Stop is button-only.
    event.preventDefault();
    if (
        event.repeat ||
        !field.value.trim() ||
        !button ||
        button.type !== "submit" ||
        button.matches(":disabled") ||
        button.form !== field.form
    )
        return;
    field.form?.requestSubmit(button);
}

/** The first edit or a native reset can precede the framework's next
 * render. Keep Send current for a key or click in the same task. */
export function syncComposerSend(
    field                     ,
    button                          ,
)       {
    if (
        button?.dataset["state"] === "send" &&
        button.type === "submit" &&
        button.form === field.form &&
        !field.matches(":disabled")
    )
        button.disabled = !field.value.trim();
}
