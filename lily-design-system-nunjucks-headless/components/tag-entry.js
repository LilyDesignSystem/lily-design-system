// Generated from shared/tag-entry.ts by bin/sync-shared-modules; edit the shared module, never this copy.
// Adding tags from typed or pasted text, for tag-input-div in every catalog (tasks.md P85-T9, P96-T64): which tags some
// text holds, and what stays in the field when the consumer rejects one of them.

function editable(field                  )          {
    // A disabled fieldset can disable the input while its own disabled property is false.
    return !field.readOnly && !field.matches(":disabled");
}

/** Enter can still confirm composition when an IME has already cleared isComposing. */
export function isTagEnter(event               , field                  )          {
    return (
        event.key === "Enter" &&
        !event.defaultPrevented &&
        !event.isComposing &&
        event.keyCode !== 229 &&
        editable(field)
    );
}

/** The tags in some text: each item the consumer's parse returns, trimmed, blanks dropped; without parse, the text. */
export function tagsIn(text        , parse                             )           {
    return (parse ? parse(text) : [text]).map((tag) => tag.trim()).filter(Boolean);
}

/**
 * A paste into `field` with parse: two tags or more are offered to `add` in place of the text, and any refused text goes
 * where the paste would have, with the caret after it. True when the caller should sync the field back to its model; a
 * paste of one tag, or with no parse, stays the browser's.
 */
export function pasteTags(
    event                ,
    field                  ,
    parse                                          ,
    add                                               ,
)          {
    if (!parse || event.defaultPrevented || !editable(field)) return false;
    const draft = field.value;
    const text = event.clipboardData?.getData("text/plain") ?? "";
    const tags = tagsIn(text, parse);
    if (tags.length < 2) return false;
    event.preventDefault();
    // a text input always has a selection (null is only for types without one)
    const start = field.selectionStart ;
    const end = field.selectionEnd ;
    const rest = offerTags(text, tags, add);
    // An add listener may start a different draft or reset the form.
    if (field.value !== draft || !editable(field)) return false;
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
    text        ,
    tags          ,
    add                                               ,
)         {
    const refused = tags.map((tag) => add?.(tag) === false);
    if (!refused.includes(true)) return "";
    if (!refused.includes(false)) return text;
    const spans                     = [];
    let at = 0;
    for (const tag of tags) {
        const start = text.indexOf(tag, at);
        if (start < 0) return tags.filter((_, i) => refused[i]).join(" ");
        spans.push([start, start + tag.length]);
        at = start + tag.length;
    }
    // Keep the original indexes so each separator is a direct lookup, even
    // when a large paste contains many repeated or rejected tags.
    const last = refused.lastIndexOf(true);
    const kept           = [];
    for (let i = 0; i <= last; i++) {
        if (!refused[i]) continue;
        const [start, end] = spans[i];
        kept.push(text.slice(start, i === last ? end : spans[i + 1][0]));
    }
    return kept.join("");
}
