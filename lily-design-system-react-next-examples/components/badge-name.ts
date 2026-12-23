/** An unnamed badge keeps its visible text. Only give a static badge an
 * image role if it has a nonblank label or label reference. */
function nonBlank(text: unknown): string | undefined {
    return typeof text === "string" && text.trim() ? text : undefined;
}
export function badgeName(label: unknown, ariaLabel?: unknown, labelledBy?: unknown) {
    const name = nonBlank(ariaLabel) ?? nonBlank(label);
    const reference = nonBlank(labelledBy);
    return { name, reference, named: Boolean(name || reference) };
}
