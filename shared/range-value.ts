/** Keep the native track and the value binding on the same finite scale. */
export function rangeLimits(min: number, max: number, fallbackMax = 100) {
    const lower = Number.isFinite(min) ? min : 0;
    return { min: lower, max: Math.max(lower, Number.isFinite(max) ? max : fallbackMax) };
}

/** A range with reversed limits has one position, its minimum. */
export function rangeValue(value: number, min: number, max: number) {
    const number = Number.isFinite(value) ? value : min / 2 + max / 2;
    return Math.max(min, Math.min(number, max));
}

/** The browser may round to the nearest step without firing an input event.
 * Reapply a value outside new limits if the thumb hasn't moved yet. */
export function nativeRangeValue(field: HTMLInputElement, value: number, min: number, max: number) {
    const bounded = rangeValue(value, min, max);
    if (field.valueAsNumber !== bounded) field.value = String(bounded);
    return field.valueAsNumber;
}

/** Keep the upper endpoint authoritative when both endpoints are supplied. */
export function rangePair(minimum: number, maximum: number, limits: { min: number; max: number }) {
    const high = rangeValue(maximum, limits.min, limits.max);
    return { low: rangeValue(minimum, limits.min, high), high };
}

/** Clamp the lower thumb against the actual step-rounded upper position. */
export function nativeRangePair(
    lower: HTMLInputElement,
    upper: HTMLInputElement,
    minimum: number,
    maximum: number,
    limits: { min: number; max: number },
) {
    const high = nativeRangeValue(upper, maximum, limits.min, limits.max);
    return { low: nativeRangeValue(lower, minimum, limits.min, high), high };
}
