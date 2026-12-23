/** A blank forwarded name must leave a visible label or heading available. */
export function resolveLabel(
    label: string | undefined,
    ariaLabel: unknown,
    fallback?: string,
): string | undefined {
    if (typeof ariaLabel === "string" && ariaLabel.trim()) return ariaLabel;
    if (label?.trim()) return label;
    return fallback?.trim() ? fallback : undefined;
}
