// Generated from shared/search-action.ts by bin/sync-shared-modules; edit the shared module, never this copy.
/**
 * Read the live field (including edits and native resets that have not reached a model yet).
 * A valid empty query is distinct from an unavailable or invalid search.
 */
export function searchValue(
    field                                               ,
    event                                                                                       ,
)                     {
    if (!field || event.defaultPrevented || field.matches(":disabled")) return;
    if (event.type === "keydown") {
        const key = (event.nativeEvent ?? event)                 ;
        // Some IMEs clear isComposing just before the confirming Enter.
        if (key.key !== "Enter" || key.isComposing || key.keyCode === 229) return;
        // Even an invalid query must not submit the surrounding form.
        event.preventDefault();
    }
    return field.reportValidity() ? field.value : undefined;
}
