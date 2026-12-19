// Generated from shared/text-length.ts by bin/sync-shared-modules; edit the shared module, never this copy.
// Text length, measured once (the Roadmaps tracker's "share the saved length calculation", tasks.md P85-T26 notes): the
// same function feeds a field's validator and the visible CharacterCounter, so trimming and Unicode counting rules are
// written once. The count is of grapheme clusters by default, what a person sees as one character: an emoji with a skin
// tone, a flag, or a Welsh w with a combining circumflex is one. A native maxlength counts UTF-16 code units, so "utf16"
// is offered to match it; "codepoint" counts Unicode scalar values, as many databases do.

let segmenter                            ;

/** The length of `value` in `unit`s, after trimming when asked. */
export function textLength(value        , options                    = {})         {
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
    value        ,
    max         ,
    options                    = {},
)             {
    if (max !== undefined && !(Number.isInteger(max) && max >= 0))
        throw new RangeError(`measureText: max must be a whole number of 0 or more, not ${max}`);
    const count = textLength(value, options);
    return max === undefined
        ? { count, over: false }
        : { count, max, remaining: max - count, over: count > max };
}
