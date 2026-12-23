import { popoverSupported } from "../Popover/popover.js";

import { returnFocus, watchOutside } from "./menu-popup";
export { choseItem, currentFocus, returnFocus } from "./menu-popup";

/** Only the hidden fallback needs a scripted Escape. A nested control can
 * consume the key before the event reaches the enclosing panel. */
export function dismissOnEscape(event: KeyboardEvent, panel: HTMLElement, trigger?: HTMLElement) {
    if (
        event.key !== "Escape" ||
        event.defaultPrevented ||
        event.isComposing ||
        event.keyCode === 229 ||
        event.repeat ||
        popoverSupported(panel)
    )
        return false;
    event.preventDefault();
    returnFocus(panel, trigger);
    return true;
}

/** Native popovers handle outside presses. In the hidden fallback, watch
 * only while open and exclude the trigger so its click can toggle normally. */
export function dismissOutside(menu: HTMLElement, dismiss: () => void, trigger?: HTMLElement) {
    if (popoverSupported(menu)) return;
    return watchOutside(menu, dismiss, trigger);
}
