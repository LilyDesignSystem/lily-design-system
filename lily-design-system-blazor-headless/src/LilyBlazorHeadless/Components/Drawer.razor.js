// Modal dialog interop for Drawer, Sheet and SlideOutDrawer (tasks.md P18-T6).
//
// C# cannot call showModal(), so the three modal panels load this collocated module after they render their
// <dialog>. showModal() puts the dialog in the top layer, makes the page behind it inert, traps Tab inside it and
// turns Escape into a `cancel` event (the component closes on it). Where showModal is missing it falls back to the
// `open` attribute. open() returns a handle whose close() closes the dialog and gives focus back to the element
// that had it when the dialog opened.

const FOCUSABLE = 'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])';

// An Escape a widget inside the dialog handled (a combobox closing its list) must not close the dialog too. A .NET
// handler cannot read defaultPrevented, but Blazor delegates events at the document, so stopping one here keeps it from
// C#. A prevented Escape raises no native `cancel`, so the dialog stays open.
// The same for an Escape that closes a popover="auto" open inside the dialog (a dropdown menu, a popover): the browser
// closes the popup and raises no `cancel`, and Dialog's own keydown handler must not close the dialog (tasks.md P76-T4a).
function popupTakesEscape(dialog) {
    for (const popup of dialog.querySelectorAll("[popover]")) {
        try {
            if (popup.matches(":popover-open")) return true;
        } catch {
            return false;
        }
    }
    return false;
}

function guardEscape(event) {
    if (event.key !== "Escape") return;
    if (event.defaultPrevented || popupTakesEscape(event.currentTarget)) event.stopPropagation();
}

// One modal stack, shared with the other Lily catalogs on the page through the same globals (tasks.md P96-T31,
// P85-T22; the Svelte catalog's Dialog/modal.ts). Modals beneath the top one are inert, each keeping its own value to
// get back: WebKit lets Shift+Tab from a modal reach the modal opened before it. Without showModal() nothing makes the
// page behind a modal inert, so every element beside the path from <body> to an open modal gets `inert` and
// `aria-hidden="true"`: each element's own values are recorded once and given back only after the last fallback
// modal closes, whatever order they close in.
const openModals = (globalThis[Symbol.for("lily.openModals")] ??= []);
const fallbackModals = (globalThis[Symbol.for("lily.openModals.fallback")] ??= new Set());
const pageOwn = (globalThis[Symbol.for("lily.openModals.page")] ??= new Map());
const ownInert = (globalThis[Symbol.for("lily.openModals.inert")] ??= new WeakMap());
const UNRENDERED = new Set(["script", "style", "template", "link", "meta", "noscript"]);

function restoreInert(node) {
    if (!ownInert.has(node)) return;
    node.toggleAttribute("inert", ownInert.get(node));
    ownInert.delete(node);
}

function syncInert() {
    const live = openModals.filter((node) => node.isConnected);
    const top = live[live.length - 1];
    for (const node of live) {
        const below = node !== top && !(top && node.contains(top));
        if (below && !ownInert.has(node)) {
            ownInert.set(node, node.hasAttribute("inert"));
            node.setAttribute("inert", "");
        } else if (!below) restoreInert(node);
    }
}

function pageBehind() {
    const outside = new Set();
    if (![...fallbackModals].some((node) => node.isConnected)) return outside;
    const kept = new Set();
    for (const node of openModals) {
        if (!node.isConnected) continue;
        for (let el = node; el && el !== document.body; el = el.parentElement) kept.add(el);
    }
    for (const el of kept) {
        const parent = el.parentElement;
        if (!parent) continue;
        for (const sibling of parent.children)
            if (!kept.has(sibling) && !UNRENDERED.has(sibling.localName)) outside.add(sibling);
    }
    return outside;
}

function syncPage() {
    const outside = pageBehind();
    for (const [el, own] of pageOwn) {
        if (outside.has(el)) continue;
        el.toggleAttribute("inert", own.inert);
        if (own.ariaHidden === null) el.removeAttribute("aria-hidden");
        else el.setAttribute("aria-hidden", own.ariaHidden);
        pageOwn.delete(el);
    }
    for (const el of outside) {
        if (pageOwn.has(el)) continue;
        pageOwn.set(el, {
            inert: el.hasAttribute("inert"),
            ariaHidden: el.getAttribute("aria-hidden"),
        });
        el.setAttribute("inert", "");
        el.setAttribute("aria-hidden", "true");
    }
}

function popModal(node) {
    const at = openModals.indexOf(node);
    if (at >= 0) openModals.splice(at, 1);
    fallbackModals.delete(node);
    restoreInert(node);
    syncInert();
    syncPage();
}

function pushModal(node, native) {
    popModal(node);
    openModals.push(node);
    if (!native) fallbackModals.add(node);
    syncInert();
    syncPage();
}

// Where each dialog gives focus back, noted as it opens.
const returnPoints = (globalThis[Symbol.for("lily.openModals.returns")] ??= new WeakMap());

// Where focus can really go when a dialog closes: its target, unless that target closed with the dialog it was in, as when
// "Discard changes" closes a confirmation and the form beneath it. Then it is where that dialog gives focus back
// (tasks.md P85-T34). Null when there is nowhere.
function returnPoint(target) {
    const seen = new Set();
    while (target) {
        const beneath = target.closest("dialog");
        if (target.isConnected && (!beneath || beneath.open)) return target;
        // Two dialogs can each have been opened from inside the other.
        if (!beneath || seen.has(beneath)) return null;
        seen.add(beneath);
        target = returnPoints.get(beneath)?.();
    }
    return null;
}

// Closing by the backdrop (tasks.md P85-T16; the rule of shared/dialog-options.ts): a click on the backdrop reaches the
// dialog itself, at a point outside its box. The press must start there too, so a text selection dragged out of the
// dialog does not close it. It asks with a `cancel` event, the way Escape does, so the component decides.
function attachBackdrop(dialog) {
    let pressedOutside = false;
    const outside = (event) => {
        if (event.target !== dialog) return false;
        const box = dialog.getBoundingClientRect();
        return (
            event.clientX < box.left ||
            event.clientX > box.right ||
            event.clientY < box.top ||
            event.clientY > box.bottom
        );
    };
    const onPress = (event) => {
        pressedOutside = outside(event);
    };
    const onClick = (event) => {
        if (pressedOutside && outside(event))
            dialog.dispatchEvent(new Event("cancel", { cancelable: true }));
        pressedOutside = false;
    };
    dialog.addEventListener("pointerdown", onPress);
    dialog.addEventListener("click", onClick);
    return () => {
        dialog.removeEventListener("pointerdown", onPress);
        dialog.removeEventListener("click", onClick);
    };
}

// `modal` (default true) opens with showModal(); false, or a missing showModal, with the open attribute. Also used by
// Dialog, AlertDialog, FileDialog and TimeoutDialog (tasks.md P14-T4). `initialFocus` and `returnFocus` are the elements
// to focus on opening and closing instead of the first focusable one and the opener; `backdrop` closes on a click outside.
export function open(
    dialog,
    modal = true,
    initialFocus = null,
    returnFocus = null,
    backdrop = false,
) {
    const opener = document.activeElement;
    let chosen = returnFocus;
    const target = () => (chosen?.isConnected ? chosen : opener);
    returnPoints.set(dialog, target);
    const stopBackdrop = backdrop ? attachBackdrop(dialog) : null;
    dialog.addEventListener("keydown", guardEscape);
    const native = modal && typeof dialog.showModal === "function";
    if (!dialog.open) {
        if (native) dialog.showModal();
        else dialog.setAttribute("open", "");
    }
    if (modal) pushModal(dialog, native);
    // showModal() focuses the first focusable descendant itself; do the same otherwise, else the dialog.
    if (initialFocus && dialog.contains(initialFocus)) initialFocus.focus();
    else if (!dialog.contains(document.activeElement))
        (dialog.querySelector(FOCUSABLE) ?? dialog).focus();
    return {
        close(nowReturnFocus = chosen) {
            chosen = nowReturnFocus;
            stopBackdrop?.();
            dialog.removeEventListener("keydown", guardEscape);
            // Only when focus is with this dialog (or lost to the page, as when Blazor has already removed it): when
            // another dialog is on top and holds focus, closing the one beneath must leave focus there (P85-T20).
            const active = document.activeElement;
            const hadFocus = !active || active === document.body || dialog.contains(active);
            popModal(dialog);
            if (dialog.open) {
                if (typeof dialog.close === "function") dialog.close();
                else dialog.removeAttribute("open");
            }
            const back = hadFocus ? returnPoint(target()) : null;
            if (back && back !== document.body) back.focus();
        },
    };
}
