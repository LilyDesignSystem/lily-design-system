// Adding tags from typed or pasted text, for tag-input-div in every catalog (tasks.md P85-T9, P96-T64): which tags some
// text holds, and what stays in the field when the consumer rejects one of them.

/** The tags in some text: each item the consumer's parse returns, trimmed, blanks dropped; without parse, the text. */
export function tagsIn(text: string, parse?: (text: string) => string[]): string[] {
    return (parse ? parse(text) : [text]).map((tag) => tag.trim()).filter(Boolean);
}

/**
 * A paste into `field` with parse: two tags or more are offered to `add` in place of the text, and any refused text goes
 * where the paste would have, with the caret after it. True when it did so, and the field's value may have changed; a
 * paste of one tag, or with no parse, stays the browser's.
 */
export function pasteTags(
    event: ClipboardEvent,
    field: HTMLInputElement,
    parse: ((text: string) => string[]) | undefined,
    add: ((tag: string) => void | boolean) | undefined,
): boolean {
    if (!parse) return false;
    const text = event.clipboardData?.getData("text/plain") ?? "";
    const tags = tagsIn(text, parse);
    if (tags.length < 2) return false;
    event.preventDefault();
    // a text input always has a selection (null is only for types without one)
    const start = field.selectionStart!;
    const end = field.selectionEnd!;
    const rest = offerTags(text, tags, add);
    if (rest) field.setRangeText(rest, start, end, "end");
    return true;
}

/**
 * Offers each tag to `add`, which returns false to reject it, and returns the text to keep: "" when all were accepted, the
 * text itself when all were rejected, otherwise the rejected tags as they stood in it, each followed by the separator that
 * followed it there, so a retry never adds an accepted tag twice. A tag parse changed, so not found in the text, falls
 * back to the rejected tags joined by a space.
 */
export function offerTags(
    text: string,
    tags: string[],
    add: ((tag: string) => void | boolean) | undefined,
): string {
    const refused = tags.map((tag) => add?.(tag) === false);
    if (!refused.includes(true)) return "";
    if (!refused.includes(false)) return text;
    const spans: [number, number][] = [];
    let at = 0;
    for (const tag of tags) {
        const start = text.indexOf(tag, at);
        if (start < 0) return tags.filter((_, i) => refused[i]).join(" ");
        spans.push([start, start + tag.length]);
        at = start + tag.length;
    }
    const kept = spans.filter((_, i) => refused[i]);
    return kept
        .map(([start, end], n) =>
            // a rejected tag before the last keeps the separator up to the tag after it in the text
            text.slice(start, n < kept.length - 1 ? spans[spans.indexOf(kept[n]) + 1][0] : end),
        )
        .join("");
}
