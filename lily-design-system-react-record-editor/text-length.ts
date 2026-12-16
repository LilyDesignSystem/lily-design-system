// Text length, measured once (the Roadmaps tracker's "share the saved length calculation", tasks.md P85-T26 notes): the
// same function feeds a field's validator and the visible CharacterCounter, so trimming and Unicode counting rules are
// written once. The count is of grapheme clusters by default, what a person sees as one character: an emoji with a skin
// tone, a flag, or a Welsh w with a combining circumflex is one. A native maxlength counts UTF-16 code units, so "utf16"
// is offered to match it; "codepoint" counts Unicode scalar values, as many databases do.

export type TextLengthUnit = "grapheme" | "codepoint" | "utf16";

export interface TextLengthOptions {
    /** Count the value with leading and trailing white space removed, as most saves store it. Default false. */
    trim?: boolean;
    /** What one character is. Default "grapheme". */
    unit?: TextLengthUnit;
}

export interface TextLength {
    /** The measured length. */
    count: number;
    /** The limit, when one was given. */
    max?: number;
    /** max minus count, negative when over; undefined without a limit. */
    remaining?: number;
    /** Whether the count is over the limit. */
    over: boolean;
}

let segmenter: Intl.Segmenter | undefined;

/** The length of `value` in `unit`s, after trimming when asked. */
export function textLength(value: string, options: TextLengthOptions = {}): number {
    const text = options.trim ? value.trim() : value;
    const unit = options.unit ?? "grapheme";
    if (unit === "utf16") return text.length;
    if (unit === "codepoint") return [...text].length;
    if (unit !== "grapheme") throw new RangeError(`textLength: unknown unit ${String(unit)}`);
    segmenter ??= new Intl.Segmenter(undefined, { granularity: "grapheme" });
    let count = 0;
    for (const _ of segmenter.segment(text)) count += 1;
    return count;
}

/**
 * Measure `value` against an optional limit: the count, the limit, what remains and whether it is over. Pass the result's
 * count and max to CharacterCounter, and use `over` in the field's validator. A limit that is not a whole number of 0 or
 * more is an error, not a default.
 */
export function measureText(
    value: string,
    max?: number,
    options: TextLengthOptions = {},
): TextLength {
    if (max !== undefined && !(Number.isInteger(max) && max >= 0))
        throw new RangeError(`measureText: max must be a whole number of 0 or more, not ${max}`);
    const count = textLength(value, options);
    return max === undefined
        ? { count, over: false }
        : { count, max, remaining: max - count, over: count > max };
}
