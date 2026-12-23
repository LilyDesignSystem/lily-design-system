// Result order can change between keystrokes. Only the value identifies the
// choice, including an option whose value is the empty string.
export function suggestionIndex(
    suggestions: readonly { value: string }[],
    value: string | undefined,
): number {
    return value === undefined ? -1 : suggestions.findIndex((item) => item.value === value);
}

type Action = { kind: "move"; index: number } | { kind: "close" } | { kind: "choose" };

/** Decide what to do with the key. A move to -1 opens without highlighting.
 * When results are pending, Escape withdraws the request and remains available
 * to an enclosing dialog. Other unhandled keys keep native editing behavior. */
export function autosuggestKey(
    event: KeyboardEvent,
    count: number,
    wanted: boolean,
    active: number,
): Action | undefined {
    if (
        event.defaultPrevented ||
        event.isComposing ||
        event.keyCode === 229 ||
        event.ctrlKey ||
        event.metaKey
    )
        return;
    const open = wanted && count > 0;
    if (event.altKey) {
        if (event.key === "ArrowDown" && !open && count > 0) return { kind: "move", index: -1 };
        if (event.key === "ArrowUp" && open) return { kind: "close" };
        return;
    }
    if (event.key === "Escape" && wanted) return { kind: "close" };
    if (count === 0) return;
    switch (event.key) {
        case "ArrowDown":
            return { kind: "move", index: open ? (active + 1) % count : 0 };
        case "ArrowUp":
            return { kind: "move", index: open && active > 0 ? active - 1 : count - 1 };
        case "Home":
            if (open) return { kind: "move", index: 0 };
            break;
        case "End":
            if (open) return { kind: "move", index: count - 1 };
            break;
        case "Enter":
            if (open && active >= 0 && active < count) return { kind: "choose" };
            break;
    }
    return undefined;
}
