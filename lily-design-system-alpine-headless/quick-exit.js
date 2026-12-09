// Generated from shared/quick-exit.ts by bin/sync-shared-modules; edit the shared module, never this copy.
// Quick exit: the logic behind `quick-exit-link`, shared by every catalog
// (bin/sync-shared-modules copies it in).
//
// A person who may be at risk (domestic abuse, a sensitive health topic) leaves
// the page at once. The exit replaces the current history entry, so Back does
// not return to it, and the Shift key pressed on its own three times in a row
// does the same as activating the link. Shift is a modifier, so the shortcut
// cannot be set off by typing text (WCAG 2.1.4 applies to character keys).
// Pattern: GOV.UK "Exit this page"; Australian and New Zealand "Quick exit".

/** The parts of a keyboard event the counter reads. */

/**
 * Counts Shift presses made on their own. Any other key, a held key's repeat
 * or a gap longer than `withinMs` since the last press starts the count again.
 * `press` returns true on the press that completes the shortcut, then resets.
 */
export function shiftPressCounter(presses = 3, withinMs = 5000) {
    let count = 0;
    let last = 0;
    return {
        press(event             , now        )          {
            if (event.key !== "Shift") {
                count = 0;
                return false;
            }
            if (event.repeat) return false;
            count = count > 0 && now - last <= withinMs ? count + 1 : 1;
            last = now;
            if (count < presses) return false;
            count = 0;
            return true;
        },
        get count()         {
            return count;
        },
    };
}

/** How the exit navigates: replaces the current history entry. An object, so a test can spy on it. */
export const exitNavigation = {
    replace(href        )       {
        window.location.replace(href);
    },
};

/** Leave for `href`, replacing the current history entry. */
export function quickExit(href        , onExit             )       {
    onExit?.();
    exitNavigation.replace(href);
}

/**
 * Listen on `target` (the document) for the Shift shortcut and call `exit`
 * when it completes. Returns a handle whose `destroy` removes the listener.
 */
export function watchShiftShortcut(
    target                                                               ,
    exit            ,
    now               = () => Date.now(),
)                      {
    const counter = shiftPressCounter();
    const onKeydown = (event       ) => {
        if (counter.press(event                 , now())) exit();
    };
    target.addEventListener("keydown", onKeydown);
    return { destroy: () => target.removeEventListener("keydown", onKeydown) };
}

/**
 * Blazor: Shift three times calls the .NET method `RunExit` (the component's OnExit), then leaves for the link's
 * href, whatever the call's outcome. `dispose()` removes the listener.
 */
export function attach(
    link         ,
    dotnet                                                          ,
)                      {
    const watched = watchShiftShortcut(link.ownerDocument, () => {
        const href = link.getAttribute("href") ?? "";
        const before = dotnet
            ? dotnet.invokeMethodAsync("RunExit").catch(() => undefined)
            : Promise.resolve();
        void before.then(() => exitNavigation.replace(href));
    });
    return { dispose: watched.destroy };
}
