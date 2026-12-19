// TagInputDiv.razor.js — Enter and paste in the field of a TagInputDiv.
//
// C# cannot prevent a browser default per key, and Enter must add a tag rather than submit the form only when the
// field has text. Enter during an IME composition confirms the composition, so it adds nothing.

// Puts text where the selection was, as typing would: insertText keeps undo and maxlength, and fires input itself.
function insert(field, text, start, end) {
    field.setSelectionRange(start, end);
    if (field.ownerDocument.execCommand?.("insertText", false, text)) return;
    field.setRangeText(text, start, end, "end");
    field.dispatchEvent(new Event("input", { bubbles: true }));
}

/** `parse` is true when the consumer gave Parse: .NET then splits the text (tasks.md P85-T9). */
export function attach(field, dotnet, parse = false) {
    const onKeydown = (event) => {
        if (event.key !== "Enter" || event.isComposing) return;
        const text = field.value;
        const value = text.trim();
        if (!value) return;
        event.preventDefault();
        if (parse) {
            // .NET answers with the text to keep: the rejected tags, or "".
            void dotnet.invokeMethodAsync("OnTagsAdd", text).then((rest) => {
                if (field.value === text) field.value = rest;
            });
            return;
        }
        // .NET answers whether the tag was accepted: CanAdd returning false rejects it, and the field keeps the text
        // (tasks.md P96-T16). The field clears only if it still holds the text that was added.
        Promise.resolve(dotnet.invokeMethodAsync("OnTagAdd", value)).then((accepted) => {
            if (accepted !== false && field.value.trim() === value) field.value = "";
        });
    };
    // The paste must be stopped before .NET can say how many tags it holds, so a paste of one tag comes back as it was.
    const onPaste = (event) => {
        const text = event.clipboardData?.getData("text/plain");
        if (!text) return;
        event.preventDefault();
        const { selectionStart, selectionEnd } = field;
        void dotnet.invokeMethodAsync("OnTagsPaste", text).then((rest) => {
            if (rest) insert(field, rest, selectionStart, selectionEnd);
        });
    };
    field.addEventListener("keydown", onKeydown);
    if (parse) field.addEventListener("paste", onPaste);
    return {
        dispose() {
            field.removeEventListener("keydown", onKeydown);
            field.removeEventListener("paste", onPaste);
        },
    };
}
