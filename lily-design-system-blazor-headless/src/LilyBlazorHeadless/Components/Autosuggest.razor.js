// Autosuggest.razor.js -- default actions for Autosuggest.razor's keys.
// The keys' logic (open, highlight, choose, close) is C#. A C# handler cannot
// cancel only some keys, so this module (browser APIs only) cancels the default
// action of the list keys: ArrowDown / ArrowUp always (they would move the
// caret), Home / End / Escape while the list is open and Enter only for
// a highlighted choice. A native reset reaches the binding before a key
// bubbles to Blazor's delegated handler.

import { afterFieldReset } from "../form-reset.js";

const ALWAYS = ["ArrowDown", "ArrowUp"];
const WHILE_OPEN = ["Home", "End", "Enter", "Escape"];

export function attach(input, dotnet, initial, list) {
    if (initial !== undefined) input.defaultValue = initial;
    const reset = afterFieldReset(
        input,
        () => dotnet.invokeMethodAsync("OnFormReset", input.value),
        input,
    );
    const onClick = (event) => {
        if (event.target.closest('[role="option"]')) reset.takeReset();
    };
    list?.addEventListener("click", onClick);
    function onkeydown(event) {
        const restored = reset.flush();
        if (event.isComposing) return;
        // Blazor delegates keydown to the document. KeyboardEventArgs has no
        // keyCode, so keep legacy IME list keys out of that handler here.
        if (event.keyCode === 229) {
            if (ALWAYS.includes(event.key) || WHILE_OPEN.includes(event.key))
                event.stopPropagation();
            return;
        }
        // Modified keys are the browser's (tasks.md P69-T2).
        if (event.ctrlKey || event.metaKey || event.altKey) return;
        const open = !restored && input.getAttribute("aria-expanded") === "true";
        if (event.key === "Enter" && !input.hasAttribute("aria-activedescendant")) return;
        if (ALWAYS.includes(event.key) || (open && WHILE_OPEN.includes(event.key)))
            event.preventDefault();
    }
    input.addEventListener("keydown", onkeydown);
    return {
        dispose() {
            reset();
            list?.removeEventListener("click", onClick);
            input.removeEventListener("keydown", onkeydown);
        },
    };
}
