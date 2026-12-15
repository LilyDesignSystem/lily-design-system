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
        const item = event.target.closest(ITEMS);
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

const ITEMS = '[role="menuitem"],[role="menuitemcheckbox"],[role="menuitemradio"]';

/**
 * A dropdown-menu's opening focus (tasks.md P85-T8, the APG menu button): Enter, Space and ArrowDown on its trigger open
 * it on the checked item or the first, ArrowUp on the last, and a pointer opening focuses the menu itself, so no item
 * shows a focus ring. The trigger is the consumer's button that names the menu with commandfor or popovertarget. Its
 * listeners are on the trigger and the menu, never the document.
 */
function focusOnOpen(root) {
    if (!root.classList.contains("dropdown-menu") || !root.hasAttribute("popover") || !root.id)
        return () => {};
    const trigger = root.ownerDocument.querySelector(
        `[commandfor="${CSS.escape(root.id)}"], [popovertarget="${CSS.escape(root.id)}"]`,
    );
    if (!trigger) return () => {};
    let where = "first";
    let open = false;
    const onToggle = (event) => {
        open = event.newState === "open";
        if (!open) return;
        const items = [...root.querySelectorAll(ITEMS)];
        const target =
            where === "menu"
                ? root
                : where === "last"
                  ? items[items.length - 1]
                  : (items.find((item) => item.getAttribute("aria-checked") === "true") ??
                    items[0]);
        target?.focus();
        where = "first";
    };
    // A click from a pointer has a detail of 1 or more; Enter and Space give 0. Capture runs before the menu opens.
    const onClick = (event) => {
        if (event.detail > 0) where = "menu";
    };
    const onKeydown = (event) => {
        if (event.altKey || event.ctrlKey || event.metaKey) return;
        if (event.key === "Enter" || event.key === " ") where = "first";
        else if (event.key === "ArrowDown" || event.key === "ArrowUp") {
            event.preventDefault();
            where = event.key === "ArrowDown" ? "first" : "last";
            if (!open && typeof root.showPopover === "function") root.showPopover();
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
    const detachKeys = attachMenu(root, "vertical");
    const detachChoose = closeOnChoose(root);
    const detachOpen = focusOnOpen(root);
    return () => {
        detachKeys();
        detachChoose();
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
        ...[...doc.querySelectorAll(".split-button-menu")].map(closeOnChoose),
    ];
}
