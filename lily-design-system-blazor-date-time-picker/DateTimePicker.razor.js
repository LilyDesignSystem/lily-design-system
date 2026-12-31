// The date-time picker's browser code: a static web asset of the package, imported by DateTimePicker.razor.cs. Nothing here is built from a string, so
// it runs under script-src 'self' (tasks.md P108-T1). Tests: tests/js/date-time-picker.test.mjs.

const FOCUSABLE = 'button:not([disabled]):not([tabindex="-1"]), select:not([disabled])';
const trapped = new WeakSet();

/** Marks the field invalid, with this message, for the form it is in. An empty message clears it. */
export function setValidity(fieldId, message) {
    document.getElementById(fieldId)?.setCustomValidity(message);
}

/** Has focus left the picker? Asked once the move that raised focusout is over. */
export function focusLeft(rootId) {
    return new Promise((resolve) => {
        setTimeout(() => {
            const root = document.getElementById(rootId);
            resolve(!!root && !root.contains(document.activeElement));
        });
    });
}

/** Keeps Tab inside the dialog, wrapping at both ends. The listener goes with the element. */
export function trapFocus(dialogId) {
    const dialog = document.getElementById(dialogId);
    if (!dialog || trapped.has(dialog)) return;
    trapped.add(dialog);
    dialog.addEventListener("keydown", (event) => {
        if (
            event.key !== "Tab" ||
            event.defaultPrevented ||
            event.isComposing ||
            event.keyCode === 229
        )
            return;
        if (event.altKey || event.ctrlKey || event.metaKey) return;
        const controls = [...dialog.querySelectorAll(FOCUSABLE)];
        if (controls.length === 0) return;
        event.preventDefault();
        const step = event.shiftKey ? -1 : 1;
        let index = controls.indexOf(document.activeElement);
        if (index < 0 && event.shiftKey) index = 0;
        // A control that will not take focus, such as a hidden one, is passed over.
        for (const _ of controls) {
            index = (index + step + controls.length) % controls.length;
            controls[index].focus();
            if (document.activeElement === controls[index]) return;
        }
    });
}
