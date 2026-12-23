import { attachMenu, type MenuOrientation } from "./menu-keys";
import { watchTabStops } from "../ToolBar/watch-tab-stops";

const menu = '[role="menu"],[role="menubar"]';
const item = '[role="menuitem"],[role="menuitemcheckbox"],[role="menuitemradio"]';

/** A panel can reveal the entire menu without changing any of its children.
 * Prepare its entry point even then. Only hiding an item within the menu
 * removes it from consideration. Each submenu manages its own items. */
function syncMenuTabStop(root: HTMLElement) {
    const items = [...root.querySelectorAll<HTMLElement>(item)].filter(
        (element) => element.closest(menu) === root,
    );
    const available = items.filter((element) => {
        if (element.matches(':disabled,[aria-disabled="true"]')) return false;
        const hidden = element.closest('[hidden],[inert],[aria-hidden="true"]');
        return !hidden || hidden === root || !root.contains(hidden);
    });
    const entry =
        available.find((element) => element.getAttribute("tabindex") === "0") ?? available[0];
    for (const element of items) {
        const index = element === entry ? "0" : "-1";
        if (element.getAttribute("tabindex") !== index) element.setAttribute("tabindex", index);
    }
}

export function attachMenuNavigation(root: HTMLElement, orientation: MenuOrientation) {
    const detach = attachMenu(root, orientation);
    const sync = () => syncMenuTabStop(root);
    // A pointer can still focus an aria-disabled item. It must not displace
    // every usable item from the tab order.
    function onFocus(event: FocusEvent) {
        if ((event.target as Element).closest('[aria-disabled="true"]')) sync();
    }
    root.addEventListener("focusin", onFocus);
    return watchTabStops(root, sync, () => {
        root.removeEventListener("focusin", onFocus);
        detach();
    });
}
