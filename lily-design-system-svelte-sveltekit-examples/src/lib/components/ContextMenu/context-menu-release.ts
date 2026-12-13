// A right-click's own release does not close the context menu it opened (tasks.md P75-T1).
//
// macOS fires contextmenu on the right button's press, not its release. A popover="auto" menu shown then is closed
// again by the same click's pointerup, the Popover API's light dismiss, so it flashes and vanishes (seen in Firefox and
// WebKit). Call this when the menu opens and the returned function when it closes: while the menu is open, a pointerup
// with no pointerdown before it is the opening press's release, and the close it causes is undone before the
// component's own toggle handler hears of it. Any other press or key ends the watch, and a closed menu keeps no
// listeners.

export function keepOpenThroughOpeningRelease(menu: HTMLElement): () => void {
    let pressed = false;
    let release = false;
    const down = (): void => {
        pressed = true;
        release = false;
    };
    const up = (): void => {
        if (!pressed) release = true;
        pressed = true;
    };
    // A capture listener on the menu runs before the component's own toggle listener on it.
    const toggle = (event: Event): void => {
        if (!release || (event as ToggleEvent).newState !== "closed") return;
        release = false;
        event.stopImmediatePropagation();
        menu.showPopover?.();
        menu.querySelector<HTMLElement>("[role='menuitem']")?.focus();
    };
    document.addEventListener("pointerdown", down, true);
    document.addEventListener("keydown", down, true);
    document.addEventListener("pointerup", up, true);
    menu.addEventListener("toggle", toggle, true);
    return () => {
        document.removeEventListener("pointerdown", down, true);
        document.removeEventListener("keydown", down, true);
        document.removeEventListener("pointerup", up, true);
        menu.removeEventListener("toggle", toggle, true);
    };
}
