// TagInputDiv.razor.js — Enter in the field of a TagInputDiv.
//
// C# cannot prevent a browser default per key, and Enter must add a tag rather than submit the form only when the
// field has text. Enter during an IME composition confirms the composition, so it adds nothing.

export function attach(field, dotnet) {
    const onKeydown = (event) => {
        if (event.key !== "Enter" || event.isComposing) return;
        const value = field.value.trim();
        if (!value) return;
        event.preventDefault();
        // .NET answers whether the tag was accepted: CanAdd returning false rejects it, and the field keeps the text
        // (tasks.md P96-T16). The field clears only if it still holds the text that was added.
        Promise.resolve(dotnet.invokeMethodAsync("OnTagAdd", value)).then((accepted) => {
            if (accepted !== false && field.value.trim() === value) field.value = "";
        });
    };
    field.addEventListener("keydown", onKeydown);
    return {
        dispose() {
            field.removeEventListener("keydown", onKeydown);
        },
    };
}
