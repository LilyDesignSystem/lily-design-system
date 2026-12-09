// quick-exit-link/quick-exit-link.js — the behaviour of the quickExitLink macro. Load it once:
//
//   import { autoInit } from "@lilydesignsystem/nunjucks-headless/components/quick-exit-link/quick-exit-link.js";
//   autoInit();
//
// quick-exit.js is generated from shared/quick-exit.ts, which says what it does.

import { quickExit, watchShiftShortcut } from "./quick-exit.js";

/** Wire one link: activating it dispatches `exit`, then leaves for its href, replacing the history entry. */
export function attach(link, { shortcut = !link.hasAttribute("data-no-shortcut") } = {}) {
    const leave = () =>
        quickExit(link.getAttribute("href") || "", () =>
            link.dispatchEvent(new CustomEvent("exit", { bubbles: true })),
        );
    const onClick = (event) => {
        event.preventDefault();
        leave();
    };
    link.addEventListener("click", onClick);
    const watched = shortcut ? watchShiftShortcut(link.ownerDocument, leave) : undefined;
    return {
        destroy() {
            link.removeEventListener("click", onClick);
            watched?.destroy();
        },
    };
}

/** Wire every `[data-lily-quick-exit]` under `root`. Only the first listens for Shift three times. */
export function autoInit(root = document) {
    let shortcutTaken = false;
    return Array.from(root.querySelectorAll("[data-lily-quick-exit]"), (link) => {
        const shortcut = !shortcutTaken && !link.hasAttribute("data-no-shortcut");
        if (shortcut) shortcutTaken = true;
        return attach(link, { shortcut });
    });
}

export { exitNavigation, quickExit } from "./quick-exit.js";
