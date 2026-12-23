// Keyboard focus stays on the text field. The highlight belongs to one
// specific option, even if a later search reuses its id or its DOM node.
export const allOptions = (list: HTMLElement): HTMLElement[] => [
    ...list.querySelectorAll<HTMLElement>('[role="option"]'),
];

export const optionValue = (option: HTMLElement): string =>
    option.dataset["value"] ?? (option.textContent ?? "").trim();

// The list itself may still be hidden as an arrow key opens it.
export function availableOption(list: HTMLElement, option: HTMLElement): boolean {
    for (let node: HTMLElement | null = option; node; node = node.parentElement) {
        if (node === list) return true;
        if (
            node.hidden ||
            node.hasAttribute("inert") ||
            node.hasAttribute("disabled") ||
            node.getAttribute("aria-disabled") === "true" ||
            node.getAttribute("aria-hidden") === "true" ||
            node.getAttribute("role") === "listbox"
        )
            return false;
    }
    return false;
}

type Highlight = {
    option: HTMLElement;
    value: string;
    observer?: MutationObserver;
};

const highlights = new WeakMap<HTMLElement, Highlight>();

export function syncActiveOption(input: HTMLElement, list: HTMLElement): void {
    const current = highlights.get(input);
    if (!current) return;
    const { option, value } = current;
    if (
        option.id !== input.getAttribute("aria-activedescendant") ||
        option.getAttribute("role") !== "option" ||
        !availableOption(list, option) ||
        optionValue(option) !== value
    )
        setActiveOption(input, list, null);
}

function mark(option: HTMLElement, active: boolean): void {
    if (option.getAttribute("aria-selected") !== String(active))
        option.setAttribute("aria-selected", String(active));
    if (option.hasAttribute("data-active") !== active)
        option.toggleAttribute("data-active", active);
}

// The renderer can remove aria-activedescendant before the listener is torn down.
export function clearActiveOption(input: HTMLElement, list: HTMLElement): void {
    if (highlights.has(input) || input.hasAttribute("aria-activedescendant"))
        setActiveOption(input, list, null);
}

/** Observe only while highlighted. A replaced or disabled option must not
 * remain referenced until the next key, or be activated by a racing Enter. */
export function setActiveOption(
    input: HTMLElement,
    list: HTMLElement,
    option: HTMLElement | null,
    options = allOptions(list),
): void {
    const previous = highlights.get(input);
    if (previous && !options.includes(previous.option)) {
        if (previous.option.getAttribute("role") === "option") mark(previous.option, false);
        else {
            previous.option.removeAttribute("data-active");
            previous.option.removeAttribute("aria-selected");
        }
    }
    if (option && !option.id) {
        const ids = new Set(options.map((el) => el.id));
        let index = options.indexOf(option);
        while (ids.has(`${list.id}-option-${index}`)) index++;
        option.id = `${list.id}-option-${index}`;
    }
    for (const el of options) mark(el, el === option);
    if (!option) {
        previous?.observer?.disconnect();
        highlights.delete(input);
        input.removeAttribute("aria-activedescendant");
        return;
    }
    const current = previous ?? { option, value: "" };
    current.option = option;
    current.value = optionValue(option);
    highlights.set(input, current);
    input.setAttribute("aria-activedescendant", option.id);
    const Observer = list.ownerDocument.defaultView?.MutationObserver;
    if (!previous && Observer) {
        current.observer = new Observer(() => syncActiveOption(input, list));
        current.observer.observe(list, {
            subtree: true,
            childList: true,
            characterData: true,
            attributeFilter: [
                "role",
                "id",
                "data-value",
                "hidden",
                "disabled",
                "inert",
                "aria-hidden",
                "aria-disabled",
            ],
        });
    }
    option.scrollIntoView?.({ block: "nearest" });
}
