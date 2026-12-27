// One modal stack for a catalog, shared by every modal dialog, and the fallback for a browser without showModal().
//
// A port of the Svelte catalog's Dialog/modal.ts (tasks.md P96-T31, P96-T22, P85-T22, P96-T54). The globals are the same
// Symbol.for keys, so modals from several Lily catalogs on one page share one stack.
//
// - Modals beneath the top one are inert, each keeping its own value to get back: native modality should do this,
//   but WebKit lets Shift+Tab from a modal reach the modal opened before it. A lower modal that holds the top one in
//   the DOM (an alert nested in a dialog) is left alone: making it inert would make the top one inert too.
// - Without showModal() (jsdom, very old browsers) nothing makes the page behind a modal inert, so this module does:
//   every element beside the path from <body> to an open modal gets `inert` and `aria-hidden="true"`. The path leaves
//   a shadow root by its host. Each element's own values are recorded once, shared by every modal, and given back only
//   after the last fallback modal closes, whatever order they close in.
//
// bin/sync-shared-modules copies this into the catalogs. Edit it here.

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

// Cross shadow boundaries without relying on the current window's ShadowRoot
// constructor. A dialog may be rendered in another document.
function parentOf(node: Element): Element | null {
    const parent = node.parentNode;
    return parent?.nodeType === 11 ? ((parent as ShadowRoot).host ?? null) : node.parentElement;
}

function includesModal(outer: HTMLDialogElement, inner: HTMLDialogElement): boolean {
    for (let node: Element | null = inner; node; node = parentOf(node)) {
        if (node === outer) return true;
    }
    return false;
}

function syncInert(): void {
    const open = openModals.filter((node) => node.isConnected);
    const tops = new Map<Document, HTMLDialogElement>();
    for (const node of open) tops.set(node.ownerDocument, node);
    for (const node of open) {
        const top = tops.get(node.ownerDocument)!;
        const below = node !== top && !includesModal(node, top);
        if (below && !ownInert.has(node)) {
            ownInert.set(node, node.hasAttribute("inert"));
            node.setAttribute("inert", "");
        } else if (!below) restoreInert(node);
    }
}

// Only watch the ancestors of a fallback modal, and only for direct child
// changes. Replacing an opener or mounting a new panel must not leave a
// focusable sibling behind the modal. Native dialogs need no observer.
const localFallbacks = new WeakSet<HTMLDialogElement>();
let background: MutationObserver | undefined;

/** The elements beside the paths from `<body>` to the open modals: the page behind them. */
function pageBehind(): Set<Element> {
    const outside = new Set<Element>();
    background?.disconnect();
    background = undefined;
    const documents = new Set<Document>();
    for (const node of fallbackModals) {
        if (!node.isConnected) continue;
        documents.add(node.ownerDocument);
        if (localFallbacks.has(node) && typeof MutationObserver !== "undefined") {
            background ??= new MutationObserver(syncPage);
        }
    }
    if (!documents.size) return outside;
    const kept = new Set<Element>();
    for (const node of openModals) {
        if (!node.isConnected || !documents.has(node.ownerDocument)) continue;
        const body = node.ownerDocument.body;
        for (let el: Element | null = node; el && el !== body; el = parentOf(el)) kept.add(el);
    }
    const visited = new Set<ParentNode>();
    for (const el of kept) {
        // A direct child of a shadow root has siblings but no parentElement.
        const parent = el.parentNode;
        if (!parent || visited.has(parent)) continue;
        visited.add(parent);
        background?.observe(parent, { childList: true });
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
    if (openModals.includes(node)) popModal(node);
    // Nested dialogs can mount together, the inner one first. Keep it on top in either order.
    const child = openModals.findIndex((other) => includesModal(node, other));
    if (child === -1) openModals.push(node);
    else openModals.splice(child, 0, node);
    if (!native) {
        fallbackModals.add(node);
        localFallbacks.add(node);
    }
    sync();
}

/** Take a modal dialog off the stack and give the page, and the modals beneath, their own values back. */
export function popModal(node: HTMLDialogElement): void {
    const at = openModals.indexOf(node);
    if (at >= 0) openModals.splice(at, 1);
    fallbackModals.delete(node);
    localFallbacks.delete(node);
    restoreInert(node);
    sync();
}
