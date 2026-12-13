// SortableList.razor.js — keeps focus on a pressed move button while the server's render moves the list (tasks.md P77-T1).
//
// The consumer reorders its list with @key, so Blazor moves <li> elements in the browser when the render batch arrives.
// In WebKit a move can drop focus to <body>, and SortableListItem's FocusAsync arrives one round trip later: a key pressed
// in between lands on <body> and is lost. A MutationObserver callback runs straight after the batch is applied, before
// the next key event, so this puts focus back on the pressed button at once; FocusAsync then finds it already focused.
//
// A Space press clicks a button on keyup, and a browser drops that click when the button was moved between keydown and
// keyup, which a render arriving mid-press does. So a Space press on a move button that ends with that button still
// focused and no click since its keydown is clicked here, once, after the keyup's own default action had its chance.

export function attach(list) {
    // The move button last pressed, while focus is still meant to be on it.
    let pressed = null;
    const onClick = (event) => {
        const button = event.target.closest("button");
        pressed = button && button.parentElement?.parentElement === list ? button : null;
    };
    // Focus that moves anywhere else ends the promise.
    const onFocusIn = (event) => {
        if (event.target !== pressed) pressed = null;
    };
    const observer = new MutationObserver(() => {
        if (!pressed) return;
        const active = document.activeElement;
        if (pressed.isConnected && (active === null || active === document.body)) pressed.focus();
    });
    // The move button a Space keydown went to, until its click arrives.
    let spaced = null;
    const isMoveButton = (target) =>
        target instanceof HTMLButtonElement && target.parentElement?.parentElement === list;
    const onKeyDown = (event) => {
        if (event.key === " " && !event.repeat && isMoveButton(event.target)) spaced = event.target;
    };
    const onKeyUp = (event) => {
        if (event.key !== " " || !spaced) return;
        const button = spaced;
        setTimeout(() => {
            if (spaced !== button) return;
            spaced = null;
            if (button.isConnected && document.activeElement === button) button.click();
        }, 0);
    };
    const onAnyClick = () => {
        spaced = null;
    };
    list.addEventListener("click", onClick);
    list.addEventListener("click", onAnyClick, true);
    list.addEventListener("keydown", onKeyDown);
    list.addEventListener("keyup", onKeyUp);
    document.addEventListener("focusin", onFocusIn);
    observer.observe(list, { childList: true });
    return {
        dispose() {
            list.removeEventListener("click", onClick);
            list.removeEventListener("click", onAnyClick, true);
            list.removeEventListener("keydown", onKeyDown);
            list.removeEventListener("keyup", onKeyUp);
            document.removeEventListener("focusin", onFocusIn);
            observer.disconnect();
        },
    };
}
