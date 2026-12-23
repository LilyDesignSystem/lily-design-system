// Show a <dialog> as a real modal, or as a plain open dialog.
//
// A modal dialog is opened with `showModal()`: the browser puts it in the top layer, makes the rest of the page
// inert (no pointer, no keyboard, no assistive-technology access behind it), traps Tab inside it, moves focus to
// it and returns focus to the opener when it closes. Setting the `open` attribute does none of that, so a dialog
// that only sets `open` and says `aria-modal="true"` claims a modality it does not have.
//
// Where `showModal` is missing (jsdom, very old browsers) the dialog falls back to the `open` attribute, which
// keeps it visible and testable, and focus is moved in by script. Used as `use:modalDialog={modal}` or
// `use:modalDialog={{ modal, initialFocus, returnFocus }}`.

import type { SvelteHTMLElements } from "svelte/elements";
import { FOCUSABLE, canFocus, firstFocusable } from "./focus.js";
export { firstFocusable } from "./focus.js";

/** An element to focus, or a function that finds one when it is needed. */
export type FocusTarget = HTMLElement | null | undefined | (() => HTMLElement | null | undefined);

export interface ModalOptions {
    /** Open as a modal (showModal) or as a plain open dialog. Default true. */
    modal?: boolean;
    /**
     * Where focus goes when the dialog opens, instead of the browser's choice (the first focusable element). For an
     * alert dialog, the least destructive action (WAI-ARIA APG).
     */
    initialFocus?: FocusTarget;
    /** Where focus goes when the dialog closes, instead of the element that opened it. */
    returnFocus?: FocusTarget;
}

const resolve = (target: FocusTarget): HTMLElement | null | undefined =>
    typeof target === "function" ? target() : target;

// The modal dialogs open now, oldest first: the last is the one on top. Kept on a global, so two copies of this module
// (two bundles, or the record editor's dialog, which has no dependency on this package) share one stack.
const openModals = ((globalThis as Record<symbol, unknown>)[Symbol.for("lily.openModals")] ??=
    []) as HTMLDialogElement[];

/**
 * Whether this dialog is the modal on top, or no modal is open (tasks.md P87-T14). Content that arrives late, such as a
 * form loaded after its dialog opened, checks it before taking focus, so focus stays in a modal opened above it in the
 * meantime (a session warning).
 */
export function isTopModal(dialog: HTMLDialogElement): boolean {
    const top = openModals.findLast(
        (node) => node.isConnected && node.ownerDocument === dialog.ownerDocument,
    );
    return !top || top === dialog;
}

// Each lower modal's own inert value, from before this module set it.
const ownInert = ((globalThis as Record<symbol, unknown>)[Symbol.for("lily.openModals.inert")] ??=
    new WeakMap()) as WeakMap<HTMLDialogElement, boolean>;

/**
 * Every open modal below the top one is inert; the top one, and a modal that leaves the stack, gets its own value back
 * (tasks.md P85-T22, P87-T14). Native modality should do this already, but WebKit lets Shift+Tab from a modal reach the
 * modal opened before it (the Roadmaps tracker, 2026-12-16). A lower modal that holds the top one in the DOM (an alert
 * nested in a dialog) is left alone: making it inert would make the top one inert too.
 */
function syncInert(): void {
    const open = openModals.filter((node) => node.isConnected);
    const tops = new Map<Document, HTMLDialogElement>();
    for (const node of open) tops.set(node.ownerDocument, node);
    for (const node of open) {
        const top = tops.get(node.ownerDocument)!;
        const below = !containsAcrossRoots(node, top);
        if (below && !ownInert.has(node)) {
            ownInert.set(node, node.hasAttribute("inert"));
            node.setAttribute("inert", "");
        } else if (!below) restoreInert(node);
    }
}

function restoreInert(node: HTMLDialogElement): void {
    if (!ownInert.has(node)) return;
    node.toggleAttribute("inert", ownInert.get(node)!);
    ownInert.delete(node);
}

// The modals opened by the fallback, without showModal (jsdom, very old browsers), on a global like the stack. Nothing
// makes the page behind them inert natively, so this module does: every element beside the path from <body> to an open
// modal gets `inert` and `aria-hidden="true"` (tasks.md P96-T22; the Roadmaps tracker, "Modal keyboard behaviour").
const fallbackModals = ((globalThis as Record<symbol, unknown>)[
    Symbol.for("lily.openModals.fallback")
] ??= new Set()) as Set<HTMLDialogElement>;

// Each page element's own `inert` and `aria-hidden`, recorded the first time the fallback hid it and given back only
// when no open modal needs it hidden: after the last fallback modal closes, whatever order they close in. One record per
// element, shared by every modal, so a modal opened above another never records the values the first one set.
const pageOwn = ((globalThis as Record<symbol, unknown>)[Symbol.for("lily.openModals.page")] ??=
    new Map()) as Map<Element, { inert: boolean; ariaHidden: string | null }>;

const UNRENDERED = new Set(["script", "style", "template", "link", "meta", "noscript"]);

// An element's parent, crossing out of a shadow root to its host, so a modal inside a web component still finds the
// page around the component (tasks.md P96-T54).
function up(el: Element): Element | null {
    const parent = el.parentNode;
    return parent?.nodeType === 11 ? ((parent as ShadowRoot).host ?? null) : el.parentElement;
}

function containsAcrossRoots(container: Element, child: Element | null): boolean {
    for (let el = child; el; el = up(el)) if (el === container) return true;
    return false;
}

// The document reports the host when focus is in a shadow tree. Read the
// dialog's own tree first, then descend through any open shadow roots.
function focused(root: Document | ShadowRoot): Element | null {
    let active = root.activeElement ?? root.ownerDocument?.activeElement ?? null;
    while (active?.shadowRoot?.activeElement) active = active.shadowRoot.activeElement;
    return active;
}

const localFallbacks = new WeakSet<HTMLDialogElement>();
let background: MutationObserver | undefined;

/** Observe only the parents along fallback dialogs' paths. A new sibling
 * must become inert too, including when it replaces the original opener. */
function pageBehind(): Set<Element> {
    const outside = new Set<Element>();
    background?.disconnect();
    background = undefined;
    const documents = new Set<Document>();
    for (const node of fallbackModals) {
        if (!node.isConnected) continue;
        documents.add(node.ownerDocument);
        if (localFallbacks.has(node) && typeof MutationObserver !== "undefined")
            background ??= new MutationObserver(syncPage);
    }
    if (!documents.size) return outside;

    const kept = new Set<Element>();
    for (const node of openModals) {
        if (!node.isConnected || !documents.has(node.ownerDocument)) continue;
        const body = node.ownerDocument.body;
        for (let el: Element | null = node; el && el !== body; el = up(el)) kept.add(el);
    }
    const visited = new Set<ParentNode>();
    for (const el of kept) {
        const parent = el.parentNode;
        if (!parent || visited.has(parent)) continue;
        visited.add(parent);
        background?.observe(parent, { childList: true });
        for (const sibling of parent.children)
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

// The record editor's dialog, which keeps the same stack without this module, calls it after it changes the stack.
(globalThis as Record<symbol, unknown>)[Symbol.for("lily.openModals.sync")] = sync;

function forget(node: HTMLDialogElement): void {
    const at = openModals.indexOf(node);
    if (at >= 0) openModals.splice(at, 1);
    fallbackModals.delete(node);
    localFallbacks.delete(node);
    restoreInert(node);
    sync();
}

// The element that opened the dialog. Safari does not focus a button on click, so there the active element is the body
// when the dialog opens. Svelte opens it in a microtask that runs while the click is still being dispatched, so the
// event is still `window.event`: its target's nearest focusable ancestor is the opener. No listener is kept for this
// (tasks.md P87-T14).
function openerOf(active: Element | null, document: Document): HTMLElement | null {
    if (active && active !== document.body && active !== document.documentElement)
        return active as HTMLElement;
    const current = document.defaultView?.event;
    const from = current?.target;
    return (
        ((from as Element | null)?.closest?.(FOCUSABLE) as HTMLElement | null) ||
        (active as HTMLElement | null)
    );
}

const optionsOf = (value: boolean | ModalOptions): ModalOptions =>
    typeof value === "boolean" ? { modal: value } : value;

// Where each modal gives focus back, so that one opened from inside another can ask the one beneath when both close at once.
const returnTargets = new WeakMap<
    Element,
    (seen: Set<Element>) => HTMLElement | null | undefined
>();

export function modalDialog(node: HTMLDialogElement, enabled: boolean | ModalOptions) {
    let options = optionsOf(enabled);
    let modal = options.modal ?? true;
    // Where focus was when the dialog opened. A native close() would hand focus back there, but Svelte takes the element
    // out of the page before this action's cleanup runs, so by then the browser can no longer do it: we do.
    const doc = node.ownerDocument;
    const root = node.getRootNode?.() as Document | ShadowRoot;
    const opener = doc ? openerOf(focused(root), doc) : null;
    const openerRoot = opener?.getRootNode() as Document | ShadowRoot | undefined;
    const openerId = opener?.id;

    // The returnFocus target, else the opener; an opener re-rendered while the dialog was open (a list row replaced) is
    // found again by its id (the Roadmaps audit, 2026-12-16). An opener that closed with the dialog it was in, as when
    // "Discard changes" closes a confirmation and the form beneath it, leads to where that dialog gives focus back
    // (tasks.md P85-T18). `seen` ends the search where two dialogs were opened from inside each other.
    function returnTarget(seen = new Set<Element>()): HTMLElement | null | undefined {
        const target = resolve(options.returnFocus) ?? opener;
        if (!target || target.isConnected) return target;
        const again = target === opener && openerId ? openerRoot?.getElementById?.(openerId) : null;
        if (again) return again;
        const beneath = target.closest("dialog");
        if (!beneath || seen.has(beneath)) return null;
        seen.add(beneath);
        return returnTargets.get(beneath)?.(seen);
    }
    returnTargets.set(node, returnTarget);

    function show(): void {
        const native = modal && typeof node.showModal === "function";
        if (!node.open) {
            if (native) node.showModal();
            else node.setAttribute("open", "");
        }
        if (modal) {
            if (openModals.includes(node)) forget(node);
            // Nested dialogs can mount together. The inner dialog stays on top.
            const child = openModals.findIndex((other) => containsAcrossRoots(node, other));
            if (child < 0) openModals.push(node);
            else openModals.splice(child, 0, node);
            if (!native) {
                fallbackModals.add(node);
                localFallbacks.add(node);
            }
            sync();
        }
        if (modal && !isTopModal(node)) return;
        const chosen = resolve(options.initialFocus);
        if (chosen && containsAcrossRoots(node, chosen) && canFocus(chosen)) chosen.focus();
        // Without showModal the browser moves no focus: a non-modal dialog (Dialog renders it already `open`), or a
        // modal one where showModal is missing. Move it in, as React, Vue, Angular, Solid, Web Components and Blazor do,
        // so Escape and Tab work from the first key press (tasks.md P50-T30; the Roadmaps audit, 2026-12-16): the
        // element marked autofocus, else the first that can take focus, else the dialog itself.
        if (doc && !containsAcrossRoots(node, focused(root))) {
            (firstFocusable(node) ?? node).focus?.();
        }
    }

    function hide(): void {
        forget(node);
        if (!node.open) return;
        if (typeof node.close === "function") node.close();
        else node.removeAttribute("open");
    }

    show();
    return {
        update(next: boolean | ModalOptions) {
            options = optionsOf(next);
            const nextModal = options.modal ?? true;
            if (nextModal === modal) return;
            // Modal and non-modal are different openings: close the old one and open the new one.
            hide();
            modal = nextModal;
            show();
        },
        destroy() {
            hide();
            const target = returnTarget();
            if (!target || target === doc.body || !target.isConnected) return;
            // Only when focus went with this dialog: when another dialog is on top and holds focus (a recovery dialog
            // above a form), closing the one beneath must leave focus where it is.
            const active = focused(root);
            if (!active || active === doc.body || containsAcrossRoots(node, active)) target.focus();
        },
    };
}

/**
 * Whether an open popover inside the dialog takes this Escape (tasks.md P76-T4). A popover="auto" popup inside a modal,
 * such as a dropdown menu, a popover or a picker, is closed by the browser on Escape; the dialog's own Escape handler
 * must then leave the dialog open, so the first Escape closes the popup and only a second one closes the dialog.
 * Where the browser has no Popover API (jsdom) nothing can be popover-open, and `:popover-open` does not parse.
 */
export function popupTakesEscape(dialog: Element): boolean {
    for (const popup of dialog.querySelectorAll("[popover]")) {
        try {
            if (popup.matches(":popover-open")) return true;
        } catch {
            return false;
        }
    }
    return false;
}

/** Only the dialog receiving the key or native event can dismiss itself.
 * A close delivered after Svelte removed the dialog belongs to the old instance. */
export function dialogDismissHandlers(
    attributes: () => Pick<SvelteHTMLElements["dialog"], "onkeydown" | "oncancel" | "onclose">,
    close: () => void,
    dismissible: () => boolean = () => true,
    otherKey?: (event: KeyboardEvent) => void,
) {
    return {
        onkeydown(event: KeyboardEvent & { currentTarget: HTMLDialogElement }) {
            attributes().onkeydown?.(event);
            if (event.defaultPrevented || event.isComposing || event.keyCode === 229) return;
            const dialog = event.currentTarget as HTMLDialogElement;
            const nearest = event
                .composedPath()
                .find((node) => (node as Element).localName === "dialog");
            if (nearest !== dialog) return;
            if (event.key !== "Escape") return otherKey?.(event);
            if (popupTakesEscape(dialog)) return;
            event.preventDefault();
            if (dismissible()) close();
        },
        oncancel(event: Event & { currentTarget: HTMLDialogElement }) {
            attributes().oncancel?.(event);
            if (event.target !== event.currentTarget || event.defaultPrevented) return;
            event.preventDefault();
            if (dismissible() && !popupTakesEscape(event.currentTarget as Element)) close();
        },
        onclose(event: Event & { currentTarget: HTMLDialogElement }) {
            if (event.target !== event.currentTarget || !event.currentTarget.isConnected) return;
            close();
            attributes().onclose?.(event);
        },
    };
}

/** The options of {@link backdropDismiss}. */
export interface BackdropOptions {
    /** Whether a click on the backdrop closes the dialog. Off unless the consumer opts in (tasks.md P85-T16). */
    enabled: boolean;
    /** Closes the dialog; the component sets its bindable `open` to false. */
    close: () => void;
}

/**
 * Close a modal dialog when its backdrop is clicked, if the consumer opted in. A click on the backdrop reaches the
 * `<dialog>` itself, at a point outside its box. The press must start there too: a text selection dragged from inside
 * the dialog and released outside it ends with the same click, and must not close it. The listeners are on the dialog
 * only, so they go with it when it closes (unused means free).
 */
export function backdropDismiss(node: HTMLDialogElement, options: BackdropOptions) {
    let current = options;
    let pressedOutside = false;
    const outside = (event: MouseEvent) => {
        if (event.target !== node) return false;
        const box = node.getBoundingClientRect();
        return (
            event.clientX < box.left ||
            event.clientX > box.right ||
            event.clientY < box.top ||
            event.clientY > box.bottom
        );
    };
    const onpointerdown = (event: PointerEvent) => {
        pressedOutside = current.enabled && !event.defaultPrevented && outside(event);
    };
    const onclick = (event: MouseEvent) => {
        if (current.enabled && pressedOutside && !event.defaultPrevented && outside(event))
            current.close();
        pressedOutside = false;
    };
    const cancel = () => {
        pressedOutside = false;
    };
    node.addEventListener("pointercancel", cancel);
    node.addEventListener("pointerdown", onpointerdown);
    node.addEventListener("click", onclick);
    return {
        update(next: BackdropOptions) {
            current = next;
        },
        destroy() {
            node.removeEventListener("pointercancel", cancel);
            node.removeEventListener("pointerdown", onpointerdown);
            node.removeEventListener("click", onclick);
        },
    };
}
