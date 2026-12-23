// The command palette behaviour every catalog shares: a search input over an always-visible listbox of
// consumer-supplied role="option" elements. Focus stays in the input, and the highlighted option is
// aria-activedescendant. Filtering the options, and what an option does, are the consumer's.
//
// ArrowDown and ArrowUp move and wrap. With an option highlighted, Home and End jump, Enter clicks it, and Escape drops
// the highlight; with none they stay the input's, so an enclosing dialog still gets Escape. Typing drops the highlight.
// A key during IME composition is the IME's. An option that is hidden or aria-disabled="true" is skipped.
//
// bin/sync-shared-modules strips the types for Nunjucks and Blazor and inlines the result in the HTML snippet. Edit it
// here. The `command` contract holds every port to it.

import {
    allOptions,
    clearActiveOption,
    availableOption,
    setActiveOption,
    syncActiveOption,
} from "./option-highlight";

export function syncCommand(input: HTMLInputElement, list: HTMLElement): void {
    syncActiveOption(input, list);
}

/** Wire the keys and typing. Returns the cleanup. */
export function attachCommand(input: HTMLInputElement, list: HTMLElement): () => void {
    function onKeydown(event: KeyboardEvent): void {
        if (
            event.defaultPrevented ||
            event.isComposing ||
            event.keyCode === 229 ||
            event.altKey ||
            event.ctrlKey ||
            event.metaKey
        )
            return;
        if (!["ArrowDown", "ArrowUp", "Home", "End", "Enter", "Escape"].includes(event.key)) return;
        syncActiveOption(input, list);
        const id = input.getAttribute("aria-activedescendant");
        if (!id && event.key !== "ArrowDown" && event.key !== "ArrowUp") return;
        const all = allOptions(list);
        const options = all.filter((el) => availableOption(list, el));
        const index = id ? options.findIndex((o) => o.id === id) : -1;
        const move = (option: HTMLElement): void => {
            event.preventDefault();
            setActiveOption(input, list, option, all);
        };
        if (options.length === 0) return;
        if (event.key === "ArrowDown") move(options[(index + 1) % options.length]);
        else if (event.key === "ArrowUp") move(options[index > 0 ? index - 1 : options.length - 1]);
        else if (index < 0) return;
        else if (event.key === "Home") move(options[0]);
        else if (event.key === "End") move(options[options.length - 1]);
        else if (event.key === "Enter") {
            event.preventDefault();
            options[index].click();
        } else {
            // Escape is the only remaining handled key.
            event.preventDefault();
            setActiveOption(input, list, null, all);
        }
    }
    function onInput(): void {
        clearActiveOption(input, list);
    }
    // Pressing an option must not take focus from the input.
    function onMousedown(event: Event): void {
        event.preventDefault();
    }

    input.addEventListener("keydown", onKeydown);
    input.addEventListener("input", onInput);
    input.addEventListener("blur", onInput);
    list.addEventListener("mousedown", onMousedown);
    return () => {
        onInput();
        input.removeEventListener("keydown", onKeydown);
        input.removeEventListener("input", onInput);
        input.removeEventListener("blur", onInput);
        list.removeEventListener("mousedown", onMousedown);
    };
}

/** Blazor attaches through this name, and disposes the handle. */
export function attach(input: HTMLInputElement, list: HTMLElement): { dispose: () => void } {
    return { dispose: attachCommand(input, list) };
}
