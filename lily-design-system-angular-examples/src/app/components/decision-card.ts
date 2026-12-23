/** A missing card ID falls back to the card's words. Keep the two kinds of
 * identity distinct even if an ID looks like a serialized list. */
export function cardIdentity(
    id: string | null | undefined,
    summary: string,
    indicator: string,
    source: string,
) {
    return JSON.stringify(id?.trim() ? [id] : [summary, indicator, source]);
}

export function cardName(label: string | null | undefined, summary: string) {
    return label?.trim() ? label : summary;
}

/** The empty value is the placeholder. Keep the original reason list to
 * decide whether a choice is required, even if every code is blank. */
export function reasonChoices<T extends { code: string }>(reasons: readonly T[]) {
    return reasons.filter((reason) => typeof reason?.code === "string" && reason.code.trim());
}
