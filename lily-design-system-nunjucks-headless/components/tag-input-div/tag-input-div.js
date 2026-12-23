// tag-input-div.js — the behaviour of the TagInputDiv macro.
//
// Enter with text fires `tag-input-div-add` and clears the field (the event is cancelable: a listener that calls
// preventDefault() rejects the tag and the field keeps the text, tasks.md P96-T16); with no text it stays a normal Enter, which submits
// a surrounding form; during an IME composition it confirms the composition. A remove button takes its tag out of the
// list, with the tag's hidden input, and fires `tag-input-div-remove`. The page adds the tag it is told about: only
// the page knows the words its remove button needs.

/** Wire one `.tag-input-div`. Returns a function that unwires it. */
export function initTagInputDiv(root) {
    const field = root.querySelector(".tag-input-div-field");
    if (!field) return null;
    // Returns false when a listener called preventDefault(): the add event is cancelable, so a listener can reject the tag.
    const notify = (name, value) =>
        root.dispatchEvent(
            new (root.ownerDocument.defaultView?.CustomEvent ?? CustomEvent)(name, {
                bubbles: true,
                cancelable: true,
                detail: { value },
            }),
        );
    const onKeydown = (event) => {
        if (
            event.key !== "Enter" ||
            event.isComposing ||
            event.keyCode === 229 ||
            event.defaultPrevented
        )
            return;
        if (field.readOnly || field.matches(":disabled")) return;
        const draft = field.value;
        const value = draft.trim();
        if (!value) return;
        event.preventDefault();
        // A listener that calls preventDefault() rejects the tag, and the field keeps the text (tasks.md P96-T16).
        if (notify("tag-input-div-add", value) && field.value === draft) field.value = "";
    };
    const onClick = (event) => {
        const button = event.target.closest?.(".tag-input-div-list-item-remove");
        if (
            event.defaultPrevented ||
            !button ||
            button.matches(":disabled") ||
            button.closest(".tag-input-div") !== root
        )
            return;
        const item = button.closest("li");
        if (!item) return;
        const value = item.querySelector(".tag-input-div-list-item-text")?.textContent ?? "";
        item.remove();
        const tree = root.getRootNode();
        const previous = tree.activeElement;
        notify("tag-input-div-remove", value);
        if (tree.activeElement === previous) field.focus();
    };
    field.addEventListener("keydown", onKeydown);
    root.addEventListener("click", onClick);
    return () => {
        field.removeEventListener("keydown", onKeydown);
        root.removeEventListener("click", onClick);
    };
}

/** Wire every `.tag-input-div` on the page, once. */
export function autoInit(doc = document) {
    return [...doc.querySelectorAll(".tag-input-div")].map(initTagInputDiv).filter(Boolean);
}
