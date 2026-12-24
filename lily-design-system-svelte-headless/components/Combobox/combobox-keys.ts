// The combobox behaviour every catalog shares: the WAI-ARIA APG combobox with list autocomplete, on an input and a
// listbox of consumer-supplied role="option" elements. The options arrive as markup, not data, so this works on the
// DOM: focus stays in the input, the highlighted option is aria-activedescendant, and filtering stays the consumer's.
//
// Keys: ArrowDown and ArrowUp open on the first and last option, then move and wrap; Home and End jump while open;
// Enter chooses the highlighted option; Escape closes, and is left alone while closed so an enclosing dialog gets it;
// Alt+ArrowDown opens without moving the highlight; Alt+ArrowUp closes. A key during IME composition belongs to the IME.
// Typing opens the list and drops the highlight. Blur closes it. Clicking an option chooses it, and pressing one keeps
// focus in the input. An option that is hidden or aria-disabled="true" is skipped.
//
// The no-build adapters inline this same implementation.
import {
    allOptions,
    clearActiveOption,
    availableOption,
    optionValue,
    setActiveOption,
    syncActiveOption,
} from "./option-highlight";
export { availableOption, setActiveOption };

export interface ComboboxHost {
    /** Restore a completed form reset before interpreting the next key. */
    flushReset?: () => boolean;
    /** Whether the list is open: the framework's state. */
    open: () => boolean;
    /** Ask for the list to open or close. */
    setOpen: (open: boolean) => void;
    /** An option was chosen, with its `data-value`, else its text. The host writes it into the input. */
    choose: (value: string) => void;
}

/** Wire the keys, typing, blur and pointer. Returns the cleanup. */
export function attachCombobox(
    input: HTMLInputElement,
    list: HTMLElement,
    host: ComboboxHost,
): () => void {
    const close = (): void => {
        setActiveOption(input, list, null);
        host.setOpen(false);
    };
    const choose = (option: HTMLElement): void => {
        const value = optionValue(option);
        host.choose(value);
        close();
    };

    function onKeydown(event: KeyboardEvent): void {
        if (
            event.defaultPrevented ||
            event.isComposing ||
            event.keyCode === 229 ||
            event.ctrlKey ||
            event.metaKey
        )
            return;
        // Alt means something only with ArrowDown and ArrowUp (APG; tasks.md P69-T2).
        if (event.altKey && event.key !== "ArrowDown" && event.key !== "ArrowUp") return;
        if (!["ArrowDown", "ArrowUp", "Home", "End", "Enter", "Escape"].includes(event.key)) return;
        // Never activate a highlight from before reset. State updates can
        // be batched, so treat the list as closed even before it rerenders.
        const reset = host.flushReset?.();
        if (reset) clearActiveOption(input, list);
        const open = !reset && host.open();
        if (!open && event.key !== "ArrowDown" && event.key !== "ArrowUp") return;
        syncActiveOption(input, list);
        const all = allOptions(list);
        const options = all.filter((el) => availableOption(list, el));
        const id = input.getAttribute("aria-activedescendant");
        const index = id ? options.findIndex((el) => el.id === id) : -1;
        const move = (option: HTMLElement): void => {
            event.preventDefault();
            if (!open) host.setOpen(true);
            setActiveOption(input, list, option, all);
        };

        switch (event.key) {
            case "ArrowDown":
                if (event.altKey) {
                    if (open || options.length === 0) return;
                    event.preventDefault();
                    host.setOpen(true);
                } else if (options.length > 0) {
                    move(options[open ? (index + 1) % options.length : 0]);
                }
                break;
            case "ArrowUp":
                if (event.altKey) {
                    if (!open) return;
                    event.preventDefault();
                    close();
                } else if (options.length > 0) {
                    move(options[open && index > 0 ? index - 1 : options.length - 1]);
                }
                break;
            case "Home":
                if (options.length > 0) move(options[0]);
                break;
            case "End":
                if (options.length > 0) move(options[options.length - 1]);
                break;
            case "Enter":
                if (index >= 0) {
                    event.preventDefault();
                    choose(options[index]);
                }
                break;
            case "Escape":
                event.preventDefault();
                close();
                break;
        }
    }

    function onInput(): void {
        clearActiveOption(input, list);
        if (!host.open()) host.setOpen(true);
    }
    function onBlur(): void {
        if (host.open()) close();
    }
    // Pressing an option must not blur the input, or the list closes before the click lands.
    function onMousedown(event: Event): void {
        event.preventDefault();
    }
    function onClick(event: Event): void {
        const option = (event.target as Element).closest<HTMLElement>('[role="option"]');
        if (!event.defaultPrevented && option && availableOption(list, option)) choose(option);
    }

    input.addEventListener("keydown", onKeydown);
    input.addEventListener("input", onInput);
    input.addEventListener("blur", onBlur);
    list.addEventListener("mousedown", onMousedown);
    list.addEventListener("click", onClick);
    return () => {
        clearActiveOption(input, list);
        input.removeEventListener("keydown", onKeydown);
        input.removeEventListener("input", onInput);
        input.removeEventListener("blur", onBlur);
        list.removeEventListener("mousedown", onMousedown);
        list.removeEventListener("click", onClick);
    };
}
