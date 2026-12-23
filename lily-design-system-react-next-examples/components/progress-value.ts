// JavaScript consumers can also supply a numeric attribute as a string.
// Preserve the caller's range without exposing non-numeric ARIA values.
export function rangeValue(value: number | string): number | undefined {
    if (typeof value === "string" && value.trim()) value = Number(value);
    return typeof value === "number" && Number.isFinite(value) ? value : undefined;
}
