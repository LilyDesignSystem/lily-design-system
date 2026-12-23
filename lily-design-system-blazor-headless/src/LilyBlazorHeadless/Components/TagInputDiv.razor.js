// TagInputDiv.razor.js — Enter and paste in the field of a TagInputDiv.
//
// C# cannot prevent a browser default per key, and Enter must add a tag rather than submit the form only when the
// field has text. Enter during an IME composition confirms the composition, so it adds nothing.

// Puts text where the selection was, as typing would: insertText keeps undo and maxlength, and fires input itself.
function insert(field, text, start, end) {
    field.setSelectionRange(start, end);
    // insertText targets the focused control, which may have changed while .NET answered.
    if (field.matches(":focus") && field.ownerDocument.execCommand?.("insertText", false, text))
        return;
    field.setRangeText(text, start, end, "end");
    field.dispatchEvent(new field.ownerDocument.defaultView.Event("input", { bubbles: true }));
}

/** `parse` is true when the consumer gave Parse: .NET then splits the text (tasks.md P85-T9). */
export function attach(field, dotnet, parse = false) {
    let revision = 0;
    const invalidate = () => {
        revision++;
    };
    const editable = () => !field.readOnly && !field.matches(":disabled");
    const onKeydown = (event) => {
        if (
            event.key !== "Enter" ||
            event.isComposing ||
            event.keyCode === 229 ||
            event.defaultPrevented ||
            !editable()
        )
            return;
        const text = field.value;
        const value = text.trim();
        if (!value) return;
        event.preventDefault();
        const action = ++revision;
        const result = parse
            ? dotnet.invokeMethodAsync("OnTagsAdd", text)
            : dotnet.invokeMethodAsync("OnTagAdd", value);
        void Promise.resolve(result).then((answer) => {
            if (action !== revision || text !== field.value || !editable()) return;
            if (parse) field.value = answer;
            else if (answer !== false) field.value = "";
        });
    };
    // The paste must be stopped before .NET can say how many tags it holds, so a paste of one tag comes back as it was.
    const onPaste = (event) => {
        if (event.defaultPrevented || !editable()) return;
        const text = event.clipboardData?.getData("text/plain");
        if (!text) return;
        event.preventDefault();
        const { selectionStart, selectionEnd, value } = field;
        const action = ++revision;
        void dotnet.invokeMethodAsync("OnTagsPaste", text).then((rest) => {
            if (rest && action === revision && value === field.value && editable()) {
                insert(field, rest, selectionStart, selectionEnd);
            }
        });
    };
    field.addEventListener("input", invalidate);
    field.addEventListener("keydown", onKeydown);
    if (parse) field.addEventListener("paste", onPaste);
    return {
        set(nextParse) {
            if (nextParse === parse) return;
            invalidate();
            parse = nextParse;
            if (parse) field.addEventListener("paste", onPaste);
            else field.removeEventListener("paste", onPaste);
        },
        dispose() {
            invalidate();
            field.removeEventListener("input", invalidate);
            field.removeEventListener("keydown", onKeydown);
            field.removeEventListener("paste", onPaste);
        },
    };
}
