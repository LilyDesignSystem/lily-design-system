// TextSizePicker client-side runtime.
//
// Pairs with text-size-picker.njk. The macro renders the markup with
// `data-lily-text-size-picker-*` hooks; this module picks them up in
// the browser and owns two things:
//
// A. The listbox INTERACTION (new in the icon-button release): open /
//    close and focus movement here; the APG listbox keyboard contract
//    itself is delegated to the shared
//    @lilydesignsystem/nunjucks-listbox-behavior module. None of this
//    exists in the server markup — the button is inert until this
//    module runs. See docs/ssr.md.
//
// B. The text-size LIFECYCLE (unchanged):
//   0. Read the consumer's `value` prop from
//      `data-lily-text-size-picker-value`. This is the only channel by
//      which `opts.value` reaches the client, and it is what keeps the
//      pre-hydration paint honest.
//   1. Set `data-text-size="{slug}"` on the resolved target
//      (default <html>).
//   2. Optionally persist to localStorage.
//   3. Mirror the active slug into the hidden input (form
//      participation) and onto the options' aria-selected state.
//   4. Call opts.onChange(slug).
//
// The consumer owns the actual typography via CSS keyed on
// `[data-text-size="{slug}"]`. This module makes no visual decisions.
//
// There is deliberately no system-preference detection: unlike
// `prefers-color-scheme` (theme-picker) and `navigator.languages`
// (locale-picker), the web platform exposes no OS "preferred text
// size" signal.
//
// See spec/index.md §4.3 (client.js exports), §5 (behaviour).

import { createListboxKeyboard } from "@lilydesignsystem/nunjucks-listbox-behavior";

/**
 * The reference themes' text-size scale, largest first (tasks.md P96-T40). `normal` is the browser's own size (100%);
 * the three steps after `smallest` (75%, 62.5% and 50%) are for people who want extreme density, and the themes map
 * each slug to a percentage of the browser's size, so browser zoom keeps working.
 */
export const TEXT_SIZE_STEPS = Object.freeze([
    "largest",
    "larger",
    "large",
    "normal",
    "small",
    "smaller",
    "smallest",
    "tiny",
    "tinier",
    "tiniest",
]);

/**
 * Steps a person may choose for themselves but an author may never make the default (tasks.md P96-T40): text below
 * 1rem is the reader's choice, never the page's. A `defaultValue` among them throws a RangeError, and the fallback
 * when nothing is chosen skips them. A stored or bound choice of one of them is kept like any other.
 */
export const USER_CHOSEN_SIZES = Object.freeze(["tiny", "tinier", "tiniest"]);

/**
 * The size used when the person has chosen none: `defaultValue`, else "medium", else "normal", else the first size
 * that is not one of {@link USER_CHOSEN_SIZES}, else none (no `data-text-size`, the browser's own size). The macro
 * applies the same rule in template syntax for the server-rendered selection.
 *
 * @param {readonly string[]} sizes
 * @param {string=} defaultValue
 * @returns {string}
 */
export function initialSize(sizes, defaultValue) {
    if (defaultValue) {
        if (USER_CHOSEN_SIZES.includes(defaultValue))
            throw new RangeError(
                `TextSizePicker: defaultValue "${defaultValue}" is a user-chosen size; an author never sets text below 1rem`,
            );
        return defaultValue;
    }
    if (sizes.includes("medium")) return "medium";
    if (sizes.includes("normal")) return "normal";
    return sizes.find((size) => !USER_CHOSEN_SIZES.includes(size)) ?? "";
}

/**
 * Resolve a size slug to its display label: each hyphen-separated word
 * title-cased, so "x-large" renders as "X Large".
 *
 * Mirrors `themeName` in theme-picker and `localeName` in
 * locale-picker. This is the JS statement of the rule the macro applies
 * in template syntax with `| replace(r/-/g, " ") | title`; a Nunjucks
 * macro cannot call into this module, and delegating would force every
 * consumer to register a custom filter, so the two are kept in
 * agreement by a test rather than by delegation.
 */
export function sizeName(size) {
    return String(size || "")
        .split("-")
        .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
        .join(" ");
}

function safeStorageGet(key) {
    try {
        return localStorage.getItem(key);
    } catch (_e) {
        return null;
    }
}

function safeStorageSet(key, value) {
    try {
        localStorage.setItem(key, value);
    } catch (_e) {
        // ignore quota / privacy errors
    }
}

// ---------------------------------------------------------------------
// Tooltip (purely visual; the same text is already the button's
// aria-label, so it is NOT linked with aria-describedby). Visible iff the
// popup is closed, it has not been dismissed with Escape, and the pointer
// is over the button or the tooltip (hoverable, WCAG 1.4.13) or the
// button has KEYBOARD focus (:focus-visible; a mouse click's focus does
// not count). Never interferes with the picker's own keys or closing.
// Idempotent: wiring the same tooltip twice replaces the first wiring.
// ---------------------------------------------------------------------

const tooltipWirings = new WeakMap();

function wireTooltip(root, button, selector, popup) {
    const tooltip = root.querySelector(selector);
    if (!tooltip || !button || !popup) return () => {};
    const previous = tooltipWirings.get(tooltip);
    if (previous) previous();

    let hoverButton = false;
    let hoverTooltip = false;
    let focusButton = false;
    let dismissed = false;

    // WCAG 1.4.13 "dismissable": Escape must work wherever focus is while
    // the tooltip is visible (pointer hover alone leaves focus elsewhere).
    // The document listener exists only while visible; never preventDefault
    // or stopPropagation, never move focus.
    let docListening = false;
    const onDocumentKeydown = (event) => {
        if (event.key === "Escape") {
            dismissed = true;
            update();
        }
    };
    function syncDocumentListener() {
        const want = !tooltip.hidden;
        if (want && !docListening) {
            document.addEventListener("keydown", onDocumentKeydown);
            docListening = true;
        } else if (!want && docListening) {
            document.removeEventListener("keydown", onDocumentKeydown);
            docListening = false;
        }
    }

    function update() {
        tooltip.hidden = !(
            popup.hidden &&
            !dismissed &&
            (hoverButton || hoverTooltip || focusButton)
        );
        syncDocumentListener();
    }

    const onButtonEnter = () => {
        hoverButton = true;
        dismissed = false;
        update();
    };
    const onButtonLeave = () => {
        hoverButton = false;
        update();
    };
    const onTooltipEnter = () => {
        hoverTooltip = true;
        update();
    };
    const onTooltipLeave = () => {
        hoverTooltip = false;
        update();
    };
    const onButtonFocus = () => {
        try {
            focusButton = button.matches(":focus-visible");
        } catch {
            focusButton = true; // engine without :focus-visible
        }
        update();
    };
    const onButtonBlur = () => {
        focusButton = false;
        dismissed = false;
        update();
    };
    const onButtonKeydown = (event) => {
        if (event.key === "Escape" && !tooltip.hidden) dismissed = true;
        update();
    };
    const onButtonClick = () => {
        hoverButton = false;
        update();
    };

    button.addEventListener("mouseenter", onButtonEnter);
    button.addEventListener("mouseleave", onButtonLeave);
    button.addEventListener("focus", onButtonFocus);
    button.addEventListener("blur", onButtonBlur);
    button.addEventListener("keydown", onButtonKeydown);
    button.addEventListener("click", onButtonClick);
    tooltip.addEventListener("mouseenter", onTooltipEnter);
    tooltip.addEventListener("mouseleave", onTooltipLeave);

    // The popup's own open/close (including the programmatic API) flips its
    // `hidden` attribute; follow it so the tooltip never shows over it.
    const observer = typeof MutationObserver === "function" ? new MutationObserver(update) : null;
    if (observer) observer.observe(popup, { attributes: true, attributeFilter: ["hidden"] });

    update();

    const destroy = () => {
        button.removeEventListener("mouseenter", onButtonEnter);
        button.removeEventListener("mouseleave", onButtonLeave);
        button.removeEventListener("focus", onButtonFocus);
        button.removeEventListener("blur", onButtonBlur);
        button.removeEventListener("keydown", onButtonKeydown);
        button.removeEventListener("click", onButtonClick);
        tooltip.removeEventListener("mouseenter", onTooltipEnter);
        tooltip.removeEventListener("mouseleave", onTooltipLeave);
        if (observer) observer.disconnect();
        if (docListening) {
            document.removeEventListener("keydown", onDocumentKeydown);
            docListening = false;
        }
        if (tooltipWirings.get(tooltip) === destroy) tooltipWirings.delete(tooltip);
    };
    tooltipWirings.set(tooltip, destroy);
    return destroy;
}

/**
 * Wire one rendered TextSizePicker root.
 *
 * @param {HTMLElement} root - The <div data-lily-text-size-picker-root>.
 * @param {{onChange?: (size:string)=>void, target?: HTMLElement|null}=} opts
 * @returns {{isOpen: () => boolean, setOpen: (open: boolean) => void, setDisabled: (disabled: boolean) => void, setSize: (size: string) => void, destroy: () => void}}
 */
export function initTextSizePicker(root, opts = {}) {
    const noop = {
        isOpen: () => false,
        setOpen: () => {},
        setDisabled: () => {},
        setSize: () => {},
        destroy: () => {},
    };
    if (typeof document === "undefined" || !root) return noop;

    const button = root.querySelector("[data-lily-text-size-picker-button]");
    const list = root.querySelector("[data-lily-text-size-picker-list]");
    const input = root.querySelector("[data-lily-text-size-picker-input]");
    if (!button || !list) return noop;

    const options = Array.from(list.querySelectorAll('[role="option"]'));
    const values = options.map((o) => o.getAttribute("data-value") || "");

    const storageKey = root.getAttribute("data-lily-text-size-picker-storage-key") || "";
    const defaultValue = root.getAttribute("data-lily-text-size-picker-default-value") || "";
    // An author's default below 1rem is refused before anything is wired (tasks.md P96-T40).
    if (defaultValue) initialSize(values, defaultValue);
    // The consumer's `value` prop. The macro emits it as a data
    // attribute rather than baking it into a control the browser would
    // paint before hydration.
    const valueAttr = root.getAttribute("data-lily-text-size-picker-value") || "";

    let current = "";
    let open = !list.hidden && !button.disabled;

    // -----------------------------------------------------------------
    // Applying a size
    // -----------------------------------------------------------------

    // Stored only when the choice changes (tasks.md P48-T14b), as the theme picker: the starting value is not written, so a
    // first visit stores nothing until the person chooses.
    let kept = "";

    function keepChoice(choice) {
        if (choice === kept) return;
        kept = choice;
        if (storageKey) safeStorageSet(storageKey, choice);
    }

    // The size the DOM currently carries. Applying is idempotent: a
    // size already applied is a no-op, so `onChange` fires once per
    // changed value. `setSize` on the returned api is this same
    // function, so without the guard a consumer that mirrors the value
    // back from `onChange` re-enters it forever.
    let appliedValue = "";

    function applySize(slug) {
        if (!slug) return;
        if (slug === appliedValue) return;
        appliedValue = slug;
        current = slug;
        const target = opts.target || document.documentElement;
        target.setAttribute("data-text-size", slug);
        keepChoice(slug);
        // The hidden input carries the value into any enclosing form.
        if (input) input.value = slug;
        // Keep the listbox's selected state in sync with the applied size.
        options.forEach((o, i) => {
            o.setAttribute("aria-selected", values[i] === slug ? "true" : "false");
        });
        if (typeof opts.onChange === "function") opts.onChange(slug);
    }

    // -----------------------------------------------------------------
    // Open / close / active-option movement
    //
    // Arrow move/clamp, Home/End, typeahead, PageUp/PageDown, and
    // Enter/Space/Escape/Tab are owned by the shared listbox-behavior
    // controller below (`keyboard`); this picker only decides what
    // open/close/choose mean.
    // -----------------------------------------------------------------

    /** True while an open comes from outside (`setOpen`): state only, focus stays put. */
    let quiet = false;

    /** Report an open or close to `opts.onOpenChange` and as a bubbling `openchange` event on the root. */
    function emitOpenChange(isOpen) {
        if (typeof opts.onOpenChange === "function") opts.onOpenChange(isOpen);
        root.dispatchEvent(new CustomEvent("openchange", { detail: isOpen, bubbles: true }));
    }

    function openList(startIndex) {
        if (button.disabled) return;
        const selected = values.indexOf(current);
        // An empty list has no option to activate; -1 keeps
        // aria-activedescendant off rather than pointing at an id that
        // does not exist.
        const start =
            options.length === 0
                ? -1
                : typeof startIndex === "number"
                  ? startIndex
                  : selected >= 0
                    ? selected
                    : 0;
        open = true;
        emitOpenChange(true);
        list.hidden = false;
        button.setAttribute("aria-expanded", "true");
        keyboard.setActive(start);
        // Focus moves to the listbox; the active option is conveyed via
        // aria-activedescendant, per the APG listbox pattern.
        if (!quiet) list.focus({ preventScroll: true });
    }

    function closeList(refocus = true) {
        if (!open) return;
        open = false;
        emitOpenChange(false);
        list.hidden = true;
        button.setAttribute("aria-expanded", "false");
        keyboard.setActive(-1);
        if (refocus) button.focus({ preventScroll: true });
    }

    function choose(index) {
        const slug = values[index];
        if (slug) applySize(slug);
        closeList();
    }

    const keyboard = createListboxKeyboard(list, {
        clamp: true,
        typeahead: true,
        pageSize: 10,
        onActivate: choose,
        onEscape: () => closeList(),
        onTabOut: () => {
            // Tab moves on — but focus goes to the button FIRST, without
            // cancelling the key (the shared controller never prevents Tab's
            // default). Hiding the focused list drops focus to <body>, and
            // the browser then computes the default Tab move from the top of
            // the document, so tabbing out of an open picker teleported the
            // user to the page's first tab stop. From the button, the default
            // Tab lands exactly where leaving the picker should. Guard the
            // METHOD, not just the element: this shape has bitten these
            // helpers before.
            button?.focus?.({ preventScroll: true });
            closeList(false);
        },
    });

    // -----------------------------------------------------------------
    // Event handlers
    // -----------------------------------------------------------------

    function onButtonClick() {
        if (open) closeList();
        else openList();
    }

    function onButtonKeydown(event) {
        switch (event.key) {
            case "ArrowDown":
            case "Enter":
            case " ":
                event.preventDefault();
                openList();
                break;
            case "ArrowUp":
                event.preventDefault();
                openList(options.length - 1);
                break;
            default:
                break;
        }
    }

    function onListClick(event) {
        const li =
            event.target && event.target.closest ? event.target.closest('[role="option"]') : null;
        if (!li) return;
        const index = options.indexOf(li);
        if (index >= 0) choose(index);
    }

    function onRootFocusOut(event) {
        const next = event.relatedTarget;
        if (next && root.contains(next)) return;
        closeList(false);
    }

    function onDocumentClick(event) {
        if (!open) return;
        const t = event.target;
        if (t && !root.contains(t)) closeList(false);
    }

    button.addEventListener("click", onButtonClick);
    button.addEventListener("keydown", onButtonKeydown);
    list.addEventListener("click", onListClick);
    root.addEventListener("focusout", onRootFocusOut);
    document.addEventListener("click", onDocumentClick);

    // -----------------------------------------------------------------
    // §5.1 initial value resolution
    // value attribute > storage > default > "medium" > "normal" > first
    // that is not user-chosen (tasks.md P96-T40)
    //
    // Unchanged by the icon-button release: `value` already beat
    // storage here, so unlike theme-picker there is no precedence
    // reversal to warn about.
    // -----------------------------------------------------------------

    let initial = "";

    // 1. value prop — read from `data-lily-text-size-picker-value`.
    initial = valueAttr;

    // 2. storage
    if (!initial && storageKey) {
        const stored = safeStorageGet(storageKey) || "";
        if (values.includes(stored)) initial = stored;
    }

    // 3–6. default-value, else "medium", else "normal", else the first
    // option that is not user-chosen, else none.
    if (!initial) initial = initialSize(values, defaultValue);

    kept = initial;

    if (initial) applySize(initial);

    const tooltipDestroy = wireTooltip(root, button, ".text-size-picker-tooltip", list);

    return {
        isOpen: () => open,
        /** Open or close from outside: state only, focus stays put. Opening is ignored while disabled. */
        setOpen: (next) => {
            if (!!next === open) return;
            quiet = true;
            try {
                if (next) openList();
                else closeList(false);
            } finally {
                quiet = false;
            }
        },
        /** Disable or enable the button; disabling closes an open popup. */
        setDisabled: (next) => {
            button.disabled = !!next;
            if (next) closeList(false);
        },
        setSize: applySize,
        destroy: () => {
            tooltipDestroy();
            keyboard.destroy();
            button.removeEventListener("click", onButtonClick);
            button.removeEventListener("keydown", onButtonKeydown);
            list.removeEventListener("click", onListClick);
            root.removeEventListener("focusout", onRootFocusOut);
            document.removeEventListener("click", onDocumentClick);
        },
    };
}

/**
 * Find every [data-lily-text-size-picker-root] and wire it.
 *
 * @param {{onChange?: (size:string)=>void, target?: HTMLElement|null}=} opts
 * @returns {Array<ReturnType<typeof initTextSizePicker>>}
 */
export function autoInit(opts = {}) {
    if (typeof document === "undefined") return [];
    const roots = Array.from(document.querySelectorAll("[data-lily-text-size-picker-root]"));
    return roots.map((root) => initTextSizePicker(root, opts));
}
