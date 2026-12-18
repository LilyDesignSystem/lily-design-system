// One modal stack for the catalog, shared by every modal dialog, and the fallback for a browser without showModal().
//
// A port of the Svelte catalog's Dialog/modal.ts (tasks.md P96-T31, P96-T22, P85-T22). The globals are the same
// Symbol.for keys, so modals from several Lily catalogs on one page share one stack.
//
// - Modals beneath the top one are inert, each keeping its own value to get back: native modality should do this,
//   but WebKit lets Shift+Tab from a modal reach the modal opened before it. A lower modal that holds the top one in
//   the DOM (an alert nested in a dialog) is left alone: making it inert would make the top one inert too.
// - Without showModal() (jsdom, very old browsers) nothing makes the page behind a modal inert, so this module does:
//   every element beside the path from <body> to an open modal gets `inert` and `aria-hidden="true"`. Each element's
//   own values are recorded once, shared by every modal, and given back only after the last fallback modal closes,
//   whatever order they close in.

type Store = Record<symbol, unknown>;
const store = globalThis as unknown as Store;

const openModals = (store[Symbol.for("lily.openModals")] ??= []) as HTMLDialogElement[];
const fallbackModals = (store[Symbol.for("lily.openModals.fallback")] ??=
    new Set()) as Set<HTMLDialogElement>;
const pageOwn = (store[Symbol.for("lily.openModals.page")] ??= new Map()) as Map<
    Element,
    { inert: boolean; ariaHidden: string | null }
>;
// Each lower modal's own `inert`, recorded when it went under another.
const ownInert = (store[Symbol.for("lily.openModals.inert")] ??= new WeakMap()) as WeakMap<
    HTMLDialogElement,
    boolean
>;

const UNRENDERED = new Set(["script", "style", "template", "link", "meta", "noscript"]);

function restoreInert(node: HTMLDialogElement): void {
    if (!ownInert.has(node)) return;
    node.toggleAttribute("inert", ownInert.get(node)!);
    ownInert.delete(node);
}

function syncInert(): void {
    const open = openModals.filter((node) => node.isConnected);
    const top = open[open.length - 1];
    for (const node of open) {
        const below = node !== top && !(top && node.contains(top));
        if (below && !ownInert.has(node)) {
            ownInert.set(node, node.hasAttribute("inert"));
            node.setAttribute("inert", "");
        } else if (!below) restoreInert(node);
    }
}

/** The elements beside the paths from `<body>` to the open modals: the page behind them. */
function pageBehind(): Set<Element> {
    const outside = new Set<Element>();
    if (![...fallbackModals].some((node) => node.isConnected)) return outside;
    const kept = new Set<Element>();
    for (const node of openModals) {
        if (!node.isConnected) continue;
        for (let el: Element | null = node; el && el !== document.body; el = el.parentElement)
            kept.add(el);
    }
    for (const el of kept) {
        const parent = el.parentElement;
        if (!parent) continue;
        for (const sibling of Array.from(parent.children))
            if (!kept.has(sibling) && !UNRENDERED.has(sibling.localName)) outside.add(sibling);
    }
    return outside;
}

function syncPage(): void {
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

function sync(): void {
    syncInert();
    syncPage();
}

/**
 * Put a modal dialog on the stack, after it is open: `native` when showModal() opened it, false when the fallback set
 * the `open` attribute. Call {@link popModal} when it closes.
 */
export function pushModal(node: HTMLDialogElement, native: boolean): void {
    popModal(node);
    openModals.push(node);
    if (!native) fallbackModals.add(node);
    sync();
}

/** Take a modal dialog off the stack and give the page, and the modals beneath, their own values back. */
export function popModal(node: HTMLDialogElement): void {
    const at = openModals.indexOf(node);
    if (at >= 0) openModals.splice(at, 1);
    fallbackModals.delete(node);
    restoreInert(node);
    sync();
}

// Where each dialog gives focus back, noted as it opens.
const returnPoints = (store[Symbol.for("lily.openModals.returns")] ??= new WeakMap()) as WeakMap<
    Element,
    () => HTMLElement | null | undefined
>;

/** Note, as a dialog opens, where it will give focus back. */
export function noteReturn(
    node: HTMLDialogElement,
    target: () => HTMLElement | null | undefined,
): void {
    returnPoints.set(node, target);
}

/**
 * Where focus can really go when a dialog closes: its target, unless that target closed with the dialog it was in, as
 * when "Discard changes" closes a confirmation and the form beneath it. Then it is where that dialog gives focus back
 * (tasks.md P85-T34). Null when there is nowhere.
 */
export function returnPoint(target: HTMLElement | null | undefined): HTMLElement | null {
    const seen = new Set<Element>();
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
