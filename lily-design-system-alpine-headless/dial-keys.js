// Generated from shared/dial-keys.ts by bin/sync-shared-modules; edit the shared module, never this copy.
// Dials and custom sliders share arrow, direction and decimal stepping rules.
export function dialValue(value        , min        , max        )         {
    return Math.min(max, Math.max(min, Number.isFinite(value) ? value : 0));
}

// Keep decimal steps such as 0.1 from accumulating binary rounding noise in
// aria-valuenow. Preserve any extra places in a consumer's starting value.
function places(value        )         {
    const [mantissa, exponent] = String(value).split("e");
    return Math.max(0, (mantissa.split(".")[1]?.length ?? 0) - Number(exponent ?? 0));
}

/** Return a changed value only. Handled keys are consumed even at a bound. */
export function dialKey(
    event               ,
    element         ,
    value        ,
    min        ,
    max        ,
    step        ,
    mode                    = "dial",
)                     {
    if (
        event.defaultPrevented ||
        event.isComposing ||
        event.keyCode === 229 ||
        event.target !== element
    )
        return;
    if (element.closest('[inert], [hidden], [aria-disabled="true"]')) return;
    if (event.altKey || event.ctrlKey || event.metaKey) return;
    const key = event.key;
    let next        ;
    if (key === "Home") next = min;
    else if (key === "End") next = max;
    else {
        let direction        ;
        const page = mode === "slider" && (key === "PageUp" || key === "PageDown");
        if (page) direction = key === "PageUp" ? 1 : -1;
        else if (key === "ArrowUp" || key === "ArrowRight") direction = 1;
        else if (key === "ArrowDown" || key === "ArrowLeft") direction = -1;
        else return;
        if (
            (key === "ArrowLeft" || key === "ArrowRight") &&
            element.ownerDocument.defaultView?.getComputedStyle(element).direction === "rtl"
        ) {
            direction *= -1;
        }
        const increment = Number.isFinite(step) && step > 0 ? step : 1;
        const large = page || (mode === "dial" && event.shiftKey);
        const raw = value + direction * increment * (large ? 10 : 1);
        const precision = Math.max(places(value), places(increment));
        next = precision <= 100 ? Number(raw.toFixed(precision)) : raw;
    }
    event.preventDefault();
    const bounded = Math.min(max, Math.max(min, next));
    return bounded === value ? undefined : bounded;
}
