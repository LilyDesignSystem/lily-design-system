// Generated from shared/pin-keys.ts by bin/sync-shared-modules; edit the shared module, never this copy.
/** Return a box to focus, or Backspace for the caller to apply to the current
 * digits. A reset may have completed before the framework has drawn them. */
export function pinKey(
    event               ,
    field                  ,
    index        ,
    count        ,
)                                   {
    if (
        event.defaultPrevented ||
        event.isComposing ||
        event.keyCode === 229 ||
        event.altKey ||
        event.ctrlKey ||
        event.metaKey ||
        field.readOnly ||
        field.matches(":disabled")
    )
        return;
    if (event.key === "Backspace") {
        event.preventDefault();
        return "Backspace";
    }
    if (event.shiftKey || (event.key !== "ArrowLeft" && event.key !== "ArrowRight")) return;
    const rtl = field.ownerDocument.defaultView?.getComputedStyle(field).direction === "rtl";
    const next = index + ((event.key === "ArrowLeft") === rtl ? 1 : -1);
    if (next < 0 || next >= count) return;
    event.preventDefault();
    return next;
}

/** Keep empty positions while resizing or restoring the original code. */
export function pinSlots(source                            , length        )           {
    return Array.from({ length }, (_, index) => {
        const digit = source[index] ?? "";
        return /^[0-9]$/.test(digit) ? digit : "";
    });
}

/** A single digit, an autofilled run of digits or an empty box. Leave
 * untouched positions in place, including gaps before an out-of-order edit. */
export function pinEntry(digits                   , index        , text        )           {
    const next = digits.slice();
    const inserted = text.slice(0, digits.length - index);
    for (let i = 0; i < Math.max(1, inserted.length); i++) next[index + i] = inserted[i] ?? "";
    return next;
}
