// Generated from shared/select-text.ts by bin/sync-shared-modules; edit the shared module, never this copy.
// Selects an element's text, so a copy the browser refused can be made by hand (tasks.md P85-T9): the fallback of
// clipboard-copy-button in every catalog. bin/sync-shared-modules copies this into the catalogs. Edit it here.

/** A field is focused and its value selected; for any other element, its contents are selected. */
export function selectText(element             )       {
    if ("select" in element) {
        element.focus();
        (element                    ).select();
        return;
    }
    // A fallback can live in a different document, for example inside a preview frame.
    const doc = element.ownerDocument;
    const range = doc.createRange();
    range.selectNodeContents(element);
    const selection = doc.getSelection();
    selection?.removeAllRanges();
    selection?.addRange(range);
}
