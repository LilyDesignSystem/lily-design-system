/**
 * Read the live field (including edits and native resets that have not reached a model yet).
 * A valid empty query is distinct from an unavailable or invalid search.
 */
export function searchValue(
    field: HTMLInputElement | HTMLTextAreaElement | null,
    event: Pick<Event, "type" | "defaultPrevented" | "preventDefault"> & { nativeEvent?: Event },
): string | undefined {
    if (!field || event.defaultPrevented || field.matches(":disabled")) return;
    if (event.type === "keydown") {
        const key = (event.nativeEvent ?? event) as KeyboardEvent;
        // Some IMEs clear isComposing just before the confirming Enter.
        if (key.key !== "Enter" || key.isComposing || key.keyCode === 229) return;
        // Even an invalid query must not submit the surrounding form.
        event.preventDefault();
    }
    return field.reportValidity() ? field.value : undefined;
}
