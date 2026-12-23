// SortableList.razor.js — keeps focus on a pressed move button while the server's render moves the list (tasks.md P77-T1).
//
// The consumer reorders its list with @key, so Blazor moves <li> elements in the browser when the render batch arrives.
// In WebKit a move can drop focus to <body>, and SortableListItem's focus check arrives one round trip later: a key pressed
// in between lands on <body> and is lost. A MutationObserver callback runs straight after the batch is applied, before
// the next key event, so this puts focus back on the pressed button at once; the later check then finds it already focused.
//
// A Space press clicks a button on keyup, and a browser drops that click when the button was moved between keydown and
// keyup, which a render arriving mid-press does. So a Space press on a move button that ends with that button still
// focused and no click since its keydown is clicked here, once, after the keyup's own default action had its chance.

import { restoreMoveFocus } from "./SortableListItem.razor.js";

const moveSelector = ["first", "up", "down", "last"]
    .map((kind) => "button.sortable-list-item-" + kind)
    .join(",");

export function attach(list) {
    const doc = list.ownerDocument;
    const scope = list.getRootNode();
    const active = () => scope.activeElement ?? doc.activeElement;
    const belongs = (button) =>
        button?.parentElement?.parentElement === list && button.matches(moveSelector);
    const enabled = (button) =>
        belongs(button) && !button.matches(':disabled, [aria-disabled="true"]');
    let pressed = null;
    let spaced = null;
    let timer;
    const cancelSpace = () => {
        clearTimeout(timer);
        spaced = null;
    };
    const onClick = (event) => {
        const button = event.target.closest("button");
        pressed = !event.defaultPrevented && enabled(button) ? button : null;
    };
    const onFocusIn = () => {
        const current = active();
        if (current !== pressed) pressed = null;
        if (current !== spaced?.button) cancelSpace();
    };
    const observer = new doc.defaultView.MutationObserver(() => {
        if (belongs(pressed)) restoreMoveFocus(pressed);
        else pressed = null;
    });

    const onKeyDown = (event) => {
        if (event.key !== " " || event.repeat) return;
        cancelSpace();
        // The event target can be retargeted to a shadow host after dispatch.
        if (!event.defaultPrevented && !event.isComposing && enabled(event.target)) {
            spaced = { button: event.target, event };
        }
    };
    const onKeyUp = (event) => {
        if (event.key !== " " || !spaced) return;
        const start = spaced;
        const button = start.button;
        cancelSpace();
        if (button !== event.target) return;
        spaced = start;
        timer = setTimeout(() => {
            spaced = null;
            // A listener later in the dispatch can cancel either key.
            if (start.event.defaultPrevented || event.defaultPrevented || event.isComposing) return;
            if (button.isConnected && enabled(button) && active() === button) button.click();
        }, 0);
    };
    list.addEventListener("click", onClick);
    list.addEventListener("click", cancelSpace, true);
    list.addEventListener("keydown", onKeyDown);
    list.addEventListener("keyup", onKeyUp);
    if (scope !== doc) scope.addEventListener("focusin", onFocusIn);
    doc.addEventListener("focusin", onFocusIn);
    observer.observe(list, { childList: true });
    return {
        dispose() {
            cancelSpace();
            pressed = null;
            list.removeEventListener("click", onClick);
            list.removeEventListener("click", cancelSpace, true);
            list.removeEventListener("keydown", onKeyDown);
            list.removeEventListener("keyup", onKeyUp);
            if (scope !== doc) scope.removeEventListener("focusin", onFocusIn);
            doc.removeEventListener("focusin", onFocusIn);
            observer.disconnect();
        },
    };
}
