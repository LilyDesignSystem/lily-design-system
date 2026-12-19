// macro-keys.js — the keys for the macros that are not covered by shared/widget-keys.ts. widget-init.js wires them, and
// each attach function returns its cleanup. These repeat the HTML catalog's scripts over the markup the macros render,
// so an attribute a macro renders is the state: aria-valuenow, data-active, data-editing, aria-expanded.

import { textLength } from "./text-length.js";
import {
    isWheelRtl,
    isWheelTypeaheadKey,
    nextWheelIndex,
    nextWheelPrefix,
    watchWheelScroll,
    wheelMoveKey,
    wheelTypeaheadIndex,
} from "./wheel-picker.js";

const number = (el, name, fallback) => {
    const value = parseFloat(el.getAttribute(name));
    return Number.isNaN(value) ? fallback : value;
};
const clamp = (value, min, max) => Math.min(max, Math.max(min, value));
const isRtl = (el) => el.ownerDocument.defaultView.getComputedStyle(el).direction === "rtl";
const listen = (el, type, handler) => {
    el.addEventListener(type, handler);
    return () => el.removeEventListener(type, handler);
};
const emit = (el, name, detail) => {
    const { CustomEvent } = el.ownerDocument.defaultView;
    el.dispatchEvent(new CustomEvent(name, { bubbles: true, detail }));
};

/** div[role=slider]: the arrows move one step (Shift ten; reversed under RTL for left and right), Home and End go to the
 * ends. The value is aria-valuenow, mirrored to data-value and to a hidden input, then "input" and "change" bubble. */
export function attachDial(dial) {
    return listen(dial, "keydown", (event) => {
        // Alt, Ctrl and Meta arrows are the browser's, Back and Forward among them (tasks.md P69-T2).
        if (event.altKey || event.ctrlKey || event.metaKey) return;
        if (dial.getAttribute("aria-disabled") === "true") return;
        const min = number(dial, "aria-valuemin", 0);
        const max = number(dial, "aria-valuemax", 100);
        const step = number(dial, "data-step", 1) * (event.shiftKey ? 10 : 1);
        const value = number(dial, "aria-valuenow", min);
        const rtl = isRtl(dial);
        let next;
        if (event.key === "ArrowUp" || event.key === (rtl ? "ArrowLeft" : "ArrowRight"))
            next = value + step;
        else if (event.key === "ArrowDown" || event.key === (rtl ? "ArrowRight" : "ArrowLeft"))
            next = value - step;
        else if (event.key === "Home") next = min;
        else if (event.key === "End") next = max;
        else return;
        event.preventDefault();
        next = clamp(next, min, max);
        if (next === value) return;
        dial.setAttribute("aria-valuenow", String(next));
        dial.setAttribute("data-value", String(next));
        const field = dial.querySelector('input[type="hidden"]');
        if (field) field.value = String(next);
        emit(dial, "input", { value: next });
        emit(dial, "change", { value: next });
    });
}

/** .expander: the button shows and hides its region, and says which in aria-expanded. */
export function attachExpander(root) {
    const button = root.querySelector(".expander-button");
    const region =
        button && root.ownerDocument.getElementById(button.getAttribute("aria-controls") || "");
    if (!button || !region) return () => {};
    return listen(button, "click", () => {
        const open = button.getAttribute("aria-expanded") !== "true";
        button.setAttribute("aria-expanded", String(open));
        region.hidden = !open;
    });
}

/** The arrows slide the thumb, Home goes back, and End, Enter or Space confirms at once: a bubbling "confirm". */
export function attachSliderButton(button) {
    return listen(button, "keydown", (event) => {
        // Alt, Ctrl and Meta arrows are the browser's, Back and Forward among them (tasks.md P69-T2).
        if (event.altKey || event.ctrlKey || event.metaKey) return;
        // Right-to-left swaps the horizontal arrows (tasks.md P68-T1).
        let key = event.key;
        if ((key === "ArrowLeft" || key === "ArrowRight") && isRtl(button))
            key = key === "ArrowLeft" ? "ArrowRight" : "ArrowLeft";
        if (button.disabled) return;
        const position = number(button, "aria-valuenow", 0);
        const step = number(button, "data-step", 10);
        let next;
        if (key === "ArrowRight") next = position + step;
        else if (key === "ArrowLeft") next = position - step;
        else if (event.key === "Home") next = 0;
        else if (event.key === "End" || event.key === "Enter" || event.key === " ") next = 100;
        else return;
        event.preventDefault();
        button.setAttribute("aria-valuenow", String(next >= 100 ? 0 : Math.max(0, next)));
        if (next >= 100) emit(button, "confirm");
    });
}

/** One digit in each input. Typing moves on, Backspace clears and moves back, and the arrows move. Keeps data-value. */
export function attachPinInput(root) {
    const inputs = () => [...root.querySelectorAll("input")];
    const publish = () =>
        root.setAttribute(
            "data-value",
            inputs()
                .map((el) => el.value)
                .join(""),
        );
    const stops = [
        listen(root, "input", (event) => {
            const all = inputs();
            const index = all.indexOf(event.target);
            if (index < 0) return;
            if (event.target.value && !/^\p{Nd}$/u.test(event.target.value))
                event.target.value = "";
            else if (event.target.value && index < all.length - 1) all[index + 1].focus();
            publish();
        }),
        listen(root, "keydown", (event) => {
            // Alt, Ctrl and Meta arrows are the browser's, Back and Forward among them (tasks.md P69-T2).
            if (event.altKey || event.ctrlKey || event.metaKey) return;
            // Right-to-left swaps the horizontal arrows (tasks.md P68-T1).
            let key = event.key;
            if ((key === "ArrowLeft" || key === "ArrowRight") && isRtl(event.target))
                key = key === "ArrowLeft" ? "ArrowRight" : "ArrowLeft";
            const all = inputs();
            const index = all.indexOf(event.target);
            if (index < 0) return;
            if (event.key === "Backspace") {
                event.preventDefault();
                if (!event.target.value && index > 0) {
                    all[index - 1].value = "";
                    all[index - 1].focus();
                } else event.target.value = "";
                publish();
            } else if (key === "ArrowLeft" && index > 0) all[index - 1].focus();
            else if (key === "ArrowRight" && index < all.length - 1) all[index + 1].focus();
        }),
    ];
    return () => stops.forEach((stop) => stop());
}

/** role="scrollbar": moves aria-valuenow and reports a bubbling "change". What scrolls is the consumer's. */
export function attachScrollBar(root) {
    return listen(root, "keydown", (event) => {
        // Alt, Ctrl and Meta arrows are the browser's, Back and Forward among them (tasks.md P69-T2).
        if (event.altKey || event.ctrlKey || event.metaKey) return;
        // Right-to-left swaps the horizontal arrows (tasks.md P68-T1).
        let key = event.key;
        if (
            root.getAttribute("aria-orientation") === "horizontal" &&
            (key === "ArrowLeft" || key === "ArrowRight") &&
            isRtl(root)
        )
            key = key === "ArrowLeft" ? "ArrowRight" : "ArrowLeft";
        const min = number(root, "aria-valuemin", 0);
        const max = number(root, "aria-valuemax", 100);
        const step = number(root, "data-step", 1);
        const pageStep = number(root, "data-page-step", 10);
        const value = number(root, "aria-valuenow", min);
        let next;
        if (event.key === "ArrowUp" || key === "ArrowLeft") next = value - step;
        else if (event.key === "ArrowDown" || key === "ArrowRight") next = value + step;
        else if (event.key === "PageUp") next = value - pageStep;
        else if (event.key === "PageDown") next = value + pageStep;
        else if (event.key === "Home") next = min;
        else if (event.key === "End") next = max;
        else return;
        event.preventDefault();
        next = clamp(next, min, max);
        root.setAttribute("aria-valuenow", String(next));
        emit(root, "change", { value: next });
    });
}

/** Tiles are the consumer's [data-tile] elements. Left and right go in source order, up and down by position on screen. */
// Focus after a transfer-list move (tasks.md P75-T6). A move button marked data-transfer-to="target" or "source" keeps focus
// while it still has work; when the move leaves it disabled, aria-disabled or gone, focus follows the items into that list.
export function attachTransferList(root) {
    return listen(root, "click", (event) => {
        const button = event.target?.closest?.("[data-transfer-to]");
        if (!button || !root.contains(button)) return;
        const side = button.getAttribute("data-transfer-to") === "source" ? "source" : "target";
        const { setTimeout } = root.ownerDocument.defaultView;
        setTimeout(() => {
            const done =
                !button.isConnected ||
                button.disabled ||
                button.getAttribute("aria-disabled") === "true";
            if (!done) return;
            const doc = root.ownerDocument;
            const active = doc.activeElement;
            if (active && active !== doc.body && active !== button && root.contains(active)) return;
            const next = root
                .querySelector(`.transfer-list-${side}`)
                ?.querySelector(
                    '[role="listbox"], [tabindex="0"], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), a[href]',
                );
            next?.focus();
        }, 0);
    });
}

export function attachTileMap(root) {
    return listen(root, "keydown", (event) => {
        // Alt, Ctrl and Meta arrows are the browser's, Back and Forward among them (tasks.md P69-T2).
        if (event.altKey || event.ctrlKey || event.metaKey) return;
        const tiles = [...root.querySelectorAll("[data-tile]")];
        if (tiles.length === 0) return;
        const focused = root.ownerDocument.activeElement;
        const index = tiles.indexOf(focused);
        const { key } = event;
        if (key === "ArrowRight" || key === "ArrowLeft") {
            event.preventDefault();
            const forward = (key === "ArrowRight") !== isRtl(root);
            tiles[clamp(index + (forward ? 1 : -1), 0, tiles.length - 1)].focus();
        } else if (key === "ArrowDown" || key === "ArrowUp") {
            event.preventDefault();
            if (index < 0) return;
            const from = focused.getBoundingClientRect();
            const centre = from.left + from.width / 2;
            let best = null;
            let bestScore = Infinity;
            for (const tile of tiles) {
                if (tile === focused) continue;
                const box = tile.getBoundingClientRect();
                if (key === "ArrowDown" ? box.top <= from.top : box.top >= from.top) continue;
                const score =
                    Math.abs(box.left + box.width / 2 - centre) + Math.abs(box.top - from.top);
                if (score < bestScore) {
                    best = tile;
                    bestScore = score;
                }
            }
            best?.focus();
        } else if (key === "Enter" || key === " ") {
            event.preventDefault();
            if (index >= 0) emit(focused, "tile-activate");
        } else if (key === "Escape") {
            event.preventDefault();
            if (index >= 0) focused.blur();
        }
    });
}

/**
 * A listbox whose selection follows the cursor, on shared/wheel-picker.ts. The list's aria-orientation picks the arrows
 * (ArrowLeft / ArrowRight when horizontal, swapped right-to-left). A form reset puts back the first selection, and when the
 * user turns the wheel and it settles, the option in the middle is chosen.
 */
export function attachWheelPicker(root) {
    const list = root.querySelector(".wheel-picker-list");
    const optionEls = [...root.querySelectorAll(".wheel-picker-option")];
    const options = optionEls.map((el) => ({
        value: el.getAttribute("data-value"),
        label: el.textContent,
        disabled: el.getAttribute("aria-disabled") === "true",
    }));
    const hidden = root.querySelector('input[type="hidden"]');
    const orientation =
        list.getAttribute("aria-orientation") === "horizontal" ? "horizontal" : "vertical";
    const move = {
        loop: root.hasAttribute("data-loop"),
        pageSize: number(root, "data-page-size", 5),
    };
    let typeahead = { prefix: "", at: 0 };
    let selected = optionEls.findIndex((el) => el.getAttribute("aria-selected") === "true");
    const initial = selected;

    function show() {
        optionEls.forEach((el, i) => el.setAttribute("aria-selected", String(i === selected)));
        if (selected >= 0) list.setAttribute("aria-activedescendant", optionEls[selected].id);
        else list.removeAttribute("aria-activedescendant");
        if (hidden) hidden.value = selected >= 0 ? options[selected].value : "";
        if (selected < 0) return;
        // Move by the distance between the two middles: it works on either axis and in right-to-left.
        const box = list.getBoundingClientRect();
        const row = optionEls[selected].getBoundingClientRect();
        if (orientation === "horizontal")
            list.scrollLeft += row.left + row.width / 2 - (box.left + box.width / 2);
        else list.scrollTop += row.top + row.height / 2 - (box.top + box.height / 2);
    }

    function select(index) {
        if (index < 0 || index === selected) return;
        selected = index;
        show();
        emit(root, "change", { value: options[index].value });
    }

    // Form reset: a hidden input keeps its value through a reset, so put back the first selection one tick later, and not
    // when the reset was cancelled. The input's own `form` follows a `form` attribute.
    const form = hidden?.form ?? root.closest("form");
    let resetTimer;
    const onReset = (event) => {
        clearTimeout(resetTimer);
        resetTimer = setTimeout(() => {
            if (event.defaultPrevented || selected === initial) return;
            selected = initial;
            show();
            emit(root, "change", { value: selected >= 0 ? options[selected].value : "" });
        }, 0);
    };

    const stops = [
        listen(list, "keydown", (event) => {
            if (list.getAttribute("aria-disabled") === "true") return;
            // Alt, Ctrl and Meta arrows are the browser's, Back and Forward among them (tasks.md P69-T2).
            if (event.altKey || event.ctrlKey || event.metaKey) return;
            const key = wheelMoveKey(event.key, orientation, isWheelRtl(list));
            if (key) {
                event.preventDefault();
                select(nextWheelIndex(options, selected, key, move));
            } else if (isWheelTypeaheadKey(event)) {
                typeahead = nextWheelPrefix(typeahead, event.key, Date.now());
                select(wheelTypeaheadIndex(options, selected, typeahead.prefix));
            }
        }),
        listen(list, "click", (event) => {
            if (list.getAttribute("aria-disabled") === "true") return;
            const option = event.target.closest('[role="option"]');
            if (!option || option.getAttribute("aria-disabled") === "true") return;
            select(optionEls.indexOf(option));
            list.focus();
        }),
    ];
    if (form) stops.push(listen(form, "reset", onReset));
    stops.push(
        watchWheelScroll(list, {
            options: () => options,
            selected: () => selected,
            orientation: () => orientation,
            disabled: () => list.getAttribute("aria-disabled") === "true",
            choose: select,
            recentre: show,
        }),
    );
    return () => {
        clearTimeout(resetTimer);
        stops.forEach((stop) => stop());
    };
}

/**
 * A character counter (spec/detent-lessons, P26-T9): the visible count changes as the field does, and the visually hidden
 * role="status" takes the same text only once the field has been quiet for data-announce-delay ms (default 1000), so a run
 * of keystrokes is announced once, as GOV.UK's character count does. `field` is the textarea or input it counts, `format`
 * builds the text from the field's value. While the root has data-below-threshold the status says nothing.
 */
function attachCounter(root, field, format) {
    const shown = root.querySelector('[aria-hidden="true"]');
    const status = root.querySelector('[role="status"]');
    if (!field || !shown || !status) return () => {};
    const delay = number(root, "data-announce-delay", 1000);
    let timer;
    const update = () => {
        const text = format(field.value);
        shown.textContent = text;
        clearTimeout(timer);
        const said = root.hasAttribute("data-below-threshold") ? "" : text;
        timer = setTimeout(() => (status.textContent = said), delay);
    };
    const stop = listen(field, "input", update);
    return () => {
        clearTimeout(timer);
        stop();
    };
}

/**
 * The standalone counter: with data-for, it counts that field and keeps its data attributes up to date. data-unit is what one
 * character is ("utf16" by default, as a native maxlength counts), data-threshold the count from which it speaks, and
 * data-counter-template and data-over-template your words (tasks.md P85-T31).
 */
export function attachCharacterCounter(root) {
    const field = root.ownerDocument.getElementById(root.getAttribute("data-for") ?? "");
    const max = root.hasAttribute("data-max") ? Number(root.getAttribute("data-max")) : null;
    const unit = root.getAttribute("data-unit") ?? "utf16";
    const threshold = Number(root.getAttribute("data-threshold") ?? 0);
    if (!(threshold >= 0))
        throw new RangeError("character-counter: data-threshold must be 0 or more");
    const template =
        root.getAttribute("data-counter-template") ??
        (max === null ? "{count}" : "{count} / {max}");
    const overTemplate = root.getAttribute("data-over-template") ?? template;
    return attachCounter(root, field, (value) => {
        const count = textLength(value, { unit });
        root.setAttribute("data-count", String(count));
        root.toggleAttribute("data-below-threshold", count < threshold);
        if (max !== null) {
            root.setAttribute("data-remaining", String(max - count));
            root.toggleAttribute("data-over-limit", count > max);
        }
        return (max !== null && count > max ? overTemplate : template)
            .replace("{count}", String(count))
            .replace("{max}", String(max))
            .replace("{remaining}", String(max - count))
            .replace("{over}", String(count - max));
    });
}

/** The text area with its own counter: the counter's template comes from data-counter-template. */
export function attachCountedTextarea(root) {
    const counter = root.querySelector(".text-area-input-with-character-counter-counter");
    if (!counter) return () => {};
    const template = counter.getAttribute("data-counter-template") ?? "{count} / {max}";
    const max = counter.getAttribute("data-maximum") ?? "";
    return attachCounter(counter, root.querySelector("textarea"), (value) =>
        template.replace("{count}", String(value.length)).replace("{max}", max),
    );
}

/** A focusable scrolling region: the arrows scroll by data-step, default 100, and Home and End go to the ends. */
export function attachHorizontalScroller(root) {
    return listen(root, "keydown", (event) => {
        // Alt, Ctrl and Meta arrows are the browser's, Back and Forward among them (tasks.md P69-T2).
        if (event.altKey || event.ctrlKey || event.metaKey) return;
        const step = number(root, "data-step", 100);
        const rtl = isRtl(root);
        if (event.key === "ArrowRight" || event.key === "ArrowLeft") {
            event.preventDefault();
            root.scrollBy({ left: event.key === "ArrowRight" ? step : -step, behavior: "smooth" });
        } else if (event.key === "Home") {
            event.preventDefault();
            root.scrollTo({ left: 0, behavior: "smooth" });
        } else if (event.key === "End") {
            event.preventDefault();
            root.scrollTo({ left: rtl ? -root.scrollWidth : root.scrollWidth, behavior: "smooth" });
        }
    });
}

/**
 * Editable: the native button starts editing (a click, or its own Enter and Space); the field shows and takes focus. In the
 * field Enter keeps the edit, firing "editable-change", and Escape puts it back; focus returns to the button.
 */
export function attachEditable(root) {
    const button = root.querySelector(".editable-button");
    const input = root.querySelector(".editable-input");
    if (!button || !input) return () => {};
    const label = input.getAttribute("aria-label") ?? "";
    // inputId is for a <label for>: it goes to the control that shows, but a button with a value is named by that value.
    const inputId = button.hasAttribute("aria-labelledby") ? "" : input.id || button.id;
    const placeId = () => {
        if (!inputId) return;
        const onButton = !button.hidden && !button.textContent.trim();
        (onButton ? input : button).removeAttribute("id");
        (onButton ? button : input).id = inputId;
    };
    const begin = () => {
        if (button.disabled) return;
        input.value = button.textContent.trim();
        button.hidden = true;
        input.hidden = false;
        placeId();
        input.focus();
    };
    const end = (keep) => {
        const value = input.value;
        if (keep) {
            button.textContent = value;
            if (label) button.setAttribute("aria-label", value ? `${value}, ${label}` : label);
        }
        input.hidden = true;
        button.hidden = false;
        placeId();
        button.focus();
        if (keep) emit(root, "editable-change", { value });
    };
    const stops = [
        listen(button, "click", begin),
        listen(input, "keydown", (event) => {
            if (event.isComposing) return;
            if (event.key === "Enter") {
                event.preventDefault();
                end(true);
            } else if (event.key === "Escape") {
                event.preventDefault();
                end(false);
            }
        }),
    ];
    return () => stops.forEach((stop) => stop());
}

/** Escape leaves edit mode: data-editing="false", hidden, and a bubbling "cancel". Enter is the browser's submit. */
export function attachInlineEditForm(form) {
    return listen(form, "keydown", (event) => {
        if (event.key !== "Escape" || event.defaultPrevented || form.hidden) return;
        event.preventDefault();
        form.setAttribute("data-editing", "false");
        form.hidden = true;
        emit(form, "cancel");
    });
}

/** Escape ends the tour: data-active="false", hidden, and a bubbling "close". A tour does not trap focus. */
export function attachTour(root) {
    return listen(root, "keydown", (event) => {
        if (event.key !== "Escape" || event.defaultPrevented || root.hidden) return;
        event.preventDefault();
        root.setAttribute("data-active", "false");
        root.hidden = true;
        emit(root, "close");
    });
}

/** The APG listbox with a roving tab stop: arrows wrap, Home and End jump, and options are read at key time. */
export function attachListbox(root) {
    const options = () => [...root.querySelectorAll('[role="option"]')];
    const rove = (stop) => {
        for (const el of options()) el.tabIndex = el === stop ? 0 : -1;
    };
    const all = options();
    rove(all.find((el) => el.getAttribute("aria-selected") === "true") ?? all[0]);
    return listen(root, "keydown", (event) => {
        // Alt, Ctrl and Meta arrows are the browser's, Back and Forward among them (tasks.md P69-T2).
        if (event.altKey || event.ctrlKey || event.metaKey) return;
        const items = options();
        if (items.length === 0) return;
        const last = items.length - 1;
        const index = items.indexOf(root.ownerDocument.activeElement);
        let next;
        if (event.key === "ArrowDown") next = index < last ? index + 1 : 0;
        else if (event.key === "ArrowUp") next = index > 0 ? index - 1 : last;
        else if (event.key === "Home") next = 0;
        else if (event.key === "End") next = last;
        else return;
        event.preventDefault();
        rove(items[next]);
        items[next].focus();
    });
}

const TREE_ITEM = "[role='treeitem']";

/** The APG tree, as tree-list/tree.js is, but it stops at the ends, and adds `*` and type-ahead. */
export function attachFileTree(tree) {
    let buffer = "";
    let timer;
    const allItems = () => [...tree.querySelectorAll(TREE_ITEM)];
    const parentItem = (item) => item.parentElement?.closest(TREE_ITEM) ?? null;
    const isVisible = (item) => {
        for (let p = parentItem(item); p; p = parentItem(p)) {
            if (p.getAttribute("aria-expanded") === "false") return false;
        }
        return true;
    };
    const visibleItems = () => allItems().filter(isVisible);
    const ownText = (item) =>
        [...item.childNodes]
            .filter((node) => node.getAttribute?.("role") !== "group")
            .map((node) => node.textContent ?? "")
            .join("")
            .trim()
            .toLocaleLowerCase();
    const setStop = (target) => {
        for (const item of allItems()) item.tabIndex = item === target ? 0 : -1;
    };
    const focusItem = (item) => {
        if (!item) return;
        setStop(item);
        item.focus();
    };
    const normalise = () => {
        const visible = visibleItems();
        if (visible.length === 0) return;
        const stops = allItems().filter((item) => item.getAttribute("tabindex") === "0");
        if (stops.length === 1 && isVisible(stops[0])) return;
        setStop(
            stops.find(isVisible) ??
                visible.find((item) => item.getAttribute("aria-selected") === "true") ??
                visible[0],
        );
    };

    normalise();
    const Observer = tree.ownerDocument.defaultView?.MutationObserver;
    const observer = Observer ? new Observer(normalise) : null;
    observer?.observe(tree, {
        subtree: true,
        childList: true,
        attributes: true,
        attributeFilter: ["aria-expanded"],
    });

    function onFocusin(event) {
        const item = event.target.closest(TREE_ITEM);
        if (item && tree.contains(item)) setStop(item);
    }
    function onKeydown(event) {
        const { target } = event;
        const item = target.closest(TREE_ITEM);
        if (!item || !tree.contains(item)) return;
        if (event.ctrlKey || event.metaKey || event.altKey) return;
        const visible = visibleItems();
        const index = visible.indexOf(item);
        const expanded = item.getAttribute("aria-expanded");
        const rtl = isRtl(item);
        const inward = rtl ? "ArrowLeft" : "ArrowRight";
        const outward = rtl ? "ArrowRight" : "ArrowLeft";
        const go = (next) => {
            event.preventDefault();
            focusItem(next);
        };
        if (event.key === "ArrowDown") return go(visible[Math.min(index + 1, visible.length - 1)]);
        if (event.key === "ArrowUp") return go(visible[Math.max(index - 1, 0)]);
        if (event.key === "Home") return go(visible[0]);
        if (event.key === "End") return go(visible[visible.length - 1]);
        if (
            event.key === inward ||
            event.key === outward ||
            event.key === "Enter" ||
            event.key === " "
        ) {
            if (target !== item) return;
            event.preventDefault();
            if (event.key === "Enter" || event.key === " ") item.click();
            else if (event.key === inward) {
                if (expanded === "false") item.setAttribute("aria-expanded", "true");
                else if (expanded === "true") {
                    focusItem(item.querySelector(`[role='group'] ${TREE_ITEM}`));
                }
            } else if (expanded === "true") item.setAttribute("aria-expanded", "false");
            else focusItem(parentItem(item));
            return;
        }
        if (event.key === "*") {
            event.preventDefault();
            for (const sibling of item.parentElement?.children ?? []) {
                if (sibling.matches(`${TREE_ITEM}[aria-expanded='false']`)) {
                    sibling.setAttribute("aria-expanded", "true");
                }
            }
            return;
        }
        if ([...event.key].length !== 1) return;
        event.preventDefault();
        buffer += event.key.toLocaleLowerCase();
        clearTimeout(timer);
        timer = setTimeout(() => (buffer = ""), 500);
        const cycle = [...buffer].every((c) => c === buffer[0]);
        const needle = cycle ? buffer[0] : buffer;
        const cut = index + (cycle ? 1 : 0);
        const ordered = [...visible.slice(cut), ...visible.slice(0, cut)];
        focusItem(ordered.find((candidate) => ownText(candidate).startsWith(needle)));
    }
    const stops = [listen(tree, "focusin", onFocusin), listen(tree, "keydown", onKeydown)];
    return () => {
        observer?.disconnect();
        clearTimeout(timer);
        stops.forEach((stop) => stop());
    };
}

/** Enter sends and Shift+Enter is a line break, but Enter during IME composition is the IME's. The button follows the text. */
export function attachChatComposer(form) {
    const input = form.querySelector(".chat-composer-input");
    const button = form.querySelector(".chat-composer-button");
    const min = number(form, "data-min-rows", 1);
    const max = number(form, "data-max-rows", 8);
    const busy = () => button.getAttribute("data-state") === "stop";
    const ready = () => !input.disabled && !busy() && input.value.trim() !== "";
    const fit = () => {
        input.rows = clamp(input.value.split("\n").length, min, max);
        if (!busy() && !input.disabled) button.disabled = !ready();
    };
    const stops = [
        listen(input, "input", fit),
        listen(input, "keydown", (event) => {
            if (event.key !== "Enter" || event.shiftKey || event.isComposing) return;
            event.preventDefault();
            if (ready()) form.requestSubmit();
        }),
        listen(button, "click", () => {
            if (busy()) emit(form, "stop");
        }),
    ];
    return () => stops.forEach((stop) => stop());
}

/** The button flips aria-expanded and data-expanded and swaps its label. The clamp is the consumer's CSS. */
export function attachShowMore(root) {
    const button = root.querySelector(".show-more-button");
    const content = root.querySelector(".show-more-content");
    if (!button || !content) return () => {};
    return listen(button, "click", () => {
        const expanded = button.getAttribute("aria-expanded") !== "true";
        button.setAttribute("aria-expanded", String(expanded));
        content.setAttribute("data-expanded", String(expanded));
        button.textContent = button.getAttribute(expanded ? "data-less-label" : "data-more-label");
    });
}
