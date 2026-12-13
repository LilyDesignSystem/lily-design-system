// menu/menu.js — the keys for the menu, dropdown-menu and context-menu macros, which are markup only. Load it once and call `autoInit()`:
//
//   import { autoInit } from "@lilydesignsystem/nunjucks-headless/components/menu/menu.js";
//   autoInit();
//
// APG menu: menu-keys.js, generated from shared/menu-keys.ts, which says what a submenu's markup needs.

import { attachMenu } from "./menu-keys.js";

/**
 * A popover menu (dropdown-menu, context-menu) closes when an item is chosen, by a click or by Enter or Space, which
 * click it (tasks.md P75-T2a, the APG menu button). Focus goes back to the trigger that names the menu, when focus was
 * in the menu: WebKit does not hand it back when script hides a popover. A submenu's parent item does not close it.
 */
function closeOnChoose(root) {
    if (!root.hasAttribute("popover")) return () => {};
    const onClick = (event) => {
        if (typeof root.hidePopover !== "function") return;
        const item = event.target.closest(
            '[role="menuitem"],[role="menuitemcheckbox"],[role="menuitemradio"]',
        );
        if (
            !item ||
            item.getAttribute("aria-disabled") === "true" ||
            item.hasAttribute("aria-controls")
        )
            return;
        const hadFocus = root.contains(document.activeElement);
        try {
            root.hidePopover();
        } catch {
            // Already closed.
        }
        const id = root.id;
        const trigger = id
            ? root.ownerDocument.querySelector(
                  `[commandfor="${CSS.escape(id)}"], [popovertarget="${CSS.escape(id)}"]`,
              )
            : null;
        if (hadFocus) trigger?.focus();
    };
    root.addEventListener("click", onClick);
    return () => root.removeEventListener("click", onClick);
}

/** Wire one menu. Returns the cleanup. */
export function initMenu(root) {
    const detachKeys = attachMenu(root, "vertical");
    const detachChoose = closeOnChoose(root);
    return () => {
        detachKeys();
        detachChoose();
    };
}

/**
 * Wire every `.menu`, `.dropdown-menu` and `.context-menu` on the page, once, and close a split-button's menu when an
 * item in it is chosen (tasks.md P75-T2b). Returns the cleanups.
 */
export function autoInit(doc = document) {
    return [
        ...[...doc.querySelectorAll(".menu, .dropdown-menu, .context-menu")].map(initMenu),
        ...[...doc.querySelectorAll(".split-button-menu")].map(closeOnChoose),
    ];
}
