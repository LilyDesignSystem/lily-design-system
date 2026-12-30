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

/** Match the native range step for value text rendered before the browser runs.
 * Steps start at min. Halfway values go up, except past the last valid step.
 * Work in decimal units to avoid announcing 0.30000000000000004. */
export function steppedRangeValue(value: number, min: number, max: number, step: number) {
    const bounded = rangeValue(value, min, max);
    const increment = Number.isFinite(step) && step > 0 ? step : 1;
    const places = (number: number) => {
        const [mantissa, exponent] = String(number).split("e");
        return (mantissa.split(".")[1]?.length ?? 0) - Number(exponent ?? 0);
    };
    const digits = Math.max(0, places(min), places(increment));
    // Shift the decimal point before rounding. Multiplication alone can move
    // the last step down by one (0.29 * 100 is just less than 29).
    const shift = (number: number, by: number) => {
        const [mantissa, exponent] = String(number).split("e");
        return Number(`${mantissa}e${Number(exponent ?? 0) + by}`);
    };
    const start = shift(min, digits);
    const stride = shift(increment, digits);
    const end = Math.floor(shift(max, digits));
    // Leave extreme scales to the native control when steps cannot be counted safely.
    if (![start, stride, end, end - start].every(Number.isSafeInteger)) return bounded;

    // Subtract the origin only from whole units. Subtracting a negative
    // minimum from the fractional position can round it up to a false tie.
    let whole = Math.floor(shift(bounded, digits));
    // Shifting 13.129999999999999 by two places can itself round to 1313.
    // Check the candidate and the midpoint in the original units.
    if (shift(whole, -digits) > bounded) whole--;
    const previous = whole - ((whole - start) % stride);
    const low = shift(previous, -digits);
    const high = shift(previous + stride, -digits);
    const midpoint = shift(previous + stride / 2, -digits);
    return high <= max && bounded > low && bounded >= midpoint ? high : low;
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

/** How far a value is through its range, 0 to 100, for a stylesheet to draw. Undefined with no value (indeterminate). */
export function rangePercent(
    value: number | string | null | undefined,
    min: number | string,
    max: number | string,
): number | undefined {
    const number = String(value ?? "").trim() ? Number(value) : NaN;
    if (!Number.isFinite(number)) return undefined;
    const limits = rangeLimits(Number(min), Number(max));
    if (limits.max <= limits.min) return 0;
    const done = rangeValue(number, limits.min, limits.max) - limits.min;
    // Four places: enough to draw with, without binary noise.
    return Number(((done / (limits.max - limits.min)) * 100).toFixed(4));
}
