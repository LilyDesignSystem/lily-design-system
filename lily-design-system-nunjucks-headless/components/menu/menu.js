// menu/menu.js — the keys for the menu, dropdown-menu and context-menu macros, which are markup only. Load it once and call `autoInit()`:
//
//   import { autoInit } from "@lilydesignsystem/nunjucks-headless/components/menu/menu.js";
//   autoInit();
//
// APG menu: menu-keys.js, generated from shared/menu-keys.ts, which says what a submenu's markup needs.

import { attachMenu, handledOrComposing, ownItems } from "./menu-keys.js";
import { choseItem, currentFocus } from "./menu-popup.js";

/**
 * A popover menu (dropdown-menu, context-menu) closes when an item is chosen, by a click or by Enter or Space, which
 * click it (tasks.md P75-T2a, the APG menu button). Focus goes back to the trigger that names the menu, when focus was
 * in the menu: WebKit does not hand it back when script hides a popover. A submenu's parent item does not close it.
 */
function triggerOf(root) {
    const id = root.id;
    return id
        ? root
              .getRootNode()
              .querySelector(
                  `[commandfor="${CSS.escape(id)}"], [popovertarget="${CSS.escape(id)}"]`,
              )
        : null;
}

function popoverOpen(root) {
    try {
        return root.matches(":popover-open");
    } catch {
        return false;
    }
}

function wireMenu(root, withKeys) {
    const popup = root.hasAttribute("popover");
    // Escape closes the menu and, with focus in it, focuses the trigger: the browser's own close hands focus back to
    // whatever had it before the menu opened, and in WebKit, which never focuses a clicked button, that is nothing, so
    // focus stayed on the closed menu (tasks.md P96-T26, P96-T35). Prevented, the Escape leaves a dialog around the
    // menu open. A menu with no trigger naming it (a context menu) is left to the browser.
    const onKeydown = (event) => {
        // Tab closes it too, unprevented, so it goes on from the trigger (APG menu button, tasks.md P87-T16).
        if (
            (event.key !== "Escape" && event.key !== "Tab") ||
            handledOrComposing(event) ||
            event.altKey ||
            event.ctrlKey ||
            event.metaKey
        )
            return;
        if (typeof root.hidePopover !== "function" || !popoverOpen(root)) return;
        const trigger = triggerOf(root);
        if (!trigger) return;
        if (event.key === "Escape") event.preventDefault();
        const hadFocus = root.contains(currentFocus(root));
        try {
            root.hidePopover();
        } catch {
            // Already closed.
        }
        if (hadFocus) trigger.focus();
    };
    const onClick = (event) => {
        if (typeof root.hidePopover !== "function") return;
        if (!choseItem(event, root)) return;
        const hadFocus = root.contains(currentFocus(root));
        try {
            root.hidePopover();
        } catch {
            // Already closed.
        }
        if (hadFocus) triggerOf(root)?.focus();
    };
    // Check a choice while its submenu is still visible. Give the submenu
    // first chance to consume Escape before dismissing the entire popup.
    if (popup) root.addEventListener("click", onClick);
    const detachKeys = withKeys ? attachMenu(root, "vertical") : null;
    if (popup) root.addEventListener("keydown", onKeydown);
    return () => {
        detachKeys?.();
        root.removeEventListener("click", onClick);
        root.removeEventListener("keydown", onKeydown);
    };
}

/**
 * A dropdown-menu's opening focus (tasks.md P85-T8, the APG menu button): Enter, Space and ArrowDown on its trigger open
 * it on the checked item or the first, ArrowUp on the last, and a pointer opening focuses the menu itself, so no item
 * shows a focus ring. The trigger is the consumer's button that names the menu with commandfor or popovertarget. Its
 * listeners are on the trigger and the menu, never the document.
 */
function focusOnOpen(root) {
    if (!root.classList.contains("dropdown-menu") || !root.hasAttribute("popover") || !root.id)
        return () => {};
    const trigger = triggerOf(root);
    if (!trigger) return () => {};
    let where = "first";
    let open = false;
    const onToggle = (event) => {
        open = event.newState === "open";
        if (!open) return;
        const items = ownItems(root);
        const target =
            where === "menu" || items.length === 0
                ? root
                : where === "last"
                  ? items[items.length - 1]
                  : (root.dataset.initialFocus !== "first" &&
                        items.find((item) => item.getAttribute("aria-checked") === "true")) ||
                    items[0];
        target?.focus();
        where = "first";
    };
    // A click from a pointer has a detail of 1 or more; Enter and Space give 0. Capture runs before the menu opens.
    const onClick = (event) => {
        if (event.detail > 0) where = "menu";
    };
    const onKeydown = (event) => {
        if (handledOrComposing(event) || event.altKey || event.ctrlKey || event.metaKey) return;
        if (event.key === "Enter" || event.key === " ") where = "first";
        else if (event.key === "ArrowDown" || event.key === "ArrowUp") {
            event.preventDefault();
            where = event.key === "ArrowDown" ? "first" : "last";
            // The trigger as the source is the menu's anchor, as a click makes it, for CSS anchor positioning.
            if (!open && typeof root.showPopover === "function")
                root.showPopover({ source: trigger });
        }
    };
    root.addEventListener("toggle", onToggle);
    trigger.addEventListener("click", onClick, true);
    trigger.addEventListener("keydown", onKeydown);
    return () => {
        root.removeEventListener("toggle", onToggle);
        trigger.removeEventListener("click", onClick, true);
        trigger.removeEventListener("keydown", onKeydown);
    };
}

/** Wire one menu. Returns the cleanup. */
export function initMenu(root) {
    const detach = wireMenu(root, true);
    const detachOpen = focusOnOpen(root);
    return () => {
        detach();
        detachOpen();
    };
}

/**
 * Wire every `.menu`, `.dropdown-menu` and `.context-menu` on the page, once, and close a split-button's menu when an
 * item in it is chosen (tasks.md P75-T2b). Returns the cleanups.
 */
export function autoInit(doc = document) {
    return [
        ...[...doc.querySelectorAll(".menu, .dropdown-menu, .context-menu")].map(initMenu),
        ...[...doc.querySelectorAll(".split-button-menu")].map((root) => wireMenu(root, false)),
    ];
}
