// Generated from shared/context-menu-release.ts by bin/sync-shared-modules; edit the shared module, never this copy.
// A right-click's own release does not close the context menu it opened (tasks.md P75-T1).
//
// macOS fires contextmenu on the right button's press, not its release. A popover="auto" menu shown then is closed
// again by the same click's pointerup, the Popover API's light dismiss, so it flashes and vanishes (seen in Firefox and
// WebKit). Call this when the menu opens and the returned function when it closes: while the menu is open, a pointerup
// with no pointerdown before it is the opening press's release, and the close it causes is undone before the
// component's own toggle handler hears of it. Any other press or key ends the watch, and a closed menu keeps no
// listeners.
//
// Call it before moving focus into the menu. A light dismiss gives focus back to nothing, and a popover shown again
// gives it back to whatever has focus then: so what had focus before the menu is focused first, and Escape, a chosen
// item and Tab find their way back to it.

// What had focus before each menu, kept so that watching again while focus is already inside does not lose it.
const openers = new WeakMap                          ();

export function keepOpenThroughOpeningRelease(menu             )             {
    const root = menu.getRootNode()                         ;
    const focused = ()                     => root.activeElement                      ;
    const before = focused();
    if (!before || before === menu.ownerDocument.body) openers.delete(menu);
    else if (!menu.contains(before)) openers.set(menu, before);
    const opener = openers.get(menu);
    let pressed = false;
    let release = false;
    const down = ()       => {
        pressed = true;
        release = false;
    };
    const up = ()       => {
        if (!pressed) release = true;
        pressed = true;
    };
    // A capture listener on the menu runs before the component's own toggle listener on it.
    const toggle = (event       )       => {
        if (!release || (event               ).newState !== "closed") return;
        release = false;
        event.stopImmediatePropagation();
        const inside = focused();
        opener?.focus();
        menu.showPopover?.();
        // Where the component had put it, else the first item that can be used, else the menu itself.
        const usable = '[role^="menuitem"]:not(:disabled,[aria-disabled="true"],[hidden])';
        (inside && menu.contains(inside)
            ? inside
            : (menu.querySelector             (usable) ?? menu)
        ).focus();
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
