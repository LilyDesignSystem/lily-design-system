// Generated from shared/search-escape.ts by bin/sync-shared-modules; edit the shared module, never this copy.
// Escape in a search field (tasks.md P96-T53, P96-T60). Shared by every web catalog except Svelte
// (SearchInput.svelte) and React (SearchInput.tsx), which write the same rule in the component.

/**
 * A `keydown` listener for the field itself. Escape clears text that is there, in every browser, fires `input`, and
 * stops there so a dialog or popup around the field stays open. It passes through on an empty, disabled or read-only
 * field, while an input method is composing, and when the default is already prevented.
 *
 * Not every engine does this itself: in a modal dialog, Playwright's WebKit 27.2 kept the text and closed the dialog on
 * the first Escape, while its Chromium and Firefox cleared the text and stayed open (measured 2026-12-27).
 */
export function clearOnEscape(event               )       {
    const input = event.currentTarget                    ;
    if (
        event.key !== "Escape" ||
        event.defaultPrevented ||
        event.isComposing ||
        event.keyCode === 229 ||
        event.repeat
    ) {
        return;
    }
    if (input.value === "" || input.matches(":disabled") || input.readOnly) return;
    event.preventDefault();
    event.stopPropagation();
    input.value = "";
    input.dispatchEvent(new Event("input", { bubbles: true, composed: true }));
}
