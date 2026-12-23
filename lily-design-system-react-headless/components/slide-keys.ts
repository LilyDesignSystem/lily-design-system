// A keyboard step belongs to a fresh press. Holding Enter or an arrow
// must not repeat an action that may be irreversible.
export type SlideKey = Pick<
    KeyboardEvent,
    "key" | "altKey" | "ctrlKey" | "metaKey" | "repeat" | "defaultPrevented" | "preventDefault"
> &
    Partial<Pick<KeyboardEvent, "isComposing" | "keyCode">>;

export function slideRtl(button: HTMLButtonElement): boolean {
    const direction = button.ownerDocument.defaultView?.getComputedStyle(button).direction;
    return (direction || button.closest("[dir]")?.getAttribute("dir")?.toLowerCase()) === "rtl";
}

export function slideBlocked(button: HTMLButtonElement): boolean {
    return (
        !button.isConnected ||
        button.matches(":disabled") ||
        !!button.closest('[aria-disabled="true"],[inert]')
    );
}

/** Return the next percentage, 100 for confirmation, or undefined for no change.
 * The adapter owns the confirmation event and whether to display the completed value. */
export function slidePosition(
    event: SlideKey,
    button: HTMLButtonElement,
    position: number,
    step: number,
    dragging = false,
): number | undefined {
    if (
        event.defaultPrevented ||
        event.isComposing ||
        event.keyCode === 229 ||
        event.altKey ||
        event.ctrlKey ||
        event.metaKey ||
        slideBlocked(button)
    )
        return;
    if (event.key === "Escape" && (dragging || position)) {
        event.preventDefault();
        return 0;
    }
    if (dragging) return;
    const increment = Number.isFinite(step) && step > 0 ? step : 10;
    let next: number;
    switch (event.key) {
        case "ArrowRight":
        case "ArrowLeft":
            next =
                position +
                ((event.key === "ArrowLeft") === slideRtl(button) ? increment : -increment);
            break;
        case "ArrowUp":
            next = position + increment;
            break;
        case "ArrowDown":
            next = position - increment;
            break;
        case "Home":
            next = 0;
            break;
        case "End":
        case "Enter":
        case " ":
            next = 100;
            break;
        default:
            return;
    }
    event.preventDefault();
    return event.repeat ? undefined : Math.min(100, Math.max(0, next));
}
