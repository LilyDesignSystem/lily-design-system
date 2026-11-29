// MotionPicker client-side runtime.
//
// Pairs with motion-picker.njk. The macro renders the markup with
// `data-lily-motion-picker-*` hooks; this module picks them up in the
// browser and owns two things:
//
// A. The listbox INTERACTION: open / close and focus movement here; the
//    APG listbox keyboard contract itself is delegated to the shared
//    @lilydesignsystem/nunjucks-listbox-behavior module. None of this
//    exists in the server markup — the button is inert until this
//    module runs. See docs/ssr.md.
//
// B. The motion LIFECYCLE:
//   0. Read the consumer's `value` prop from
//      `data-lily-motion-picker-value`. This is the only channel by
//      which `opts.value` reaches the client, and it is what keeps the
//      pre-hydration paint honest.
//   1. Set `data-motion="{slug}"` on the resolved target (default <html>).
//   2. Optionally persist to localStorage.
//   3. Mirror the active slug into the hidden input (form
//      participation) and onto the options' aria-selected state.
//   4. Call opts.onChange(slug).
//
// The consumer decides what `[data-motion="reduce"]` actually
// suppresses via CSS/JS. This module makes no visual decisions.
//
// Unlike text-size-picker (no OS signal exists) and theme-picker
// (whose prefers-color-scheme detection is opt-in via
// detectFromSystem), this module checks
// `(prefers-reduced-motion: reduce)` UNCONDITIONALLY as one step of
// initial-value resolution — see §5.1 below and spec/index.md §5,
// which treats this as the canonical default rather than an opt-in.
//
// See spec/index.md §4.3 (client.js exports), §5 (behaviour).

import { createListboxKeyboard } from "@lilydesignsystem/nunjucks-listbox-behavior";

/**
 * Resolve a motion slug to its display label: each hyphen-separated
 * word title-cased, so "no-preference" renders as "No Preference".
 *
 * Mirrors `sizeName` in text-size-picker and `themeName` in
 * theme-picker. This is the JS statement of the rule the macro applies
 * in template syntax with `| replace(r/-/g, " ") | title`; a Nunjucks
 * macro cannot call into this module, and delegating would force every
 * consumer to register a custom filter, so the two are kept in
 * agreement by a test rather than by delegation.
 */
export function motionName(motion) {
    return String(motion || "")
        .split("-")
        .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
        .join(" ");
}

/**
 * True when the platform reports a preference for reduced motion.
 * SSR-safe: `window`/`matchMedia` are absent on the server, so this
 * resolves to `false` there and the client re-derives it on init.
 */
export function prefersReducedMotion() {
    if (typeof window === "undefined" || typeof window.matchMedia !== "function") {
        return false;
    }
    try {
        return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    } catch (_e) {
        return false;
    }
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
 * Wire one rendered MotionPicker root.
 *
 * @param {HTMLElement} root - The <div data-lily-motion-picker-root>.
 * @param {{onChange?: (motion:string)=>void, target?: HTMLElement|null}=} opts
 * @returns {{isOpen: () => boolean, setOpen: (open: boolean) => void, setDisabled: (disabled: boolean) => void, setMotion: (motion: string) => void, destroy: () => void}}
 */
export function initMotionPicker(root, opts = {}) {
    const noop = {
        isOpen: () => false,
        setOpen: () => {},
        setDisabled: () => {},
        setMotion: () => {},
        destroy: () => {},
    };
    if (typeof document === "undefined" || !root) return noop;

    const button = root.querySelector("[data-lily-motion-picker-button]");
    const list = root.querySelector("[data-lily-motion-picker-list]");
    const input = root.querySelector("[data-lily-motion-picker-input]");
    if (!button || !list) return noop;

    const options = Array.from(list.querySelectorAll('[role="option"]'));
    const values = options.map((o) => o.getAttribute("data-value") || "");

    const storageKey = root.getAttribute("data-lily-motion-picker-storage-key") || "";
    const defaultValue = root.getAttribute("data-lily-motion-picker-default-value") || "";
    // The consumer's `value` prop. The macro emits it as a data
    // attribute rather than baking it into a control the browser would
    // paint before hydration.
    const valueAttr = root.getAttribute("data-lily-motion-picker-value") || "";

    let current = "";
    let open = !list.hidden && !button.disabled;

    // -----------------------------------------------------------------
    // Applying a motion preference
    // -----------------------------------------------------------------

    // Stored only when the choice changes (tasks.md P48-T14b), as the theme picker: the starting value is not written, so a
    // first visit stores nothing until the person chooses.
    let kept = "";

    function keepChoice(choice) {
        if (choice === kept) return;
        kept = choice;
        if (storageKey) safeStorageSet(storageKey, choice);
    }

    // The motion the DOM currently carries. Applying is idempotent: a
    // motion already applied is a no-op, so `onChange` fires once per
    // changed value. `setMotion` on the returned api is this same
    // function, so without the guard a consumer that mirrors the value
    // back from `onChange` re-enters it forever.
    let appliedValue = "";

    function applyMotion(slug) {
        if (!slug) return;
        if (slug === appliedValue) return;
        appliedValue = slug;
        current = slug;
        const target = opts.target || document.documentElement;
        target.setAttribute("data-motion", slug);
        keepChoice(slug);
        // The hidden input carries the value into any enclosing form.
        if (input) input.value = slug;
        // Keep the listbox's selected state in sync with the applied motion.
        options.forEach((o, i) => {
            o.setAttribute("aria-selected", values[i] === slug ? "true" : "false");
        });
        if (typeof opts.onChange === "function") opts.onChange(slug);
    }

    // -----------------------------------------------------------------
    // Open / close / active-option movement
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
        if (slug) applyMotion(slug);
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
    // value attribute > storage > default > OS preference > first
    //
    // Unlike text-size-picker (no OS signal exists at all) and
    // theme-picker (whose prefers-color-scheme check is opt-in via
    // detectFromSystem), the OS check here runs unconditionally: motion
    // has a real accessibility signal to defer to, and the canonical
    // Svelte contract treats deferring to it as the default, not an
    // opt-in extra.
    // -----------------------------------------------------------------

    let initial = "";

    // 1. value prop — read from `data-lily-motion-picker-value`.
    initial = valueAttr;

    // 2. storage
    if (!initial && storageKey) {
        const stored = safeStorageGet(storageKey) || "";
        if (values.includes(stored)) initial = stored;
    }

    // 3. default-value
    if (!initial && defaultValue) initial = defaultValue;

    // 4. OS preference, unconditionally.
    if (!initial) {
        const osPreferred = prefersReducedMotion() ? "reduce" : "no-preference";
        if (values.includes(osPreferred)) initial = osPreferred;
    }

    // 5. first option
    if (!initial && values.length > 0) initial = values[0];

    kept = initial;

    if (initial) applyMotion(initial);

    const tooltipDestroy = wireTooltip(root, button, ".motion-picker-tooltip", list);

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
        setMotion: applyMotion,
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
 * Find every [data-lily-motion-picker-root] and wire it.
 *
 * @param {{onChange?: (motion:string)=>void, target?: HTMLElement|null}=} opts
 * @returns {Array<ReturnType<typeof initMotionPicker>>}
 */
export function autoInit(opts = {}) {
    if (typeof document === "undefined") return [];
    const roots = Array.from(document.querySelectorAll("[data-lily-motion-picker-root]"));
    return roots.map((root) => initMotionPicker(root, opts));
}
