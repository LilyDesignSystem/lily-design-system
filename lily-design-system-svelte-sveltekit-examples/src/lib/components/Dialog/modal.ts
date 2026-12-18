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

const FOCUSABLE =
    'button, [href], input, select, textarea, summary, [contenteditable], [tabindex]:not([tabindex="-1"])';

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

/**
 * Whether an element inside the dialog can take focus: not disabled, and not in a hidden or inert part, nor in a
 * closed <details> other than as its summary (the Roadmaps audit, 2026-12-16).
 */
function canFocus(el: HTMLElement): boolean {
    if ((el as HTMLButtonElement).disabled || el.closest("[hidden],[inert]")) return false;
    const closed = el.closest("details:not([open])");
    if (closed && el.closest("summary")?.parentElement !== closed) return false;
    return rendered(el);
}

/**
 * Whether CSS shows it: not under `display: none`, not `visibility: hidden` (tasks.md P87-T14). `checkVisibility` where the
 * browser has it (Baseline 2024); otherwise its own and its ancestors' computed styles, as in jsdom.
 */
function rendered(el: HTMLElement): boolean {
    if (typeof el.checkVisibility === "function")
        return el.checkVisibility({
            visibilityProperty: true,
            checkVisibilityCSS: true,
        } as CheckVisibilityOptions);
    if (getComputedStyle(el).visibility === "hidden") return false;
    for (let node: Element | null = el; node; node = node.parentElement)
        if (getComputedStyle(node).display === "none") return false;
    return true;
}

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
    const open = openModals.filter((node) => node.isConnected);
    return open.length === 0 || open[open.length - 1] === dialog;
}

// Each lower modal's own inert value, from before this module set it.
const ownInert = new WeakMap<HTMLDialogElement, boolean>();

/**
 * Every open modal below the top one is inert; the top one, and a modal that leaves the stack, gets its own value back
 * (tasks.md P85-T22, P87-T14). Native modality should do this already, but WebKit lets Shift+Tab from a modal reach the
 * modal opened before it (the Roadmaps tracker, 2026-12-16). A lower modal that holds the top one in the DOM (an alert
 * nested in a dialog) is left alone: making it inert would make the top one inert too.
 */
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
    return parent instanceof ShadowRoot ? parent.host : el.parentElement;
}

// The children beside an element: its parent's, or its shadow root's when it sits at the top of one.
// Every element on a path is connected and below <body>, so it always has one or the other.
function besides(el: Element): Iterable<Element> {
    return (el.parentNode as Element | ShadowRoot).children;
}

/**
 * The elements beside the paths from `<body>` to the open modals: the page behind them. A path crosses shadow roots, so
 * the page around a component that holds the modal, and the component's other shadow content, are behind it too.
 */
function pageBehind(): Set<Element> {
    const outside = new Set<Element>();
    if (![...fallbackModals].some((node) => node.isConnected)) return outside;
    // Every open modal's path is kept, a native one's too, so neither a lower modal nor its container is hidden: the
    // stack's own inert (syncInert) guards a lower modal.
    const kept = new Set<Element>();
    for (const node of openModals) {
        if (!node.isConnected) continue;
        for (let el: Element | null = node; el && el !== document.body; el = up(el)) kept.add(el);
    }
    for (const el of kept)
        for (const sibling of besides(el))
            if (!kept.has(sibling) && !UNRENDERED.has(sibling.localName)) outside.add(sibling);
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
    restoreInert(node);
    sync();
}

/** The element marked autofocus, else the first that can take focus. */
export function firstFocusable(node: Element): HTMLElement | undefined {
    const auto = node.querySelector?.<HTMLElement>("[autofocus]");
    if (auto && canFocus(auto)) return auto;
    return [...(node.querySelectorAll?.<HTMLElement>(FOCUSABLE) ?? [])].find(canFocus);
}

// The element that opened the dialog. Safari does not focus a button on click, so there the active element is the body
// when the dialog opens. Svelte opens it in a microtask that runs while the click is still being dispatched, so the
// event is still `window.event`: its target's nearest focusable ancestor is the opener. No listener is kept for this
// (tasks.md P87-T14).
function openerOf(active: Element | null): HTMLElement | null {
    if (active && active !== document.body && active !== document.documentElement)
        return active as HTMLElement;
    const current = (globalThis as { event?: Event }).event;
    const from = current?.target;
    return (
        (from instanceof Element && (from.closest(FOCUSABLE) as HTMLElement | null)) ||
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
    const opener = typeof document === "undefined" ? null : openerOf(document.activeElement);
    const openerId = opener?.id;

    // The returnFocus target, else the opener; an opener re-rendered while the dialog was open (a list row replaced) is
    // found again by its id (the Roadmaps audit, 2026-12-16). An opener that closed with the dialog it was in, as when
    // "Discard changes" closes a confirmation and the form beneath it, leads to where that dialog gives focus back
    // (tasks.md P85-T18). `seen` ends the search where two dialogs were opened from inside each other.
    function returnTarget(seen = new Set<Element>()): HTMLElement | null | undefined {
        const target = resolve(options.returnFocus) ?? opener;
        if (!target || target.isConnected) return target;
        const again = target === opener && openerId ? document.getElementById(openerId) : null;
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
            forget(node);
            openModals.push(node);
            if (!native) fallbackModals.add(node);
            sync();
        }
        const chosen = resolve(options.initialFocus);
        if (chosen && node.contains?.(chosen)) {
            chosen.focus?.();
            return;
        }
        // Without showModal the browser moves no focus: a non-modal dialog (Dialog renders it already `open`), or a
        // modal one where showModal is missing. Move it in, as React, Vue, Angular, Solid, Web Components and Blazor do,
        // so Escape and Tab work from the first key press (tasks.md P50-T30; the Roadmaps audit, 2026-12-16): the
        // element marked autofocus, else the first that can take focus, else the dialog itself.
        if (!native && !node.contains?.(document.activeElement)) {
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
            if (!target || target === document.body || !target.isConnected) return;
            // Only when focus went with this dialog: when another dialog is on top and holds focus (a recovery dialog
            // above a form), closing the one beneath must leave focus where it is.
            const active = document.activeElement;
            if (!active || active === document.body || node.contains(active)) target.focus();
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
        pressedOutside = current.enabled && outside(event);
    };
    const onclick = (event: MouseEvent) => {
        if (current.enabled && pressedOutside && outside(event)) current.close();
        pressedOutside = false;
    };
    node.addEventListener("pointerdown", onpointerdown);
    node.addEventListener("click", onclick);
    return {
        update(next: BackdropOptions) {
            current = next;
        },
        destroy() {
            node.removeEventListener("pointerdown", onpointerdown);
            node.removeEventListener("click", onclick);
        },
    };
}
