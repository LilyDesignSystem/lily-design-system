/** Prefer the forwarded aria-label, then the component label, then a text fallback.
 * Omit blank names so a visible label, legend or child text can still be used. */
export function resolveLabel(
    label?: string,
    ariaLabel?: string | null,
    fallback?: string,
): string | undefined {
    if (ariaLabel?.trim()) return ariaLabel;
    if (label?.trim()) return label;
    return fallback?.trim() ? fallback : undefined;
}
