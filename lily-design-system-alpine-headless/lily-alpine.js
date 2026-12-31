// Lily Design System — Alpine.js headless plugin.
//
// Registers the Alpine.data() behaviours the component snippets in
// components/*.html use. The snippets own the markup, ARIA and class
// hooks; this plugin owns state and keyboard handling only. It ships no
// CSS, no text and no icons. Every behaviour exposes its bindings as
// x-bind objects so a consumer can reuse them on their own elements.
//
//   import Alpine from "alpinejs";
//   import lily from "@lilydesignsystem/alpine-headless/plugin";
//   Alpine.plugin(lily);
//   Alpine.start();

import { composerEnter, syncComposerSend } from "./composer-enter.js";
import { searchValue } from "./search-action.js";
import { clearOnEscape } from "./search-escape.js";
import { createClipboardCopy } from "./clipboard-copy.js";
import { selectText } from "./select-text.js";
import { dialKey, dialPercent, dialValue } from "./dial-keys.js";
import { pinKey } from "./pin-keys.js";
import { amountRangeIssue, readCurrencyText, watchAmountRange } from "./amount-text.js";
import { treeBranchKey, treeListItems, treeParent as parentOf } from "./tree-list-keys.js";
import { slidePosition } from "./slide-keys.js";
import { attachTransferFocus } from "./transfer-focus.js";
import { nestController } from "./nest-nav.js";
import { attachMenu, handledOrComposing, ownItems, popupMenuKeydown } from "./menu-keys.js";
import { choseItem, currentFocus } from "./menu-popup.js";
import { keepOpenThroughOpeningRelease } from "./context-menu-release.js";
import { popModal, pushModal } from "./modal-stack.js";
import {
    attachCropper,
    attachGrid,
    attachSplitter,
    attachSplitView,
    attachToolbar,
    splitterPosition,
    splitterValue,
} from "./widget-keys.js";
import { offerTags, pasteTags, tagsIn } from "./tag-entry.js";
import { railController, tooltipTrigger } from "./tooltip-trigger.js";
import { quickExit, watchShiftShortcut } from "./quick-exit.js";
import { attach as attachCookieBanner } from "./cookie-banner.js";
import { attach as attachLightbox } from "./lightbox-dialog.js";
import { attach as attachSortableList } from "./sortable-list.js";
import { attach as attachPageFeedback } from "./page-feedback.js";
import { truncateMiddle } from "./middle-truncation.js";
import { textLength } from "./text-length.js";
import { attachFieldAutoResize } from "./auto-resize.js";
import { attachDialogAttributes } from "./dialog-attributes.js";
import { linkFieldMarkup } from "./field-control.js";

import { watchAccordionReset } from "./accordion-reset.js";
import { autosuggestKey } from "./autosuggest-keys.js";
import { attachQuantityInput } from "./quantity-limits.js";
import { afterFieldReset, afterFormReset } from "./after-form-reset.js";
import { setupOverflowNavigation } from "./overflow-navigation.js";
import { watchWheelScroll, wheelKeyStep, wheelClickIndex } from "./wheel-picker.js";

/** What focus may land on when an overlay opens. */
const FOCUSABLE =
    'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

/** Roving-focus keys shared by every composite widget (APG). */
function rovingIndex(key, index, count) {
    if (key === "ArrowRight" || key === "ArrowDown") return (index + 1) % count;
    if (key === "ArrowLeft" || key === "ArrowUp") return (index - 1 + count) % count;
    if (key === "Home") return 0;
    if (key === "End") return count - 1;
    return -1;
}

/** Focus-move for menu-like widgets: returns the item to focus, or null. */
function menuTarget(key, items, from, horizontal) {
    const next = horizontal ? "ArrowRight" : "ArrowDown";
    const prev = horizontal ? "ArrowLeft" : "ArrowUp";
    if (!items.length) return null;
    if (key === next) return items[(from + 1) % items.length];
    if (key === prev) return items[(from - 1 + items.length) % items.length];
    if (key === "Home") return items[0];
    if (key === "End") return items[items.length - 1];
    return null;
}

/** How many descendants carry an x-bind starting with `prefix` (counts parts before they initialise). */
function boundCount(root, prefix) {
    return Array.from(root.querySelectorAll("[x-bind]")).filter((e) =>
        e.getAttribute("x-bind").startsWith(prefix),
    ).length;
}

const MENU_ITEMS = ["menuitem", "menuitemcheckbox", "menuitemradio"]
    .map((role) => `[role="${role}"]:not([disabled])`)
    .join(", ");

/**
 * Shared APG tree-view behaviour for lilyTree, lilyTreeSelect and lilyCascader.
 * Items are role="treeitem" carrying data-item; a branch has aria-expanded and
 * owns a role="group". Visibility is read from the ancestors' aria-expanded.
 */
function treeCore({ wrap = false, exclusive = false, expanded = [] } = {}) {
    let buffer = "";
    let timer;
    const ownText = (item) =>
        Array.from(item.childNodes)
            .filter(
                (n) =>
                    n.nodeType !== 8 &&
                    !(
                        n.nodeType === 1 &&
                        n.matches('[role="group"],[role="tree"],[hidden],[aria-hidden="true"]')
                    ),
            )
            .map((n) => n.textContent || "")
            .join("")
            .trim()
            .normalize("NFC")
            .toLocaleLowerCase();
    return {
        expanded: [...expanded],
        selected: [],
        current: "",
        allItems(all = true) {
            const tree = this.$root.matches('[role="tree"]')
                ? this.$root
                : this.$root.querySelector('[role="tree"]');
            return tree ? treeListItems(tree, all) : [];
        },
        visibleItems() {
            return this.allItems(false);
        },
        itemFor(id) {
            return this.allItems().find((i) => i.dataset.item === id);
        },
        pathOf(id) {
            const path = [];
            for (let item = this.itemFor(id); item; item = parentOf(item))
                path.unshift(item.dataset.item);
            return path;
        },
        focusItem(item) {
            if (!item) return;
            this.current = item.dataset.item;
            item.focus();
        },
        toggle(id) {
            if (this.expanded.includes(id)) {
                this.expanded = this.expanded.filter((e) => e !== id);
                return;
            }
            let next = [...this.expanded, id];
            if (exclusive) {
                const item = this.itemFor(id);
                const siblings = this.allItems().filter(
                    (i) => i !== item && parentOf(i) === parentOf(item),
                );
                next = next.filter((e) => !siblings.some((s) => s.dataset.item === e));
            }
            this.expanded = next;
        },
        choose(id) {
            this.selected = [id];
            this.$dispatch("lily:select", { selected: id, path: this.pathOf(id) });
        },
        activate(id, branch) {
            if (branch) this.toggle(id);
            else this.choose(id);
        },
        treeKey(event) {
            if (handledOrComposing(event) || event.ctrlKey || event.metaKey || event.altKey) return;
            const item = event.target;
            const visible = this.visibleItems();
            const index = visible.indexOf(item);
            if (index < 0) return;
            const key = event.key.normalize("NFC");
            const printable = /^[^\p{Cc}\p{Cf}\p{Cs} ]$/u.test(key);
            if (!printable) buffer = "";
            const go = (to) => {
                event.preventDefault();
                this.focusItem(to);
            };
            switch (key) {
                case "ArrowDown":
                    return go(
                        visible[
                            wrap
                                ? (index + 1) % visible.length
                                : Math.min(index + 1, visible.length - 1)
                        ],
                    );
                case "ArrowUp":
                    return go(
                        visible[
                            wrap
                                ? (index - 1 + visible.length) % visible.length
                                : Math.max(index - 1, 0)
                        ],
                    );
                case "Home":
                    return go(visible[0]);
                case "End":
                    return go(visible[visible.length - 1]);
                case "ArrowRight":
                case "ArrowLeft": {
                    const state = item.getAttribute("aria-expanded");
                    return treeBranchKey(
                        event,
                        item,
                        state === null ? undefined : state === "true",
                        () => this.toggle(item.dataset.item),
                    );
                }
                case "Enter":
                case " ":
                    event.preventDefault();
                    item.click(); // Its @click activates, so a key and a pointer tell the page the same thing.
                    return;
                case "*":
                    event.preventDefault();
                    visible
                        .filter(
                            (i) =>
                                parentOf(i) === parentOf(item) &&
                                i.getAttribute("aria-expanded") === "false",
                        )
                        .forEach((i) => this.toggle(i.dataset.item));
                    return;
            }
            if (!printable) return;
            event.preventDefault();
            buffer += key.toLocaleLowerCase();
            clearTimeout(timer);
            timer = setTimeout(() => {
                buffer = "";
            }, 500);
            const [first] = buffer;
            const cycle = [...buffer].every((c) => c === first);
            const needle = cycle ? first : buffer;
            const cut = index + (cycle ? 1 : 0);
            const ordered = visible.slice(cut).concat(visible.slice(0, cut));
            this.focusItem(ordered.find((i) => ownText(i).startsWith(needle)));
        },
        tree: {
            "@keydown"(event) {
                this.treeKey(event);
            },
        },
        group(id) {
            return {
                role: "group",
                ":hidden"() {
                    return !this.expanded.includes(id);
                },
            };
        },
        item(id, branch = false) {
            return {
                role: "treeitem",
                "data-item": id,
                ":tabindex"() {
                    return (this.current ||
                        this.selected[0] ||
                        this.allItems()[0]?.dataset.item) === id
                        ? "0"
                        : "-1";
                },
                ":aria-selected"() {
                    return String(this.selected.includes(id));
                },
                ...(branch
                    ? {
                          ":aria-expanded"() {
                              return String(this.expanded.includes(id));
                          },
                      }
                    : {}),
                "@focus"() {
                    this.current = id;
                },
                "@click"(event) {
                    if (event.target.closest('[role="treeitem"]') === this.$el)
                        this.activate(id, branch);
                },
            };
        },
    };
}

export default function lily(Alpine) {
    // An image cropper, on its root: the crop rectangle's keys.
    Alpine.directive("lily-cropper", (el, _, { cleanup }) => {
        cleanup(attachCropper(el));
    });

    // A button that stays focusable while it cannot be used (tasks.md P85-T15): x-lily-disabled-focusable, with the page
    // setting aria-disabled="true", not the native disabled, while it cannot. A click, Enter, Space or a form's implicit
    // submission then does nothing. Capture, so it runs before the page's own handlers.
    Alpine.directive("lily-disabled-focusable", (el, _, { cleanup }) => {
        const refuse = (event) => {
            if (el.getAttribute("aria-disabled") !== "true") return;
            event.preventDefault();
            event.stopImmediatePropagation();
        };
        el.addEventListener("click", refuse, true);
        cleanup(() => el.removeEventListener("click", refuse, true));
    });

    // A search field: x-lily-search-input. Escape clears the text and stops there, so a dialog around it stays open.
    Alpine.directive("lily-search-input", (el, _, { cleanup }) => {
        el.addEventListener("keydown", clearOnEscape);
        cleanup(() => el.removeEventListener("keydown", clearOnEscape));
    });

    // A split view, on its root: the divider's keys, and data-split-percent kept in step.
    Alpine.directive("lily-split-view", (el, _, { cleanup }) => {
        cleanup(attachSplitView(el));
    });

    // A toolbar, on any element: x-lily-toolbar, with an optional selector for the button Escape clicks.
    // KanbanTable, DataTable, GanttTable and the calendar tables: <table role="grid">. The grid keys, over the cells the
    // consumer renders.
    Alpine.directive("lily-grid", (el, _, { cleanup }) => {
        cleanup(attachGrid(el));
    });

    // A text area that grows and shrinks with its text: x-lily-auto-resize, or x-lily-auto-resize="text" with the name its x-model
    // binds, so it also refits when a script changes the text, which fires no event (tasks.md P87-T16).
    Alpine.directive(
        "lily-auto-resize",
        (el, { expression }, { cleanup, effect, evaluateLater }) => {
            el.setAttribute("data-auto-resize", "");
            const resizer = attachFieldAutoResize(el);
            cleanup(resizer.stop);
            if (!expression) return;
            const read = evaluateLater(expression);
            effect(() => read(() => Alpine.nextTick(resizer.refit)));
        },
    );

    Alpine.directive("lily-toolbar", (el, { expression }, { cleanup }) => {
        cleanup(attachToolbar(el, expression ? { dismiss: expression } : {}));
    });

    // NestNav: x-data="lilyNestNav([])" on the <nav>; `path` holds the open rows and may be set or watched. The
    // behaviour is nest-nav.js (shared/nest-nav.ts).
    Alpine.data("lilyNestNav", (path = []) => ({
        path,
        controller: null,
        init() {
            this.controller = nestController(this.$el, { onChange: (next) => (this.path = next) });
            this.controller.update([...this.path]);
            this.$watch("path", (next) => this.controller.update([...next]));
        },
        destroy() {
            this.controller.destroy();
        },
    }));

    // ToggleButton: <button aria-pressed>
    Alpine.data("lilyToggleButton", (pressed = false) => ({
        pressed,
        button: {
            type: "button",
            ":aria-pressed"() {
                return String(this.pressed);
            },
            "@click"() {
                this.pressed = !this.pressed;
            },
        },
    }));

    // SwitchButton: <button role="switch" aria-checked>. With a name, a hidden input inside the button, bound with
    // x-bind="field", is sent only while the switch is on and enabled, and a form reset puts the switch back (P96-T45).
    Alpine.data("lilySwitchButton", (checked = false) => ({
        checked,
        init() {
            const initial = this.checked;
            const field = this.$root.querySelector('input[type="hidden"]');
            if (field)
                this.stopReset = afterFieldReset(field, () => {
                    this.checked = initial;
                });
        },
        destroy() {
            this.stopReset?.();
        },
        field: {
            ":disabled"() {
                return !this.checked || this.$root.disabled;
            },
        },
        button: {
            type: "button",
            role: "switch",
            ":aria-checked"() {
                return String(this.checked);
            },
            "@click"(event) {
                if (
                    event.defaultPrevented ||
                    this.$root.matches(':disabled,[aria-disabled="true"]')
                )
                    return;
                this.checked = !(this.stopReset?.takeReset() ? checked : this.checked);
            },
        },
    }));

    // Field: links its description (.field-description, .hint) and error (.field-error, .error-message) to the control
    // its <label for> names, through shared/field-control.ts (tasks.md P96-T46). The link follows an error shown or hidden.
    Alpine.data("lilyField", () => ({
        init() {
            this.stopLink = linkFieldMarkup(this.$root);
        },
        destroy() {
            this.stopLink?.();
        },
    }));

    // Collapsible: a trigger button controlling one content region.
    Alpine.data("lilyCollapsible", (expanded = false) => ({
        expanded,
        root: {
            ":data-expanded"() {
                return String(this.expanded);
            },
        },
        trigger: {
            type: "button",
            ":aria-expanded"() {
                return String(this.expanded);
            },
            "@click"() {
                this.expanded = !this.expanded;
            },
        },
        content: {
            ":hidden"() {
                return !this.expanded;
            },
        },
    }));

    // ShowMore: like Collapsible; the labels are the consumer's.
    Alpine.data("lilyShowMore", (expanded = false) => ({
        expanded,
        root: {
            ":data-expanded"() {
                return String(this.expanded);
            },
        },
        button: {
            type: "button",
            ":aria-expanded"() {
                return String(this.expanded);
            },
            "@click"() {
                this.expanded = !this.expanded;
            },
        },
        content: {
            ":data-expanded"() {
                return String(this.expanded);
            },
        },
    }));

    // The Popover API helpers lilyPopover, lilyDropdownMenu and lilyContextMenu share (tasks.md P18-T8, P18-T11).
    function popoverNative() {
        return (
            typeof HTMLElement !== "undefined" &&
            typeof HTMLElement.prototype.showPopover === "function"
        );
    }
    function syncPopover(node, open, native) {
        if (!node || !native) return;
        try {
            if (open) node.showPopover();
            else node.hidePopover();
        } catch {
            // Already in that state (older engines throw): nothing to do.
        }
    }

    // P16-T4: a popup that is popover="manual" (top layer) and shown from the component's `open`. With the Popover
    // API the browser's UA style hides it while closed and the effect shows or hides it; without (jsdom, older
    // engines) the popover attribute is dropped, which would otherwise keep it hidden, and `hidden` is bound.
    function manualPopover(isOpen) {
        return {
            ":popover"() {
                return popoverNative() ? "manual" : false;
            },
            ":hidden"() {
                return !popoverNative() && !isOpen(this);
            },
            "x-effect"() {
                syncPopover(this.$el, Boolean(isOpen(this)), popoverNative());
            },
        };
    }

    // Unused means free (spec/headless, tasks.md P82-T2): an outside click is listened for on the document only while
    // the popup is open (and only where `applies` says so, such as without the Popover API), and never once the
    // component is gone. A closed popup keeps no document listener. Returns the clean-up for destroy().
    function closeOnOutsideClick(component, inside, applies = () => true) {
        let listener = null;
        const update = () => {
            const wanted = component.open && applies();
            if (wanted && !listener) {
                listener = (event) => {
                    const box = inside();
                    if (component.open && box && !box.contains(event.target))
                        component.open = false;
                };
                document.addEventListener("click", listener);
            } else if (!wanted && listener) {
                document.removeEventListener("click", listener);
                listener = null;
            }
        };
        component.$watch("open", update);
        update();
        return () => {
            if (listener) document.removeEventListener("click", listener);
            listener = null;
        };
    }

    // Popover (popover, popup, contextual-help): non-modal. The panel is
    // popover="auto" and the trigger names it with command="toggle-popover"
    // commandfor (and popovertarget), so the browser opens it and closes it
    // on Escape and on a click outside (light dismiss), with no script; the
    // panel's `toggle` event keeps `open` in step. Where the Popover API is
    // missing (jsdom, engines before Chrome 114, Firefox 125, Safari 17) the
    // panel falls back to `hidden` (dropping `popover`, which jsdom's UA
    // stylesheet would otherwise keep hidden), the trigger toggles it, and
    // Escape and an outside click close it. `focus: true` moves focus into
    // the panel on open (popup).
    Alpine.data("lilyPopover", (open = false, { focus = false } = {}) => ({
        open,
        init() {
            // Native only: the fallback is the :hidden binding on the panel.
            this.$nextTick(() => this.sync());
            this.$watch("open", (value) => {
                this.sync();
                if (value && focus) this.$nextTick(() => this.focusIn());
            });
            // Not `.outside`: Alpine skips elements with no layout box, so it would never fire in a layout-less test
            // DOM. Fallback only: with the Popover API the browser light-dismisses.
            this.outside = closeOnOutsideClick(
                this,
                () => this.$root,
                () => !this.native(),
            );
        },
        destroy() {
            this.outside?.();
        },
        native: popoverNative,
        sync() {
            syncPopover(this.$refs.panel, this.open, this.native());
        },
        focusIn() {
            const panel = this.$refs.panel;
            if (!panel) return;
            (panel.querySelector(FOCUSABLE) || panel).focus();
        },
        close() {
            this.open = false;
            this.$refs.trigger?.focus();
        },
        root: {
            ":data-open"() {
                return String(this.open);
            },
            "@keydown.escape"(event) {
                if (!this.open) return;
                // Handled here, so a dialog or drawer around the popover stays open (tasks.md P76-T4).
                event.preventDefault();
                this.close();
            },
        },
        trigger: {
            type: "button",
            "x-ref": "trigger",
            "aria-haspopup": "dialog",
            ":aria-expanded"() {
                return String(this.open);
            },
            "@click"(event) {
                // With the Popover API the browser toggles the panel (command / popovertarget).
                if (!event.defaultPrevented && !this.native()) this.open = !this.open;
            },
        },
        panel: {
            "x-ref": "panel",
            ":data-open"() {
                return String(this.open);
            },
            // Without the Popover API: no popover attribute (jsdom's UA stylesheet hides any [popover] it cannot
            // open) and `hidden` instead. With it, the browser's UA style hides the closed popover.
            ":popover"() {
                return this.native() ? "auto" : false;
            },
            ":hidden"() {
                return !this.native() && !this.open;
            },
            "@toggle"(event) {
                this.open = event.newState === "open";
            },
        },
        closer: {
            type: "button",
            "@click"() {
                this.close();
            },
        },
    }));

    // Tooltip: shows on the trigger's hover and keyboard focus, stays while the pointer is on it, Escape dismisses
    // (WCAG 1.4.13). The behaviour is tooltip-trigger.js (shared/tooltip-trigger.ts).
    Alpine.data("lilyTooltip", () => ({
        visible: false,
        init() {
            this.$nextTick(() => {
                const trigger = this.$root.querySelector('[x-bind="trigger"]');
                const tooltip = this.$root.querySelector('[x-bind="tooltip"]');
                if (!trigger || !tooltip) return;
                this._tooltip = tooltipTrigger(trigger, tooltip, {
                    onChange: (visible) => (this.visible = visible),
                });
            });
        },
        destroy() {
            this._tooltip?.destroy();
        },
        trigger: {},
        tooltip: {
            role: "tooltip",
            ":aria-hidden"() {
                return String(!this.visible);
            },
            ":hidden"() {
                return !this.visible;
            },
        },
    }));

    // RailNav: x-data="lilyRailNav()" on the <nav>; `expanded` may be set or watched. The behaviour is
    // tooltip-trigger.js (shared/tooltip-trigger.ts).
    Alpine.data("lilyRailNav", (expanded = true) => ({
        expanded,
        rail: null,
        init() {
            this.$el.setAttribute("data-state", this.expanded ? "expanded" : "compact");
            this.rail = railController(this.$el, { onChange: (next) => (this.expanded = next) });
            this.$watch("expanded", (next) => this.rail.setExpanded(next));
        },
        destroy() {
            this.rail?.destroy();
        },
    }));

    // QuickExitLink: x-data="lilyQuickExit()" on the <a>; lilyQuickExit(false) turns off Shift three times. Leaving
    // dispatches `exit`, then replaces the history entry with the link's href. The behaviour is quick-exit.js
    // (shared/quick-exit.ts).
    Alpine.data("lilyQuickExit", (shortcut = true) => ({
        init() {
            this._leave = () =>
                quickExit(this.$el.getAttribute("href") ?? "", () => this.$dispatch("exit"));
            this._click = (event) => {
                event.preventDefault();
                this._leave();
            };
            this.$el.addEventListener("click", this._click);
            if (shortcut) this._watched = watchShiftShortcut(document, this._leave);
        },
        destroy() {
            this.$el.removeEventListener("click", this._click);
            this._watched?.destroy();
        },
    }));

    // CookieBanner: x-data="lilyCookieBanner()" on the <section>; `decision` follows the choice ("accepted" or
    // "rejected"), and a `decision` event fires. The behaviour is cookie-banner.js (shared/cookie-banner.ts).
    Alpine.data("lilyCookieBanner", () => ({
        decision: undefined,
        init() {
            this._banner = attachCookieBanner(this.$el, {
                onDecision: (decision) => (this.decision = decision),
            });
        },
        destroy() {
            this._banner?.destroy();
        },
    }));

    // LightboxDialog: x-data="lilyLightboxDialog()" on the <dialog>; show() opens it with showModal(). `step` is the
    // last of "previous" or "next", and those events fire; the consumer swaps the picture and aria-label. The
    // behaviour is lightbox-dialog.js (shared/lightbox-dialog.ts).
    Alpine.data("lilyLightboxDialog", () => ({
        step: undefined,
        init() {
            this._lightbox = attachLightbox(this.$el, { onStep: (step) => (this.step = step) });
        },
        show() {
            if (typeof this.$el.showModal === "function") this.$el.showModal();
            else this.$el.setAttribute("open", "");
        },
        destroy() {
            this._lightbox?.destroy();
        },
    }));

    // SortableList: x-data="lilySortableList()" on the <ol>; a move button moves its <li>, keeping focus, and
    // `lastMove` is {from, to}; a `move` event fires too. The moving is sortable-list.js (shared/sortable-list.ts).
    Alpine.data("lilySortableList", () => ({
        lastMove: undefined,
        init() {
            this._sortable = attachSortableList(this.$el, {
                onMove: (move) => (this.lastMove = move),
            });
        },
        destroy() {
            this._sortable?.destroy();
        },
    }));

    // PageFeedback: x-data="lilyPageFeedback()" on the <section>; `answer` follows the answer ("yes" or "no"), and an
    // `answer` event fires. The behaviour is page-feedback.js (shared/page-feedback.ts).
    Alpine.data("lilyPageFeedback", () => ({
        answer: undefined,
        init() {
            this._feedback = attachPageFeedback(this.$el, {
                onAnswer: (answer) => (this.answer = answer),
            });
        },
        destroy() {
            this._feedback?.destroy();
        },
    }));

    // ClipboardCopyButton: the text to copy is the consumer's.
    Alpine.data("lilyClipboardCopy", (text = "", duration = 2000) => ({
        copied: false,
        init() {
            this._clipboard = createClipboardCopy((value) => {
                this.copied = value;
            });
        },
        destroy() {
            this._clipboard.cancel();
        },
        copy(button = this.$el) {
            return this._clipboard.copy({
                source: () => (typeof text === "function" ? text() : text),
                duration,
                // data-clipboard-fallback names the element whose text is selected when the copy fails.
                fallback: () => {
                    const selector = button.getAttribute("data-clipboard-fallback");
                    const element = selector && button.getRootNode().querySelector(selector);
                    if (element) selectText(element);
                },
                success: () => this.$dispatch("lily-success"),
                failure: (error) => this.$dispatch("lily-error", { error }),
            });
        },
        button: {
            type: "button",
            ":data-copied"() {
                return String(this.copied);
            },
            "@click"(event) {
                if (
                    event.defaultPrevented ||
                    event.currentTarget.matches(':disabled, [aria-disabled="true"]')
                )
                    return;
                return this.copy(event.currentTarget);
            },
        },
    }));

    // ToggleGroup: independent toggle buttons in one role="group".
    Alpine.data("lilyToggleGroup", (pressed = []) => ({
        pressed: [...pressed],
        isPressed(id) {
            return this.pressed.includes(id);
        },
        toggleItem(id) {
            this.pressed = this.isPressed(id)
                ? this.pressed.filter((p) => p !== id)
                : [...this.pressed, id];
        },
        item(id) {
            return {
                type: "button",
                ":aria-pressed"() {
                    return String(this.isPressed(id));
                },
                "@click"() {
                    this.toggleItem(id);
                },
            };
        },
    }));

    // Tabs: TabBar + TabBarButton + TabPanel with automatic activation,
    // roving tabindex and Arrow / Home / End keys (APG tabs pattern).
    Alpine.data("lilyTabs", (selected = "") => ({
        selected,
        tabIds() {
            return Array.from(this.$el.querySelectorAll('[role="tab"]')).map((t) => t.dataset.tab);
        },
        tablist: {
            // The rules of attachTabs in shared/widget-keys.ts (tasks.md P50-T25): the arrows swap in right-to-left, Up
            // and Down move when aria-orientation is vertical, and a disabled tab is passed over.
            "@keydown"(event) {
                if (event.isComposing || event.altKey || event.ctrlKey || event.metaKey) return;
                const root = event.currentTarget;
                const tabs = Array.from(root.querySelectorAll('[role="tab"]')).filter(
                    (t) => !t.disabled && t.getAttribute("aria-disabled") !== "true",
                );
                const index = tabs.indexOf(document.activeElement);
                if (index < 0) return;
                const vertical = root.getAttribute("aria-orientation") === "vertical";
                const rtl = getComputedStyle(root).direction === "rtl";
                const forward = vertical ? "ArrowDown" : rtl ? "ArrowLeft" : "ArrowRight";
                const back = vertical ? "ArrowUp" : rtl ? "ArrowRight" : "ArrowLeft";
                let next = -1;
                if (event.key === forward) next = (index + 1) % tabs.length;
                else if (event.key === back) next = index > 0 ? index - 1 : tabs.length - 1;
                else if (event.key === "Home") next = 0;
                else if (event.key === "End") next = tabs.length - 1;
                if (next < 0) return;
                event.preventDefault();
                tabs[next].focus();
                this.selected = tabs[next].dataset.tab;
            },
        },
        tab(id) {
            return {
                role: "tab",
                type: "button",
                "data-tab": id,
                ":id"() {
                    return `${id}-tab`;
                },
                ":aria-controls"() {
                    return `${id}-panel`;
                },
                ":aria-selected"() {
                    return String(this.selected === id);
                },
                ":tabindex"() {
                    return this.selected === id ? "0" : "-1";
                },
                "@click"() {
                    this.selected = id;
                },
            };
        },
        panel(id) {
            return {
                role: "tabpanel",
                tabindex: "0",
                ":id"() {
                    return `${id}-panel`;
                },
                ":aria-labelledby"() {
                    return `${id}-tab`;
                },
                ":data-selected"() {
                    return String(this.selected === id);
                },
                ":hidden"() {
                    return this.selected !== id;
                },
            };
        },
    }));

    // Whether an open popover inside the dialog takes this Escape (tasks.md P76-T4a): the browser closes a
    // popover="auto" popup on Escape, so the dialog stays open and a second Escape closes it. Where the browser has
    // no Popover API (jsdom) nothing can be popover-open, and `:popover-open` does not parse.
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

    // Dialog: native <dialog>; showModal() where the browser has it. `dismissible` false leaves it open on Escape and
    // the native cancel request, for a mandatory action; the page closes it by setting `open` (tasks.md P85-T20).
    Alpine.data("lilyDialog", (open = false, dismissible = true) => ({
        open,
        dismissible,
        init() {
            this.$watch("open", (value) => this.sync(value));
            if (open) this.$nextTick(() => this.sync(true));
        },
        destroy() {
            if (this.$refs.dialog) popModal(this.$refs.dialog);
        },
        sync(value) {
            const dialog = this.$refs.dialog;
            if (!dialog) return;
            if (value && !dialog.open) {
                const native = typeof dialog.showModal === "function";
                native ? dialog.showModal() : dialog.setAttribute("open", "");
                // One stack for every modal: the ones beneath are inert, and without showModal the page behind is
                // inert and aria-hidden until the last such modal closes (tasks.md P96-T31).
                pushModal(dialog, native);
            } else if (!value) {
                popModal(dialog);
                if (dialog.open)
                    typeof dialog.close === "function"
                        ? dialog.close()
                        : dialog.removeAttribute("open");
            }
        },
        trigger: {
            type: "button",
            "aria-haspopup": "dialog",
            "@click"() {
                this.open = true;
            },
        },
        dialog: {
            "x-ref": "dialog",
            // data-close-on-backdrop and data-return-focus="id" (tasks.md P85-T16).
            "x-init"() {
                attachDialogAttributes(this.$el, () => {
                    if (this.dismissible) this.open = false;
                });
            },
            "aria-modal": "true",
            // close() queues the close event: a dialog opened again before it arrives is open, and stays so (P85-T20).
            "@close"(event) {
                if (!event.currentTarget.open) this.open = false;
            },
            "@cancel"(event) {
                if (!this.dismissible) event.preventDefault();
                else this.open = false;
            },
            "@keydown.escape"(event) {
                if (event.defaultPrevented || popupTakesEscape(event.currentTarget)) return;
                if (!this.dismissible) event.preventDefault();
                else this.open = false;
            },
        },
        closer: {
            type: "button",
            "@click"() {
                this.open = false;
            },
        },
    }));
    // Dismissible: a banner the user can close. Hides with `hidden` (never an
    // inline style) and emits a bubbling `close` event.
    Alpine.data("lilyDismissible", (open = true) => ({
        open,
        root: {
            ":hidden"() {
                return !this.open;
            },
        },
        dismiss: {
            type: "button",
            "@click"() {
                this.open = false;
                this.$dispatch("close");
            },
        },
    }));

    // Accordion: trigger / region pairs by id; one open at a time unless `multiple`.
    Alpine.data("lilyAccordion", (multiple = false, open = []) => ({
        open: [...open],
        isOpen(id) {
            return this.open.includes(id);
        },
        toggle(id) {
            if (this.isOpen(id)) this.open = this.open.filter((o) => o !== id);
            else this.open = multiple ? [...this.open, id] : [id];
        },
        trigger(id) {
            return {
                type: "button",
                ":id"() {
                    return `${id}-trigger`;
                },
                ":aria-controls"() {
                    return `${id}-panel`;
                },
                ":aria-expanded"() {
                    return String(this.isOpen(id));
                },
                "@click"() {
                    this.toggle(id);
                },
            };
        },
        panel(id) {
            return {
                role: "region",
                ":id"() {
                    return `${id}-panel`;
                },
                ":aria-labelledby"() {
                    return `${id}-trigger`;
                },
                ":hidden"() {
                    return !this.isOpen(id);
                },
            };
        },
    }));

    // CheckboxAccordion: a real checkbox is the disclosure control.
    Alpine.data("lilyCheckboxAccordion", (checked = false) => ({
        checked,
        init() {
            const box = this.$el.querySelector(":scope > .accordion-checkbox-input");
            if (!box) return;
            box.defaultChecked = checked;
            this._stopReset = watchAccordionReset(box, () => {
                this.checked = box.checked;
            });
        },
        destroy() {
            this._stopReset?.();
        },
        input: {
            // The :checked binding would update defaultChecked as well,
            // changing the starting point of a click immediately after reset.
            "x-effect"() {
                this.$el.checked = this.checked;
                this._stopReset?.sync();
            },
            ":aria-expanded"() {
                return String(this.checked);
            },
            "@change"() {
                this.checked = this.$el.checked;
            },
        },
        panel: {
            ":hidden"() {
                const panel = this.$el;
                if (!this.checked && panel.contains(panel.getRootNode().activeElement))
                    panel.parentElement
                        .querySelector(":scope > .accordion-checkbox-input")
                        ?.focus();
                return !this.checked;
            },
        },
    }));

    // HoverCard: opens on hover or focus within, stays open while the pointer
    // is over the card (it is inside the root), Escape dismisses (WCAG 1.4.13).
    Alpine.data("lilyHoverCard", () => ({
        open: false,
        root: {
            ":data-open"() {
                return String(this.open);
            },
            "@mouseenter"() {
                this.open = true;
            },
            "@mouseleave"() {
                this.open = false;
            },
            "@focusin"() {
                this.open = true;
            },
            "@focusout"(event) {
                if (!this.$el.contains(event.relatedTarget)) this.open = false;
            },
            "@keydown.escape"() {
                this.open = false;
            },
        },
        card: {
            ...manualPopover((o) => o.open),
        },
    }));
    // Modal surface (tasks.md P18-T6): drawer, sheet and slide-out drawer are a
    // <dialog> opened with showModal(), so the browser traps Tab, makes the page
    // inert and puts the panel in the top layer. Where showModal is missing
    // (jsdom) it falls back to the open attribute. Focus moves in on open and
    // returns to the opener on close; Escape, the native cancel event and a
    // native close (form method="dialog") all set `open` to false.
    Alpine.data("lilyModalSurface", (open = false) => ({
        open,
        opener: null,
        init() {
            this.$watch("open", (value) => this.sync(value));
            if (open) this.$nextTick(() => this.sync(true));
        },
        sync(value) {
            const dialog = this.$refs.surface;
            if (!dialog) return;
            if (value && !dialog.open) {
                this.opener = document.activeElement;
                typeof dialog.showModal === "function"
                    ? dialog.showModal()
                    : dialog.setAttribute("open", "");
                if (!dialog.contains(document.activeElement)) {
                    (dialog.querySelector(FOCUSABLE) || dialog).focus();
                }
            } else if (!value && dialog.open) {
                // Only when focus is with this surface: when another dialog is on top and holds focus, closing the
                // one beneath leaves focus there (tasks.md P85-T20).
                const active = document.activeElement;
                const hadFocus = !active || active === document.body || dialog.contains(active);
                typeof dialog.close === "function"
                    ? dialog.close()
                    : dialog.removeAttribute("open");
                const back = this.opener || this.$refs.trigger;
                this.opener = null;
                if (back && back !== document.body && back.isConnected && hadFocus) back.focus();
            }
        },
        trigger: {
            type: "button",
            "x-ref": "trigger",
            "aria-haspopup": "dialog",
            ":aria-expanded"() {
                return String(this.open);
            },
            "@click"() {
                this.open = true;
            },
        },
        surface: {
            "x-ref": "surface",
            // data-close-on-backdrop and data-return-focus="id" (tasks.md P85-T16).
            "x-init"() {
                attachDialogAttributes(this.$el, () => {
                    this.open = false;
                });
            },
            "aria-modal": "true",
            ":data-open"() {
                return String(this.open);
            },
            "@close"(event) {
                if (!event.currentTarget.open) this.open = false;
            },
            "@cancel.prevent"() {
                this.open = false;
            },
            // An Escape something inside has handled leaves the surface open (tasks.md P50-T25).
            "@keydown.escape"(event) {
                if (event.defaultPrevented || popupTakesEscape(event.currentTarget)) return;
                event.preventDefault();
                this.open = false;
            },
        },
        closer: {
            type: "button",
            "@click"() {
                this.open = false;
            },
        },
    }));
    // Overlay: a dialog-role surface (popup; overlay-container uses `container`)
    // opened by a trigger. Focus moves in on open and returns to the trigger on
    // close; Escape closes. `container` is the backdrop form (overlay-container).
    Alpine.data("lilyOverlay", (open = false) => ({
        open,
        init() {
            this.$watch("open", (value) => {
                if (value) this.$nextTick(() => this.focusIn());
            });
        },
        focusIn() {
            const surface = this.$refs.surface;
            if (!surface) return;
            const first = surface.querySelector(FOCUSABLE);
            (first || surface).focus();
        },
        close() {
            this.open = false;
            this.$refs.trigger?.focus();
        },
        trigger: {
            type: "button",
            "x-ref": "trigger",
            "aria-haspopup": "dialog",
            ":aria-expanded"() {
                return String(this.open);
            },
            "@click"() {
                this.open = !this.open;
            },
        },
        surface: {
            "x-ref": "surface",
            ":data-open"() {
                return String(this.open);
            },
            ":hidden"() {
                return !this.open;
            },
            "@keydown.escape"() {
                if (this.open) this.close();
            },
        },
        closer: {
            type: "button",
            "@click"() {
                this.close();
            },
        },
        container: {
            role: "presentation",
            ":data-open"() {
                return String(this.open);
            },
            ":aria-hidden"() {
                return String(!this.open);
            },
            ":hidden"() {
                return !this.open;
            },
            "@click"(event) {
                if (event.target === this.$el) this.$dispatch("overlay-close");
            },
        },
    }));

    // Confirm: a non-modal alertdialog with confirm and cancel. Emits the
    // bubbling `lily:confirm` / `lily:cancel` events and closes; Escape cancels.
    Alpine.data("lilyConfirm", (open = false) => ({
        open,
        root: {
            ...manualPopover((o) => o.open),
            "@keydown.escape"() {
                if (this.open) this.cancel();
            },
        },
        trigger: {
            type: "button",
            "aria-haspopup": "dialog",
            ":aria-expanded"() {
                return String(this.open);
            },
            "@click"() {
                this.open = !this.open;
            },
        },
        confirm() {
            this.open = false;
            this.$dispatch("lily:confirm");
        },
        cancel() {
            this.open = false;
            this.$dispatch("lily:cancel");
        },
        confirmButton: {
            type: "button",
            "@click"() {
                this.confirm();
            },
        },
        cancelButton: {
            type: "button",
            "@click"() {
                this.cancel();
            },
        },
    }));
    // Menu / MenuBar: an always-visible menu with roving tabindex. Vertical
    // for role="menu", horizontal for role="menubar"; arrows wrap, Home/End jump.
    Alpine.data("lilyMenu", (orientation = "vertical") => ({
        current: "",
        ids() {
            // $root, not $el: this runs while an item evaluates its own :tabindex.
            return Array.from(this.$root.querySelectorAll(MENU_ITEMS)).map((i) => i.dataset.item);
        },
        menu: {
            "x-init"() {
                this._detachMenu = attachMenu(this.$el, orientation);
            },
        },
        destroy() {
            this._detachMenu?.();
        },
        item(id) {
            return {
                role: "menuitem",
                "data-item": id,
                ":tabindex"() {
                    return (this.current || this.ids()[0]) === id ? "0" : "-1";
                },
                "@focus"() {
                    if (this.$el.getAttribute("aria-disabled") !== "true") this.current = id;
                },
            };
        },
    }));

    // DropdownMenu: a trigger opening a role="menu" popup (also the split-button
    // menu and the action-group overflow). Focus moves to the first item on
    // open and back to the trigger on close; Escape and a selection close,
    // Tab and an outside click close without moving focus.
    //
    // The popup is popover="auto" (tasks.md P18-T11), as in lilyPopover: the
    // trigger names it with command="toggle-popover" commandfor (and
    // popovertarget), so the browser opens it and light-dismisses it with no
    // script, and the `toggle` event keeps `open` in step. Where the Popover
    // API is missing the popup falls back to `hidden` and the trigger and an
    // outside click toggle it. The arrow-key focus code has no native
    // equivalent and stays.
    Alpine.data("lilyDropdownMenu", (open = false) => ({
        open,
        // Where focus goes when the menu opens (tasks.md P85-T8, APG menu button): "first" is the checked item, or
        // else the first; ArrowUp opens on the last; a pointer opening focuses the menu itself.
        openFocus: "first",
        init() {
            this.$nextTick(() => this.sync());
            this.$watch("open", (value) => {
                this.sync();
                if (value) this.$nextTick(() => this.focusOnOpen());
            });
            // Fallback only: with the Popover API the browser light-dismisses.
            this.outside = closeOnOutsideClick(
                this,
                () => this.$root,
                () => !this.native(),
            );
        },
        destroy() {
            this.outside?.();
        },
        native: popoverNative,
        sync() {
            syncPopover(this.$refs.menu, this.open, this.native());
        },
        items() {
            return this.$refs.menu ? ownItems(this.$refs.menu) : [];
        },
        focusOnOpen() {
            const items = this.items();
            const target =
                this.openFocus === "menu" || items.length === 0
                    ? this.$refs.menu
                    : this.openFocus === "last"
                      ? items[items.length - 1]
                      : // data-initial-focus="first" on the popup: always the first item (tasks.md P85-T8).
                        (this.$refs.menu.dataset.initialFocus !== "first" &&
                            items.find((item) => item.getAttribute("aria-checked") === "true")) ||
                        items[0];
            target?.focus();
            this.openFocus = "first";
        },
        // Focus goes back to the trigger only while it is in the menu (APG menu button): focus an item's action moved
        // elsewhere, such as a dialog it opened, stays there (tasks.md P96-T26, P96-T35).
        close(returnFocus = true) {
            const menu = this.$refs.menu;
            const inside = menu?.contains(currentFocus(menu));
            this.open = false;
            if (returnFocus && inside) this.$refs.trigger?.focus();
        },
        root: {
            ":data-open"() {
                return String(this.open);
            },
        },
        trigger: {
            type: "button",
            "x-ref": "trigger",
            "aria-haspopup": "menu",
            ":aria-expanded"() {
                return String(this.open);
            },
            "@click"(event) {
                // A click from a pointer has a detail of 1 or more; Enter and Space give 0 (tasks.md P85-T8).
                if (event.detail > 0) this.openFocus = "menu";
                // With the Popover API the browser toggles the popup (command / popovertarget).
                if (!event.defaultPrevented && !this.native()) this.open = !this.open;
            },
            "@keydown"(event) {
                if (handledOrComposing(event) || event.altKey || event.ctrlKey || event.metaKey)
                    return;
                if (event.key === "Enter" || event.key === " ") this.openFocus = "first";
                else if (event.key === "ArrowDown" || event.key === "ArrowUp") {
                    event.preventDefault();
                    this.openFocus = event.key === "ArrowDown" ? "first" : "last";
                    // The trigger as the source is the popup's anchor, as a click makes it, for CSS anchor positioning.
                    if (!this.open && this.native())
                        this.$refs.menu.showPopover({ source: this.$refs.trigger });
                    this.open = true;
                }
            },
        },
        menu: {
            role: "menu",
            "x-ref": "menu",
            // A pointer opening focuses the menu itself, which is not a tab stop (tasks.md P85-T8).
            tabindex: "-1",
            ":popover"() {
                return this.native() ? "auto" : false;
            },
            ":hidden"() {
                return !this.native() && !this.open;
            },
            "@toggle"(event) {
                this.open = event.newState === "open";
            },
            "@keydown"(event) {
                // Escape is handled here, so a dialog or drawer around the menu stays open (tasks.md P76-T4). Tab closes the
                // menu too, and the browser's own Tab goes on from what opened it (tasks.md P87-T16).
                const close = () => this.close();
                popupMenuKeydown(event, this.$refs.menu, close, close);
            },
            "@click"(event) {
                if (choseItem(event, this.$refs.menu)) this.close();
            },
        },
        item: {
            role: "menuitem",
            tabindex: "-1",
        },
    }));

    // ContextMenu: opens on the right button, or the ContextMenu key / Shift+F10
    // on the focusable target. The pointer position is exposed as the CSS
    // custom properties --context-menu-x / --context-menu-y.
    //
    // The menu is popover="auto" (tasks.md P18-T11): opening shows it with
    // showPopover(), in the top layer, and the browser closes it on Escape and
    // on a click outside; the `toggle` event keeps `open` in step. Where the
    // Popover API is missing it falls back to `hidden` and an outside click.
    Alpine.data("lilyContextMenu", () => ({
        open: false,
        x: 0,
        y: 0,
        init() {
            this.$nextTick(() => this.sync());
            this.$watch("open", (value) => {
                this.sync();
                // A right-click's own release does not close the menu it opened (macOS fires contextmenu on the press;
                // tasks.md P75-T1). Watched only while the menu is open.
                this.stopReleaseWatch?.();
                this.stopReleaseWatch =
                    value && this.$refs.menu
                        ? keepOpenThroughOpeningRelease(this.$refs.menu)
                        : null;
                // With nothing usable the menu itself takes focus (tasks.md P85-T17).
                if (value) this.$nextTick(() => (this.items()[0] ?? this.$refs.menu)?.focus());
            });
            // Fallback only: with the Popover API the browser light-dismisses.
            this.outside = closeOnOutsideClick(
                this,
                () => this.$refs.menu,
                () => !this.native(),
            );
        },
        destroy() {
            this.outside?.();
            this.stopReleaseWatch?.();
        },
        native: popoverNative,
        sync() {
            syncPopover(this.$refs.menu, this.open, this.native());
        },
        items() {
            return this.$refs.menu ? ownItems(this.$refs.menu) : [];
        },
        close(returnFocus = true) {
            const menu = this.$refs.menu;
            const inside = menu?.contains(currentFocus(menu));
            this.open = false;
            if (returnFocus && inside) this.$refs.target?.focus();
        },
        target: {
            "x-ref": "target",
            "@contextmenu.prevent"(event) {
                this.x = event.clientX;
                this.y = event.clientY;
                this.open = true;
            },
            "@keydown"(event) {
                if (handledOrComposing(event) || event.altKey || event.ctrlKey || event.metaKey)
                    return;
                if (event.key === "ContextMenu" || (event.key === "F10" && event.shiftKey)) {
                    event.preventDefault();
                    const box = this.$el.getBoundingClientRect();
                    this.x = box.left;
                    this.y = box.bottom;
                    this.open = true;
                }
            },
        },
        menu: {
            role: "menu",
            "x-ref": "menu",
            // Not a tab stop, but focusable: it takes focus when no item can be used (tasks.md P85-T17).
            tabindex: "-1",
            ":popover"() {
                return this.native() ? "auto" : false;
            },
            ":hidden"() {
                return !this.native() && !this.open;
            },
            "@toggle"(event) {
                this.open = event.newState === "open";
            },
            ":style"() {
                return { "--context-menu-x": `${this.x}px`, "--context-menu-y": `${this.y}px` };
            },
            "@keydown"(event) {
                // Escape is handled here, so a dialog or drawer around the menu stays open (tasks.md P76-T4). Tab closes the
                // menu too, and the browser's own Tab goes on from what opened it (tasks.md P87-T16).
                const close = () => this.close();
                popupMenuKeydown(event, this.$refs.menu, close, close);
            },
            "@click"(event) {
                if (choseItem(event, this.$refs.menu)) this.close();
            },
        },
        item: {
            role: "menuitem",
            tabindex: "-1",
        },
    }));

    // Listbox: role="listbox" of role="option" items with roving focus
    // (arrows wrap, Home/End jump) and selection (single or multiple).
    Alpine.data("lilyListbox", (multiple = false, selected = []) => ({
        multiple,
        selected: [].concat(selected).filter((s) => s !== ""),
        current: "",
        ids() {
            // $root, not $el: this runs while an option evaluates its own :tabindex.
            return Array.from(this.$root.querySelectorAll('[role="option"]')).map(
                (o) => o.dataset.option,
            );
        },
        isSelected(id) {
            return this.selected.includes(id);
        },
        choose(id) {
            if (!this.multiple) this.selected = [id];
            else
                this.selected = this.isSelected(id)
                    ? this.selected.filter((s) => s !== id)
                    : [...this.selected, id];
            this.$dispatch("lily:select", { selected: [...this.selected] });
        },
        listbox: {
            role: "listbox",
            ":aria-multiselectable"() {
                return this.multiple ? "true" : null;
            },
            "@keydown"(event) {
                // Alt, Ctrl and Meta arrows are the browser's, Back and Forward among them (tasks.md P69-T2).
                if (event.altKey || event.ctrlKey || event.metaKey) return;
                if (event.defaultPrevented || event.isComposing || event.keyCode === 229) return;
                const options = Array.from(this.$el.querySelectorAll('[role="option"]'));
                const target = menuTarget(
                    event.key,
                    options,
                    options.indexOf(document.activeElement),
                    false,
                );
                if (!target) return;
                event.preventDefault();
                target.focus();
            },
        },
        option(id) {
            return {
                role: "option",
                "data-option": id,
                ":aria-selected"() {
                    return String(this.isSelected(id));
                },
                ":tabindex"() {
                    return (this.current || this.selected[0] || this.ids()[0]) === id ? "0" : "-1";
                },
                "@focus"() {
                    this.current = id;
                },
                "@click"() {
                    this.choose(id);
                },
                "@keydown"(event) {
                    if (event.key !== "Enter" && event.key !== " ") return;
                    if (event.altKey || event.ctrlKey || event.metaKey) return;
                    if (event.defaultPrevented || event.isComposing || event.keyCode === 229)
                        return;
                    event.preventDefault();
                    this.choose(id);
                },
            };
        },
    }));

    // SegmentGroup: a role="radiogroup" of role="radio" buttons. Arrow keys move
    // focus and select (APG radio group); one segment is in the tab order.
    Alpine.data("lilySegmentGroup", (selected = "") => ({
        selected,
        ids() {
            return Array.from(this.$root.querySelectorAll('[role="radio"]')).map(
                (r) => r.dataset.segment,
            );
        },
        group: {
            "@keydown"(event) {
                // Alt, Ctrl and Meta arrows are the browser's, Back and Forward among them (tasks.md P69-T2).
                if (event.altKey || event.ctrlKey || event.metaKey) return;
                const items = Array.from(this.$el.querySelectorAll('[role="radio"]'));
                const from = items.indexOf(document.activeElement);
                if (from < 0) return;
                const next = rovingIndex(event.key, from, items.length);
                if (next < 0) return;
                const target = items[next];
                event.preventDefault();
                target.focus();
                this.selected = target.dataset.segment;
                this.$dispatch("lily:select", { selected: this.selected });
            },
        },
        segment(id) {
            return {
                role: "radio",
                type: "button",
                "data-segment": id,
                ":aria-checked"() {
                    return String(this.selected === id);
                },
                ":tabindex"() {
                    return (this.selected || this.ids()[0]) === id ? "0" : "-1";
                },
                "@click"() {
                    this.selected = id;
                    this.$dispatch("lily:select", { selected: id });
                },
            };
        },
    }));

    // Autosuggest: a text input (role="combobox") proposing the consumer's
    // suggestions in a role="listbox". The consumer listens for lily:input (or
    // the input's own input event) and renders role="option" items into the
    // x-ref="list" element; a MutationObserver keeps the open state, the
    // option ids and the highlight in step. Choosing writes the option's
    // data-value (else its text) into the input and dispatches lily:select.
    Alpine.data("lilyAutosuggest", (value = "") => ({
        value,
        wanted: false,
        active: -1,
        activeValue: undefined,
        count: 0,
        get open() {
            return this.wanted && this.count > 0;
        },
        init() {
            const list = this.$refs.list;
            const input = this.$root.querySelector('input[x-bind="input"]');
            if (input) input.defaultValue = value;
            this.trackReset = () => {
                if (input?.form && (this.wanted || this.value !== value)) {
                    this.stopReset ??= afterFieldReset(
                        input,
                        () => {
                            this.value = value;
                            this.close();
                        },
                        input,
                    );
                } else {
                    this.stopReset?.();
                    this.stopReset = undefined;
                }
            };
            this.refresh();
            this.observer = new MutationObserver(() => this.refresh());
            this.observer.observe(list, {
                childList: true,
                subtree: true,
                characterData: true,
                attributes: true,
                attributeFilter: ["role", "data-value"],
            });
        },
        destroy() {
            this.observer?.disconnect();
            this.stopReset?.();
        },
        options() {
            return Array.from(this.$refs.list.querySelectorAll('[role="option"]'));
        },
        optionValue(el) {
            return el.getAttribute("data-value") ?? el.textContent.trim();
        },
        refresh() {
            const options = this.options();
            this.count = options.length;
            this.active = options.findIndex((el) => this.optionValue(el) === this.activeValue);
            if (this.active < 0) this.activeValue = undefined;
            this.mark();
        },
        mark() {
            const list = this.$refs.list;
            this.trackReset();
            this.options().forEach((el, i) => {
                if (!el.id) {
                    let n = i;
                    while (document.getElementById(`${list.id}-option-${n}`)) n++;
                    el.id = `${list.id}-option-${n}`;
                }
                el.setAttribute("aria-selected", String(this.open && i === this.active));
            });
        },
        move(active) {
            this.active = active;
            this.activeValue = active < 0 ? undefined : this.optionValue(this.options()[active]);
            this.wanted = true;
            this.mark();
        },
        close() {
            this.wanted = false;
            this.active = -1;
            this.activeValue = undefined;
            this.mark();
        },
        choose(el) {
            this.stopReset?.takeReset();
            const chosen = this.optionValue(el);
            this.value = chosen;
            this.close();
            this.$dispatch("lily:select", { value: chosen });
        },
        input: {
            role: "combobox",
            autocomplete: "off",
            "aria-autocomplete": "list",
            ":aria-expanded"() {
                return String(this.open);
            },
            ":aria-activedescendant"() {
                return this.open && this.active >= 0
                    ? (this.options()[this.active]?.id ?? null)
                    : null;
            },
            ":value"() {
                return this.value;
            },
            "@input"(event) {
                this.value = event.target.value;
                this.wanted = true;
                this.active = -1;
                this.activeValue = undefined;
                this.mark();
                this.$dispatch("lily:input", { value: this.value });
            },
            "@keydown"(event) {
                this.stopReset?.flush();
                this.refresh();
                const action = autosuggestKey(event, this.count, this.wanted, this.active);
                if (!action) return;
                if (action.kind !== "close" || this.open) event.preventDefault();
                if (action.kind === "close") return this.close();
                if (action.kind === "choose") return this.choose(this.options()[this.active]);
                this.move(action.index);
            },
            "@blur"() {
                this.close();
            },
        },
        listbox: {
            role: "listbox",
            ":hidden"() {
                return !this.open;
            },
            "@mousedown.prevent"() {},
            "@click"(event) {
                const el = event.target.closest('[role="option"]');
                if (el) this.choose(el);
            },
        },
    }));

    // Combobox: a text input driving a role="listbox" popup. The input keeps
    // DOM focus; the highlighted option is aria-activedescendant. Options are
    // filtered by the typed text (case-insensitive substring); ArrowDown/Up
    // move (wrapping), Enter chooses, Escape closes, an outside click closes.
    // With a name, a hidden input bound with x-bind="field" sends `selected`, the chosen option's data-value (else its
    // text), never the words typed; typing clears it, and a form reset puts the text and the selection back (P96-T45).
    Alpine.data("lilyCombobox", (value = "", open = false, selected = "") => ({
        value,
        open,
        selected,
        active: "",
        init() {
            this.outside = closeOnOutsideClick(this, () => this.$root);
            const input = this.$root.querySelector('input[x-bind="input"]');
            const field = this.$root.querySelector('input[type="hidden"][x-bind="field"]');
            if (!input) return;
            input.defaultValue = value;
            this.restore = () => {
                // A same-task arrow must see the restored filter before
                // Alpine updates the options' hidden bindings.
                if (this.value !== value) {
                    this.value = value;
                    for (const option of this.$root.querySelectorAll('[role="option"][x-bind]'))
                        option.hidden = !this.matches(option);
                }
                this.selected = selected;
                this.open = false;
                this.active = "";
                this.trackReset();
            };
            // Follow the live form owner only while a reset could change state.
            this.trackReset = () => {
                const owner = field ?? input;
                if (
                    owner.form &&
                    (this.open || this.value !== value || this.selected !== selected)
                ) {
                    this.stopReset ??= afterFieldReset(owner, this.restore, input);
                } else {
                    this.stopReset?.();
                    this.stopReset = undefined;
                }
            };
            this.$watch("open", this.trackReset);
            this.trackReset();
        },
        destroy() {
            this.outside?.();
            this.stopReset?.();
        },
        field: {
            ":value"() {
                return this.selected;
            },
        },
        visible() {
            return Array.from(this.$root.querySelectorAll('[role="option"]')).filter(
                (o) => !o.hidden,
            );
        },
        matches(el) {
            return !this.value || el.textContent.toLowerCase().includes(this.value.toLowerCase());
        },
        choose(el) {
            this.stopReset?.takeReset();
            this.value = el.textContent.trim();
            this.selected = el.dataset.value ?? this.value;
            this.open = false;
            this.active = "";
            this.trackReset?.();
            this.$dispatch("lily:select", { value: this.value });
        },
        root: {
            ":data-open"() {
                return String(this.open);
            },
        },
        input: {
            role: "combobox",
            autocomplete: "off",
            "aria-autocomplete": "list",
            ":aria-expanded"() {
                return String(this.open);
            },
            ":aria-activedescendant"() {
                return this.open && this.active ? this.active : null;
            },
            ":value"() {
                return this.value;
            },
            "@input"(event) {
                this.value = event.target.value;
                this.selected = "";
                this.open = true;
                this.active = "";
                this.trackReset?.();
            },
            "@keydown"(event) {
                if (
                    event.defaultPrevented ||
                    event.isComposing ||
                    event.keyCode === 229 ||
                    event.ctrlKey ||
                    event.metaKey
                )
                    return;
                // Alt means something only with ArrowDown and ArrowUp (APG; tasks.md P69-T2).
                if (event.altKey && event.key !== "ArrowDown" && event.key !== "ArrowUp") return;
                this.stopReset?.flush();
                const close = () => {
                    event.preventDefault();
                    this.open = false;
                    this.active = "";
                };
                const options = this.visible().filter(
                    (o) => o.getAttribute("aria-disabled") !== "true",
                );
                if (event.key === "Escape") {
                    if (this.open) close();
                    return;
                }
                if (event.key === "Enter") {
                    const el = options.find((o) => o.id === this.active);
                    if (this.open && el) {
                        event.preventDefault();
                        this.choose(el);
                    }
                    return;
                }
                if (event.altKey && event.key === "ArrowUp") {
                    if (this.open) close();
                    return;
                }
                if (event.altKey && event.key === "ArrowDown") {
                    if (this.open || !options.length) return;
                    event.preventDefault();
                    this.open = true;
                    this.trackReset?.();
                    return;
                }
                const arrow = event.key === "ArrowDown" || event.key === "ArrowUp";
                const jump = this.open && (event.key === "Home" || event.key === "End");
                if ((!arrow && !jump) || !options.length) return;
                event.preventDefault();
                const target = !this.open
                    ? options[event.key === "ArrowDown" ? 0 : options.length - 1]
                    : menuTarget(
                          event.key,
                          options,
                          options.findIndex((o) => o.id === this.active),
                          false,
                      );
                this.open = true;
                this.trackReset?.();
                this.active = target.id;
                target.scrollIntoView?.({ block: "nearest" });
            },
            "@blur"() {
                this.open = false;
                this.active = "";
            },
        },
        listbox: {
            role: "listbox",
            ...manualPopover((o) => o.open),
        },
        option(id) {
            return {
                role: "option",
                id,
                ":hidden"() {
                    return !this.matches(this.$el);
                },
                ":aria-selected"() {
                    return String(this.active === id);
                },
                ":data-active"() {
                    return String(this.active === id);
                },
                "@mousedown.prevent"() {},
                "@click"() {
                    this.choose(this.$el);
                },
            };
        },
    }));

    // Command: a role="search" palette. A search input filters the role="option"
    // results (case-insensitive substring); arrows move the active result
    // (aria-activedescendant, wrapping) and Enter activates it with a click.
    Alpine.data("lilyCommand", (value = "") => ({
        value,
        active: "",
        visible() {
            return Array.from(this.$root.querySelectorAll('[role="option"]')).filter(
                (o) => !o.hidden,
            );
        },
        matches(el) {
            return !this.value || el.textContent.toLowerCase().includes(this.value.toLowerCase());
        },
        input: {
            ":aria-activedescendant"() {
                return this.active || null;
            },
            ":value"() {
                return this.value;
            },
            "@input"(event) {
                this.value = event.target.value;
                this.active = "";
            },
            "@keydown"(event) {
                // Alt, Ctrl and Meta arrows are the browser's, Back and Forward among them (tasks.md P69-T2).
                if (event.altKey || event.ctrlKey || event.metaKey) return;
                if (event.defaultPrevented || event.isComposing || event.keyCode === 229) return;
                const options = this.visible().filter(
                    (o) => o.getAttribute("aria-disabled") !== "true",
                );
                if (!options.length) return;
                const index = options.findIndex((o) => o.id === this.active);
                const arrow = event.key === "ArrowDown" || event.key === "ArrowUp";
                if (arrow || (index >= 0 && (event.key === "Home" || event.key === "End"))) {
                    event.preventDefault();
                    const target = menuTarget(event.key, options, index, false);
                    this.active = target.id;
                    target.scrollIntoView?.({ block: "nearest" });
                } else if (index >= 0 && event.key === "Enter") {
                    event.preventDefault();
                    options[index].click();
                } else if (index >= 0 && event.key === "Escape") {
                    event.preventDefault();
                    this.active = "";
                }
            },
        },
        option(id) {
            return {
                role: "option",
                id,
                ":hidden"() {
                    return !this.matches(this.$el);
                },
                ":aria-selected"() {
                    return String(this.active === id);
                },
                ":data-active"() {
                    return String(this.active === id);
                },
            };
        },
    }));

    // Tree (tree-nav, tree-menu, file-tree): a role="tree" with roving tabindex
    // and the APG keys. `wrap` makes the arrows wrap (tree-menu); the others stop
    // at the ends.
    Alpine.data("lilyTree", (wrap = false, expanded = []) => ({
        ...treeCore({ wrap, expanded }),
    }));

    // TreeSelect / Cascader: a role="combobox" trigger and a panel
    // with a tree. Opening moves focus into the tree; Escape returns it to the
    // trigger; choosing a leaf sets the selection and (single mode) closes.
    // `exclusive` opens one branch per level, which is the cascader.
    let treePopupCount = 0;
    const popupTree = (name, exclusive) =>
        Alpine.data(name, (multiple = false, expanded = []) => ({
            ...treeCore({ exclusive, expanded }),
            multiple,
            open: false,
            popupId: `tree-popup-${++treePopupCount}`,
            init() {
                this.$watch("open", (value) => {
                    if (value)
                        this.$nextTick(() => {
                            if (!this.open) return;
                            const visible = this.visibleItems();
                            let target = this.itemFor(this.selected[0]);
                            while (target && !visible.includes(target)) target = parentOf(target);
                            this.focusItem(target ?? visible[0]);
                        });
                });
                this.outside = closeOnOutsideClick(this, () => this.$root);
            },
            destroy() {
                this.outside?.();
            },
            choose(id) {
                if (this.multiple) {
                    this.selected = this.selected.includes(id)
                        ? this.selected.filter((s) => s !== id)
                        : [...this.selected, id];
                } else {
                    this.selected = [id];
                    this.open = false;
                    this.$refs.trigger?.focus();
                }
                this.$dispatch("lily:select", {
                    selected: [...this.selected],
                    path: this.pathOf(id),
                });
            },
            root: {
                ":data-multiple"() {
                    return this.multiple ? "true" : null;
                },
                "@keydown.escape"(event) {
                    if (
                        !this.open ||
                        handledOrComposing(event) ||
                        event.altKey ||
                        event.ctrlKey ||
                        event.metaKey
                    )
                        return;
                    event.preventDefault();
                    this.open = false;
                    this.$refs.trigger?.focus();
                },
            },
            trigger: {
                type: "button",
                role: "combobox",
                "aria-haspopup": "tree",
                "x-ref": "trigger",
                ":aria-expanded"() {
                    return String(this.open);
                },
                ":aria-controls"() {
                    return this.popupId;
                },
                "@click"() {
                    this.open = !this.open;
                },
                "@keydown.arrow-down"(event) {
                    if (handledOrComposing(event) || event.altKey || event.ctrlKey || event.metaKey)
                        return;
                    event.preventDefault();
                    this.open = true;
                },
            },
            panel: {
                ...manualPopover((o) => o.open),
                ":id"() {
                    return this.popupId;
                },
            },
            // aria-multiselectable is valid on the tree, not on the combobox root.
            tree: {
                "@keydown"(event) {
                    this.treeKey(event);
                },
                ":aria-multiselectable"() {
                    return this.multiple ? "true" : null;
                },
            },
        }));
    popupTree("lilyTreeSelect", false);
    popupTree("lilyCascader", true);

    // CharacterCounter: a polite status "count / max" (or just count). Give it
    // `forId` to follow a field by id; otherwise set `count` yourself. Exposes
    // data-count, data-max, data-remaining and (only when over) data-over-limit.
    // A counter's root carries the data attributes; inside it the visible count is aria-hidden, and a visually hidden
    // role="status" takes the same text once the count has stopped changing for announceDelay ms, so a run of keystrokes
    // is announced once, as GOV.UK's character count does (spec/detent-lessons, P26-T9).
    const counterText = function () {
        return this.max == null ? String(this.count) : `${this.count} / ${this.max}`;
    };
    const announceCount = function (said) {
        this.announced = this[said];
        this.$watch(said, (next) => {
            clearTimeout(this._announceTimer);
            this._announceTimer = setTimeout(() => (this.announced = next), this.announceDelay);
        });
    };
    const counterShownBind = {
        "aria-hidden": "true",
        "x-text"() {
            return this.counterText;
        },
    };
    const counterStatusBind = {
        role: "status",
        "x-text"() {
            return this.announced;
        },
    };
    const counterBind = {
        ":data-count"() {
            return String(this.count);
        },
        ":data-max"() {
            return this.max == null ? null : String(this.max);
        },
        ":data-remaining"() {
            return this.max == null ? null : String(this.max - this.count);
        },
        ":data-over-limit"() {
            return this.max != null && this.count > this.max ? "" : null;
        },
        ":data-below-threshold"() {
            return this.belowThreshold ? "" : null;
        },
    };

    // The fourth argument (tasks.md P85-T31): { threshold, unit, format }. Below `threshold` the status says nothing; `unit`
    // is what one character is ("utf16", the default, counts as a native maxlength does; "grapheme" counts an emoji as
    // one; "codepoint"); `format` is your words, given { count, max, remaining, over }.
    Alpine.data(
        "lilyCharacterCounter",
        (
            max = null,
            forId = "",
            announceDelay = 1000,
            { threshold = 0, unit = "utf16", format } = {},
        ) => ({
            count: 0,
            max,
            announceDelay,
            announced: "",
            get belowThreshold() {
                return this.count < threshold;
            },
            get counterText() {
                if (!format) return counterText.call(this);
                const measure = {
                    count: this.count,
                    over: this.max != null && this.count > this.max,
                };
                return format(
                    this.max == null
                        ? measure
                        : { ...measure, max: this.max, remaining: this.max - this.count },
                );
            },
            get statusText() {
                return this.belowThreshold ? "" : this.counterText;
            },
            destroy() {
                clearTimeout(this._announceTimer);
            },
            init() {
                const field = forId && document.getElementById(forId);
                if (field) this.count = textLength(field.value, { unit });
                announceCount.call(this, "statusText");
                if (!field) return;
                field.addEventListener("input", () => {
                    this.count = textLength(field.value, { unit });
                });
            },
            counter: counterBind,
            counterShown: counterShownBind,
            counterStatus: counterStatusBind,
        }),
    );

    // A textarea with its own counter, linked by aria-describedby.
    Alpine.data("lilyCountedTextarea", (max = null, value = "", announceDelay = 1000) => ({
        value,
        max,
        announceDelay,
        announced: "",
        get count() {
            return this.value.length;
        },
        get counterText() {
            return counterText.call(this);
        },
        init() {
            announceCount.call(this, "counterText");
        },
        destroy() {
            clearTimeout(this._announceTimer);
        },
        textarea: {
            ":value"() {
                return this.value;
            },
            "@input"(event) {
                this.value = event.target.value;
            },
            ":aria-invalid"() {
                return this.max != null && this.count > this.max ? "true" : null;
            },
        },
        counter: counterBind,
        counterShown: counterShownBind,
        counterStatus: counterStatusBind,
    }));

    // Password field with a show / hide toggle button (aria-pressed).
    Alpine.data("lilyPasswordToggle", (visible = false) => ({
        visible,
        input: {
            ":type"() {
                return this.visible ? "text" : "password";
            },
            autocomplete: "current-password",
            spellcheck: "false",
        },
        toggle: {
            type: "button",
            ":aria-pressed"() {
                return String(this.visible);
            },
            "@click"() {
                this.visible = !this.visible;
            },
        },
    }));

    // PinInput: one digit per input. A digit moves focus on, Backspace on an empty
    // box moves back, arrows move, and a paste fills the boxes from the focused
    // one. Non-digits are dropped. `lily:complete` fires when every box is filled.
    Alpine.data("lilyPinInput", () => ({
        init() {
            const owner = this.hidden()[0] ?? this.boxes()[0];
            if (owner)
                this.stopReset = afterFieldReset(owner, () => {
                    // `form` may put the owner elsewhere, so the browser does not reset the boxes.
                    for (const box of this.boxes()) box.value = box.defaultValue;
                    // A reset changes the digits without completing a new code.
                    this.$root.dataset.value = this.value;
                    this.mirror();
                });
            this.mirror();
        },
        destroy() {
            this.stopReset?.();
        },
        boxes() {
            return Array.from(this.$root.querySelectorAll("input:not([type=hidden])"));
        },
        // Hidden fields are the consumer's: each takes the whole code, for a form.
        hidden() {
            return Array.from(this.$root.querySelectorAll("input[type=hidden]"));
        },
        mirror() {
            for (const field of this.hidden()) field.value = this.value;
        },
        get value() {
            return this.boxes()
                .map((b) => b.value)
                .join("");
        },
        sync() {
            const value = this.value;
            this.$root.dataset.value = value;
            this.mirror();
            if (value.length === this.boxes().length) this.$dispatch("lily:complete", { value });
        },
        fill(boxes, from, digits) {
            digits.split("").forEach((d, k) => {
                if (boxes[from + k]) boxes[from + k].value = d;
            });
            boxes[Math.min(from + digits.length, boxes.length - 1)]?.focus();
            this.sync();
        },
        digit(i) {
            return {
                type: "text",
                inputmode: "numeric",
                maxlength: "1",
                autocomplete: "off",
                "@input"(event) {
                    if (event.target.matches(":disabled") || event.target.readOnly) return;
                    const boxes = this.boxes();
                    const digits = event.target.value.replace(/\D/g, "");
                    event.target.value = "";
                    if (digits) this.fill(boxes, i, digits);
                    else this.sync();
                },
                "@paste"(event) {
                    if (
                        event.defaultPrevented ||
                        event.target.matches(":disabled") ||
                        event.target.readOnly
                    )
                        return;
                    event.preventDefault();
                    this.fill(
                        this.boxes(),
                        i,
                        (event.clipboardData?.getData("text") ?? "").replace(/\D/g, ""),
                    );
                },
                "@keydown"(event) {
                    const boxes = this.boxes();
                    const action = pinKey(event, event.target, i, boxes.length);
                    if (action === "Backspace") {
                        const target = !event.target.value && i > 0 ? i - 1 : i;
                        boxes[target].value = "";
                        if (target !== i) boxes[target].focus();
                        this.sync();
                    } else if (action !== undefined) boxes[action].focus();
                },
            };
        },
    }));

    // TagInputDiv: Enter adds the trimmed text as a tag (duplicates ignored) and
    // clears the field; Backspace on an empty field removes the last tag.
    // options.onadd(tag) is asked first; false rejects the tag and the field keeps
    // the text, so the person can correct it (tasks.md P96-T16). options.parse(text), optional, splits text into tags:
    // Enter adds each, and a paste of two or more adds them (tasks.md P85-T9).
    Alpine.data("lilyTagInputDiv", (tags = [], options = {}) => ({
        tags: [...tags],
        add(text) {
            const tag = text.trim();
            if (!tag || this.tags.includes(tag)) return false;
            this.tags = [...this.tags, tag];
            this.$dispatch("lily:add", { value: tag, tags: [...this.tags] });
            return true;
        },
        remove(tag) {
            this.tags = this.tags.filter((t) => t !== tag);
            this.$dispatch("lily:remove", { value: tag, tags: [...this.tags] });
        },
        /** Adds a tag unless options.onadd refuses it; a tag already there is taken as added. */
        offer(tag) {
            if (!this.tags.includes(tag) && options.onadd?.(tag) === false) return false;
            this.add(tag);
        },
        input: {
            type: "text",
            "@paste"(event) {
                pasteTags(event, this.$el, options.parse, (tag) => this.offer(tag));
            },
            "@keydown"(event) {
                if (
                    event.defaultPrevented ||
                    event.isComposing ||
                    event.keyCode === 229 ||
                    this.$el.readOnly ||
                    this.$el.matches(":disabled")
                )
                    return;
                const field = this.$el;
                const draft = field.value;
                if (event.key === "Enter" && draft.trim()) {
                    const tags = tagsIn(draft, options.parse);
                    if (!tags.length) return;
                    event.preventDefault();
                    const rest = offerTags(draft, tags, (tag) => this.offer(tag));
                    if (field.value === draft) field.value = rest;
                } else if (event.key === "Backspace" && !this.$el.value && this.tags.length) {
                    this.remove(this.tags[this.tags.length - 1]);
                }
            },
        },
    }));

    // QuantityInputDiv: apply the selected unit's native constraints without converting the number.
    Alpine.data("lilyQuantityInputDiv", () => {
        let dispose;
        return {
            init() {
                dispose = attachQuantityInput(this.$el);
            },
            destroy() {
                dispose?.();
            },
        };
    });

    // CurrencyInput: a decimal text field. The text stays as typed and is read with options.locale's separators, never
    // filtered: removing a decimal comma would turn 12,50 into 1250. data-currency-code carries the code; unreadable text
    // sets data-amount-invalid; an amount beyond min or max sets data-amount-out-of-range, and options.minError or
    // options.maxError as the custom validity (amount-text.js). aria-invalid marks either.
    Alpine.data("lilyCurrencyInput", (currencyCode, min = null, max = null, options = {}) => {
        const range = { ...options, min: min ?? undefined, max: max ?? undefined };
        let stopRange, stopReset;
        const validate = (field) => {
            const { invalid } = readCurrencyText(field.value, options.locale, currencyCode);
            if (invalid) field.setAttribute("data-amount-invalid", invalid);
            else field.removeAttribute("data-amount-invalid");
            if (invalid || amountRangeIssue(field.value, range))
                field.setAttribute("aria-invalid", "true");
            else field.removeAttribute("aria-invalid");
        };
        return {
            init() {
                const field = this.$el;
                stopRange = watchAmountRange(field, range);
                stopReset = afterFieldReset(field, () => validate(field), field);
            },
            destroy() {
                stopReset();
                stopRange();
            },
            input: {
                type: "text",
                inputmode: "decimal",
                ":data-currency-code"() {
                    return currencyCode ?? null;
                },
                "@input"() {
                    validate(this.$el);
                },
            },
        };
    });

    // TextInputWithSearch: Enter in the field or the button emits `lily:search`.
    Alpine.data("lilySearch", (value = "") => ({
        value,
        search(event = new Event("click")) {
            const field = this.$root.querySelector('input[type="text"]');
            const query = searchValue(field, event);
            if (query === undefined) return;
            this.value = query;
            this.$dispatch("lily:search", { value: query });
        },
        input: {
            type: "text",
            ":value"() {
                return this.value;
            },
            "@input"(event) {
                this.value = event.target.value;
            },
            "@keydown"(event) {
                this.search(event);
            },
        },
        button: {
            type: "button",
            "@click"(event) {
                this.search(event);
            },
        },
    }));

    // MentionsInput: typing the trigger character opens suggestions filtered by
    // the text after it. Arrows move the active option (aria-activedescendant),
    // Enter replaces "@query" with the chosen option, Escape closes.
    Alpine.data("lilyMentions", (trigger = "@") => ({
        open: false,
        active: "",
        query: "",
        visible() {
            return Array.from(this.$root.querySelectorAll('[role="option"]')).filter(
                (o) => !o.hidden,
            );
        },
        match(el) {
            return el.textContent.toLowerCase().includes(this.query.toLowerCase());
        },
        scan(value) {
            const at = value.lastIndexOf(trigger);
            const tail = at < 0 ? null : value.slice(at + trigger.length);
            // An email address does not open it; text written without spaces does.
            const glued = at > 0 && /[A-Za-z0-9._-]$/.test(value.slice(0, at));
            this.open = tail !== null && !/\s/.test(tail) && !glued;
            this.query = this.open ? tail : "";
            this.active = "";
        },
        choose(el) {
            const input = this.$refs.input;
            const at = input.value.lastIndexOf(trigger);
            input.value = `${input.value.slice(0, at)}${trigger}${el.textContent.trim()} `;
            this.open = false;
            this.active = "";
            input.focus();
            this.$dispatch("lily:select", { value: el.textContent.trim() });
        },
        input: {
            "x-ref": "input",
            role: "combobox",
            "aria-haspopup": "listbox",
            "aria-autocomplete": "list",
            ":aria-expanded"() {
                return String(this.open);
            },
            ":aria-activedescendant"() {
                return this.open && this.active ? this.active : null;
            },
            "@input"(event) {
                this.scan(event.target.value);
            },
            "@keydown"(event) {
                // Alt, Ctrl and Meta arrows are the browser's, Back and Forward among them (tasks.md P69-T2).
                if (event.altKey || event.ctrlKey || event.metaKey) return;
                if (event.isComposing || !this.open) return;
                if (event.key === "Escape") {
                    event.preventDefault();
                    this.open = false;
                    this.active = "";
                    return;
                }
                if (event.key === "Enter") {
                    const el = this.visible().find((o) => o.id === this.active);
                    if (el) {
                        event.preventDefault();
                        this.choose(el);
                    }
                    return;
                }
                if (event.key !== "ArrowDown" && event.key !== "ArrowUp") return;
                event.preventDefault();
                const options = this.visible();
                if (!options.length) return;
                this.active = menuTarget(
                    event.key,
                    options,
                    options.findIndex((o) => o.id === this.active),
                    false,
                ).id;
            },
        },
        panel: {
            ...manualPopover((o) => o.open),
        },
        option(id) {
            return {
                role: "option",
                id,
                ":hidden"() {
                    return !this.match(this.$el);
                },
                ":aria-selected"() {
                    return String(this.active === id);
                },
                "@mousedown.prevent"() {},
                "@click"() {
                    this.choose(this.$el);
                },
            };
        },
    }));

    // Editable: a button-like display that swaps for a text field. Enter,
    // Space or a click edits; Enter confirms; Escape cancels. The display's
    // accessible name is "value, label" so the visible text is in the name.
    Alpine.data("lilyEditable", (value = "", editing = false, label = "", disabled = false) => ({
        // A field given a name joins its form, so a reset restores what it started with, as a native field does.
        init() {
            const initial = value;
            this.$nextTick(() => {
                const field = this.$refs.input;
                if (!field?.name) return;
                this.stopReset = afterFieldReset(field, () => {
                    this.value = this.draft = initial;
                    field.value = initial;
                });
            });
        },
        destroy() {
            this.stopReset?.();
        },
        value,
        draft: value,
        editing,
        disabled,
        label,
        edit() {
            if (this.disabled) return;
            this.draft = this.value;
            this.editing = true;
            this.$nextTick(() => this.$refs.input?.focus());
        },
        confirm() {
            this.value = this.draft;
            this.editing = false;
            this.$dispatch("lily:change", { value: this.value });
            this.$nextTick(() => this.$refs.display?.focus());
        },
        cancel() {
            this.draft = this.value;
            this.editing = false;
            this.$nextTick(() => this.$refs.display?.focus());
        },
        // A native button: focusable, with Enter and Space, so it needs no role and no keys of its own.
        display: {
            type: "button",
            "x-ref": "display",
            ":disabled"() {
                return this.disabled;
            },
            ":aria-label"() {
                if (!this.label) return null; // a <label for> or aria-labelledby names it (tasks.md P85-T24)
                return this.value ? `${this.value}, ${this.label}` : this.label;
            },
            ":hidden"() {
                return this.editing;
            },
            "x-text"() {
                return this.value;
            },
            "@click"() {
                this.edit();
            },
        },
        input: {
            type: "text",
            "x-ref": "input",
            ":aria-label"() {
                return this.label || null;
            },
            // The field stays in the page, so it holds what is shown: a form never sends a cancelled draft.
            ":value"() {
                return this.editing ? this.draft : this.value;
            },
            ":disabled"() {
                return this.disabled;
            },
            ":hidden"() {
                return !this.editing;
            },
            "@input"(event) {
                this.draft = event.target.value;
            },
            "@keydown.enter.prevent"() {
                this.confirm();
            },
            "@keydown.escape.prevent"() {
                this.cancel();
            },
        },
    }));

    // InlineEditForm: a form shown only while editing. Submit saves (the consumer
    // handles `lily:submit`) and closes; Escape cancels and closes. The form is
    // tabindex -1 and takes focus when it opens. options.closeOnSubmit false keeps
    // it open after a submit, so `editing` is the caller's to change: inline creation
    // starts a fresh draft in the same field, and a rejected value stays as typed
    // (tasks.md P96-T16).
    const lilyInlineEditForm = (editing = false, options = {}) => ({
        editing,
        edit() {
            this.editing = true;
            this.$nextTick(() => this.$refs.form?.focus());
        },
        cancel() {
            this.editing = false;
            this.$dispatch("lily:cancel");
        },
        editButton: {
            type: "button",
            ":hidden"() {
                return this.editing;
            },
            "@click"() {
                this.edit();
            },
        },
        form: {
            "x-ref": "form",
            tabindex: "-1",
            ":hidden"() {
                return !this.editing;
            },
            "@submit.prevent"() {
                if (options.closeOnSubmit !== false) this.editing = false;
                this.$dispatch("lily:submit", {
                    values: Object.fromEntries(new FormData(this.$el)),
                });
            },
            // A nested widget that handled its own Escape (preventDefault) keeps the form open.
            "@keydown.escape"(event) {
                if (event.defaultPrevented) return;
                this.cancel();
            },
        },
    });
    Alpine.data("lilyInlineEditForm", lilyInlineEditForm);

    // DataFilterForm: a role="search" form that never navigates. Submit emits
    // `lily:filter` with the field values; reset emits `lily:reset`.
    Alpine.data("lilyDataFilterForm", () => ({
        form: {
            role: "search",
            "@submit.prevent"() {
                this.$dispatch("lily:filter", {
                    values: Object.fromEntries(new FormData(this.$el)),
                });
            },
            "@reset"() {
                this.$dispatch("lily:reset");
            },
        },
    }));

    // NewsletterSignup: a state machine (idle | submitting | success | error)
    // surfaced as data-state. While submitting the field and button are
    // disabled; success is a polite status, error an alert. Submit emits
    // `lily:submit` — the consumer moves `state` on.
    Alpine.data("lilyNewsletterSignup", (state = "idle") => ({
        state,
        form: {
            ":data-state"() {
                return this.state;
            },
            "@submit.prevent"() {
                const email = this.$el.querySelector('input[type="email"]');
                this.$dispatch("lily:submit", { email: email?.value ?? "" });
            },
        },
        field: {
            ":disabled"() {
                return this.state === "submitting";
            },
        },
        submit: {
            ":disabled"() {
                return this.state === "submitting";
            },
        },
        success: {
            ":hidden"() {
                return this.state !== "success";
            },
        },
        error: {
            ":hidden"() {
                return this.state !== "error";
            },
        },
    }));

    // DateTimeNowInput: date and time fields plus a button that fills both with
    // the current local date and time.
    Alpine.data("lilyDateTimeNow", () => ({
        date: "",
        time: "",
        now() {
            const d = new Date();
            const p = (n) => String(n).padStart(2, "0");
            this.date = `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
            this.time = `${p(d.getHours())}:${p(d.getMinutes())}`;
            this.$dispatch("lily:change", { date: this.date, time: this.time });
        },
        nowButton: {
            type: "button",
            "@click"() {
                this.now();
            },
        },
    }));

    // Keep the native submit path so the form validates attachments and
    // the caller can cancel submission. A busy reply has a Stop button.
    Alpine.data("lilyChatComposer", (minRows = 1, maxRows = 8) => ({
        init() {
            const field = this.$root.querySelector(".chat-composer-input");
            this.stopReset = afterFieldReset(field, () => this.sync(field), field);
        },
        destroy() {
            this.stopReset?.();
        },
        sync(field) {
            const rows = field.value.split("\n").length;
            field.rows = Math.max(1, minRows, Math.min(maxRows, rows));
            syncComposerSend(field, this.$root.querySelector(".chat-composer-button"));
        },
        draft: {
            "@input"(event) {
                this.sync(event.currentTarget);
            },
            "@keydown"(event) {
                if (event.key === "Enter") this.stopReset.flush();
                composerEnter(
                    event,
                    event.currentTarget,
                    this.$root.querySelector(".chat-composer-button"),
                );
            },
        },
    }));

    // Read the native thumb after a reset, including an external form
    // associated after Alpine started. A later edit wins over that reset.
    Alpine.data("lilySlider", (suffix = "°") => ({
        suffix,
        value: 50,
        init() {
            const field = this.$root;
            this.value = field.valueAsNumber;
            this.stopReset = afterFieldReset(
                field,
                () => {
                    this.value = field.valueAsNumber;
                },
                field,
            );
            this.$watch("value", (next) => {
                if (this.stopReset.flush() || field.valueAsNumber === next) return;
                field.value = String(next);
                this.value = field.valueAsNumber;
            });
        },
        destroy() {
            this.stopReset?.();
        },
        slider: {
            ":data-value"() {
                return this.value;
            },
            "@input"(event) {
                const field = event.currentTarget;
                if (field.matches(":disabled")) field.value = String(this.value);
                else this.value = field.valueAsNumber;
            },
        },
    }));

    // Dial: a role="slider" div (there is no native dial). Focusable unless
    // disabled; aria-disabled only when disabled; data-value for CSS.
    Alpine.data("lilyDial", (value = 0, min = 0, max = 100, step = 1, disabled = false) => {
        min = Number.isFinite(min) ? min : 0;
        max = Math.max(min, Number.isFinite(max) ? max : 100);
        return {
            value: dialValue(value, min, max),
            min,
            max,
            step,
            disabled,
            dial: {
                role: "slider",
                ":tabindex"() {
                    return this.disabled ? "-1" : "0";
                },
                ":aria-valuenow"() {
                    return String(this.value);
                },
                ":aria-valuemin"() {
                    return String(this.min);
                },
                ":aria-valuemax"() {
                    return String(this.max);
                },
                ":aria-disabled"() {
                    return this.disabled ? "true" : null;
                },
                ":data-value"() {
                    return String(this.value);
                },
                // An object, so a style the page already has is kept.
                ":style"() {
                    return { "--dial-value": String(dialPercent(this.value, this.min, this.max)) };
                },
                "@keydown"(event) {
                    if (this.disabled) return;
                    const next = dialKey(
                        event,
                        this.$el,
                        this.value,
                        this.min,
                        this.max,
                        this.step,
                    );
                    if (next === undefined) return;
                    this.value = next;
                    this.$dispatch("lily:change", { value: next });
                },
            },
        };
    });

    // ScrollBar: a focusable role="scrollbar" div. Up/Left lower and
    // Down/Right raise by step, Page Up/Down by pageStep, Home/End jump to the
    // bounds. The consumer scrolls its content on lily:change and sets value
    // back as the content scrolls.
    Alpine.data("lilyScrollBar", (value = 0, min = 0, max = 100, step = 1, pageStep = 10) => ({
        value: Math.min(max, Math.max(min, value)),
        min,
        max,
        step,
        pageStep,
        bar: {
            role: "scrollbar",
            tabindex: "0",
            ":aria-valuenow"() {
                return String(this.value);
            },
            ":aria-valuemin"() {
                return String(this.min);
            },
            ":aria-valuemax"() {
                return String(this.max);
            },
            "@keydown"(event) {
                // Alt, Ctrl and Meta arrows are the browser's, Back and Forward among them (tasks.md P69-T2).
                if (event.altKey || event.ctrlKey || event.metaKey) return;
                // Right-to-left swaps the horizontal arrows (tasks.md P68-T1).
                let key = event.key;
                if (
                    this.$el.getAttribute("aria-orientation") === "horizontal" &&
                    (key === "ArrowLeft" || key === "ArrowRight") &&
                    getComputedStyle(this.$el).direction === "rtl"
                )
                    key = key === "ArrowLeft" ? "ArrowRight" : "ArrowLeft";
                const moves = {
                    ArrowUp: this.value - this.step,
                    ArrowLeft: this.value - this.step,
                    ArrowDown: this.value + this.step,
                    ArrowRight: this.value + this.step,
                    PageUp: this.value - this.pageStep,
                    PageDown: this.value + this.pageStep,
                    Home: this.min,
                    End: this.max,
                };
                if (!(key in moves)) return;
                event.preventDefault();
                const next = Math.min(this.max, Math.max(this.min, moves[key]));
                if (next === this.value) return;
                this.value = next;
                this.$dispatch("lily:change", { value: next });
            },
        },
    }));

    // SliderButton: a slide-to-confirm <button role="slider">, position 0-100 in
    // aria-valuenow. ArrowRight/ArrowLeft move by `step`, Home returns to 0,
    // End/Enter/Space complete it; reaching 100 dispatches lily:confirm and
    // resets to 0. A disabled button ignores the keys.
    Alpine.data("lilySliderButton", (step = 10) => ({
        position: 0,
        step,
        button: {
            type: "button",
            role: "slider",
            "aria-valuemin": "0",
            "aria-valuemax": "100",
            ":aria-valuenow"() {
                return String(this.position);
            },
            "@keydown"(event) {
                const next = slidePosition(event, event.currentTarget, this.position, this.step);
                if (next === undefined) return;
                this.position = next === 100 ? 0 : next;
                if (next === 100) this.$dispatch("lily:confirm");
            },
        },
    }));

    // ToolBar: an APG toolbar. ArrowRight/ArrowLeft move focus among its
    // buttons and wrap, Home/End jump to the first and last; Tab enters and
    // leaves. Disabled buttons are skipped (they cannot take focus).
    // ToolBar: the shared toolbar keys (attachToolbar): one tab stop that follows focus, arrows that skip a disabled control
    // and swap in right-to-left, ArrowDown/ArrowUp with aria-orientation="vertical", Home and End.
    Alpine.data("lilyToolBar", () => ({
        bar: { role: "toolbar" },
        init() {
            this.detachKeys = attachToolbar(this.$el);
        },
        destroy() {
            this.detachKeys?.();
        },
    }));

    // TourList: an ordered list of tour steps, shown while `active`. Escape
    // inside it sets `active` to false and dispatches lily:close.
    Alpine.data("lilyTourList", (active = true) => ({
        active,
        list: {
            tabindex: "-1",
            ":hidden"() {
                return !this.active;
            },
            "@keydown.escape"() {
                if (!this.active) return;
                this.active = false;
                this.$dispatch("lily:close");
            },
        },
    }));

    // TileMap: the [data-tile] children are focusable tiles. ArrowRight/Left
    // step through them in order (stopping at the ends); ArrowDown/Up go to
    // the nearest tile in a lower or higher row, by position on screen;
    // Enter/Space dispatch a bubbling tile-activate on the focused tile;
    // Escape blurs it.
    // Focus after a transfer-list move (tasks.md P75-T6). A move button marked data-transfer-to="target" or "source" keeps
    // focus while it still has work; when the move leaves it disabled, aria-disabled or gone, focus follows the items into
    // that list: its listbox, else its first focusable element.
    Alpine.data("lilyTransferList", () => ({
        group: {
            "x-init"() {
                this.stopTransfer = attachTransferFocus(this.$el);
            },
        },
        destroy() {
            this.stopTransfer?.();
        },
    }));

    Alpine.data("lilyTileMap", () => ({
        map: {
            "@keydown"(event) {
                // Alt, Ctrl and Meta arrows are the browser's, Back and Forward among them (tasks.md P69-T2).
                if (event.altKey || event.ctrlKey || event.metaKey) return;
                const tiles = Array.from(this.$el.querySelectorAll("[data-tile]"));
                const focused = document.activeElement;
                const index = tiles.indexOf(focused);
                if (index === -1) return;
                const key = event.key;
                if (key === "ArrowRight" || key === "ArrowLeft") {
                    event.preventDefault();
                    const to = key === "ArrowRight" ? index + 1 : index - 1;
                    tiles[Math.min(tiles.length - 1, Math.max(0, to))].focus();
                } else if (key === "ArrowDown" || key === "ArrowUp") {
                    event.preventDefault();
                    const here = focused.getBoundingClientRect();
                    const x = here.left + here.width / 2;
                    const below = key === "ArrowDown";
                    const next = tiles
                        .filter((t) => t !== focused)
                        .map((t) => ({ t, r: t.getBoundingClientRect() }))
                        .filter(({ r }) => (below ? r.top > here.top : r.top < here.top))
                        .map(({ t, r }) => ({
                            t,
                            score: Math.abs(r.left + r.width / 2 - x) + Math.abs(r.top - here.top),
                        }))
                        .sort((a, b) => a.score - b.score)[0]?.t;
                    next?.focus();
                } else if (key === "Enter" || key === " ") {
                    event.preventDefault();
                    focused.dispatchEvent(new CustomEvent("tile-activate", { bubbles: true }));
                } else if (key === "Escape") {
                    event.preventDefault();
                    focused.blur();
                }
            },
        },
    }));

    // Splitter: a focusable role="separator" with a 0–100 position. The keys
    // that move it follow the orientation (Left/Right when the panes sit side by
    // side, Up/Down when stacked); Shift moves ten steps; Home/End jump to the
    // bounds. Dragging maps the pointer onto the separator's parent. The
    // position is also exposed as --splitter-position on the separator.
    Alpine.data(
        "lilySplitter",
        (value = 50, orientation = "vertical", min = 0, max = 100, step = 1, unitSize) => ({
            value: splitterValue(value, min, max),
            unitSize,
            destroy() {
                this.detach?.();
            },
            orientation,
            min,
            max,
            step,
            set(next) {
                next = Math.min(this.max, Math.max(this.min, next));
                if (next === this.value) return false;
                this.value = next;
                this.$dispatch("lily:change", { value: next });
                return true;
            },
            // The settled value, once per key press that moves it and once at the end of a drag (tasks.md P85-T9).
            commit() {
                this.$dispatch("lily:commit", { value: this.value });
            },
            separator: {
                role: "separator",
                tabindex: "0",
                ":aria-orientation"() {
                    return this.orientation;
                },
                ":aria-valuenow"() {
                    return String(this.value);
                },
                ":aria-valuemin"() {
                    return String(this.min);
                },
                ":aria-valuemax"() {
                    return String(this.max);
                },
                ":data-value"() {
                    return String(this.value);
                },
                ":style"() {
                    return { "--splitter-position": splitterPosition(this.value, this.unitSize) };
                },
                // Use one set of keys and drag listeners even inside a split view.
                "x-init"() {
                    this.detach?.();
                    this.detach = attachSplitter(this.$el, {
                        step: this.step,
                        unitSize: this.unitSize,
                        onChange: (next) => this.set(next),
                        onCommit: () => this.commit(),
                    });
                },
            },
        }),
    );

    // Carousel: one slide shown at a time (the rest hidden), previous / next
    // buttons that wrap, and a numeric "n / m" slide label. It never advances
    // by itself.
    Alpine.data("lilyCarousel", (index = 0) => ({
        index,
        total: 0,
        init() {
            this.total = this.count();
        },
        count() {
            return boundCount(this.$root, "slide(");
        },
        go(to) {
            const count = this.count();
            if (!count) return;
            this.index = (to + count) % count;
            this.$dispatch("lily:change", { index: this.index });
        },
        root: {
            ":data-index"() {
                return String(this.index);
            },
        },
        previous: {
            type: "button",
            "@click"() {
                this.go(this.index - 1);
            },
        },
        next: {
            type: "button",
            "@click"() {
                this.go(this.index + 1);
            },
        },
        slide(i) {
            return {
                role: "group",
                "aria-roledescription": "slide",
                ":aria-label"() {
                    return `${i + 1} / ${this.total}`;
                },
                ":hidden"() {
                    return this.index !== i;
                },
                ":data-active"() {
                    return String(this.index === i);
                },
            };
        },
    }));

    // Tour: steps shown one at a time, the current one aria-current="step".
    // Next on the last step finishes; Escape and close end the tour.
    Alpine.data("lilyTour", (step = 0, open = true) => ({
        step,
        open,
        total: 0,
        init() {
            this.total = this.count();
        },
        count() {
            return boundCount(this.$root, "item(");
        },
        go(to) {
            if (to < 0) return;
            if (to >= this.count()) return this.end("lily:finish");
            this.step = to;
            this.$dispatch("lily:change", { step: to });
        },
        end(type = "lily:close") {
            this.open = false;
            this.$dispatch(type);
        },
        // A non-modal dialog, as in Svelte (tasks.md P18-T13): no aria-modal, the page it points at stays usable.
        root: {
            role: "dialog",
            tabindex: "-1",
            ":hidden"() {
                return !this.open;
            },
            "@keydown.escape"() {
                if (this.open) this.end();
            },
        },
        previous: {
            type: "button",
            "@click"() {
                this.go(this.step - 1);
            },
        },
        next: {
            type: "button",
            "@click"() {
                this.go(this.step + 1);
            },
        },
        close: {
            type: "button",
            "@click"() {
                this.end();
            },
        },
        item(i) {
            return {
                ":aria-label"() {
                    return `${i + 1} / ${this.total}`;
                },
                ":aria-current"() {
                    return this.step === i ? "step" : null;
                },
                ":aria-hidden"() {
                    return this.step === i ? null : "true";
                },
                ":hidden"() {
                    return this.step !== i;
                },
            };
        },
    }));

    // Coachmark: a non-modal dialog (aria-modal="false") with a dismiss button;
    // Escape dismisses. Hidden while closed.
    Alpine.data("lilyCoachmark", (open = true) => ({
        open,
        dismiss() {
            this.open = false;
            this.$dispatch("lily:dismiss");
        },
        root: {
            ...manualPopover((o) => o.open),
            "@keydown.escape"() {
                if (this.open) this.dismiss();
            },
        },
        dismissButton: {
            type: "button",
            "@click"() {
                this.dismiss();
            },
        },
    }));

    // FileUpload: a button opens the hidden native file input; the status
    // (aria-live="polite") carries the file count in data-file-count.
    Alpine.data("lilyFileUpload", () => ({
        count: 0,
        trigger: {
            type: "button",
            "@click"() {
                this.$refs.input.click();
            },
        },
        input: {
            "x-ref": "input",
            type: "file",
            "@change"(event) {
                const files = Array.from(event.target.files ?? []);
                this.count = files.length;
                this.$dispatch("lily:change", { files });
            },
        },
        status: {
            "aria-live": "polite",
            ":data-file-count"() {
                return String(this.count);
            },
            "x-text"() {
                return this.count ? String(this.count) : "";
            },
        },
    }));

    // MiddleTruncation: the text shortened in the middle to the root's measured width (canvas metrics in its own font),
    // re-measured on resize. The full text stays in the page for assistive technology; ellipsis has no default.
    Alpine.data("lilyMiddleTruncation", (options = {}) => ({
        text: options.text ?? "",
        ellipsis: options.ellipsis ?? "",
        strategy: options.strategy ?? "even",
        end: options.end,
        shown: null,
        _observer: null,
        _frame: 0,
        _context: undefined,
        init() {
            this.recalculate();
            if (typeof ResizeObserver !== "undefined") {
                this._observer = new ResizeObserver(() => {
                    cancelAnimationFrame(this._frame);
                    this._frame = requestAnimationFrame(() => this.recalculate());
                });
                this._observer.observe(this.$el);
            }
            this.$watch(
                () => [this.text, this.ellipsis, this.strategy, this.end],
                () => this.recalculate(),
            );
        },
        destroy() {
            cancelAnimationFrame(this._frame);
            this._observer?.disconnect();
        },
        recalculate() {
            const el = this.$el;
            const width = el.clientWidth;
            if (this._context === undefined)
                this._context = document.createElement("canvas").getContext("2d");
            const ctx = this._context;
            if (!ctx || width <= 0) {
                this.shown = null;
                return;
            }
            const style = getComputedStyle(el);
            ctx.font = `${style.fontStyle} ${style.fontWeight} ${style.fontSize} ${style.fontFamily}`;
            const result = truncateMiddle(this.text, {
                ellipsis: this.ellipsis,
                strategy: this.strategy,
                end: this.end,
                maxWidth: width,
                measure: (t) => ctx.measureText(t).width,
            });
            this.shown = result === this.text ? null : result;
        },
        root: {
            ":data-strategy"() {
                return this.strategy;
            },
            ":data-truncated"() {
                return this.shown === null ? null : "";
            },
        },
        visual: {
            "x-text"() {
                return this.shown ?? this.text;
            },
        },
        full: {
            "x-text"() {
                return this.text;
            },
        },
    }));

    // WheelPicker: a single-select listbox, vertical by default, where the selection follows the cursor (APG listbox). The roles
    // live in the snippet; this owns the value, the keys (arrows, Home/End, PageUp/PageDown, type-ahead), centring the selected
    // option, the optional hidden input (x-bind="input": its value, disabled with the picker), form reset, and scrolling: when
    // the user turns the wheel and it settles, the option in the middle is chosen.
    let wheelPickerCount = 0;
    // Two range inputs on one scale: a thumb stops at the other one.
    Alpine.data("lilyRangeFieldset", () => ({
        minimum: {
            "@input"() {
                const { minimum, maximum } = this.$refs;
                if (Number(minimum.value) > Number(maximum.value)) minimum.value = maximum.value;
            },
        },
        maximum: {
            "@input"() {
                const { minimum, maximum } = this.$refs;
                if (Number(maximum.value) < Number(minimum.value)) maximum.value = minimum.value;
            },
        },
    }));

    Alpine.data("lilyWheelPicker", (config = {}) => ({
        options: config.options ?? [],
        value: config.value ?? "",
        loop: Boolean(config.loop),
        pageSize: config.pageSize ?? 5,
        disabled: Boolean(config.disabled),
        orientation: config.orientation === "horizontal" ? "horizontal" : "vertical",
        uid: `wheel-picker-${++wheelPickerCount}`,
        _typeahead: { prefix: "", at: 0 },
        _initial: config.value ?? "",
        _stopReset: undefined,
        init() {
            this.$nextTick(() => this.centre());
            this.$watch("value", () => this.$nextTick(() => this.centre()));
            const restore = () => {
                this._typeahead = { prefix: "", at: 0 };
                this._stopScroll?.cancel();
                this.commit(this._initial);
            };
            const field = this.$refs.input;
            const form = this.$el.closest("form");
            if (field) this._stopReset = afterFieldReset(field, restore);
            else if (form) this._stopReset = afterFormReset(form, restore);
            // Scrolling chooses: when the user turns the wheel and it settles, the option in the middle becomes the value.
            this._stopScroll = watchWheelScroll(this.$refs.list, {
                options: () => this.options,
                selected: () => this.selectedIndex,
                orientation: () => this.orientation,
                disabled: () => this.disabled,
                choose: (index) => this.select(index),
                recentre: () => this.centre(),
            });
        },
        destroy() {
            this._stopScroll?.();
            this._stopReset?.();
        },
        get selectedIndex() {
            return this.options.findIndex((o) => o.value === this.value);
        },
        select(index) {
            const option = this.options[index];
            if (!option || option.disabled) return;
            this._stopReset?.takeReset();
            this._typeahead = { prefix: "", at: 0 };
            this.commit(option.value);
        },
        commit(next) {
            if (next === this.value) return; // applying the selection already held is a no-op
            this.value = next;
            this.$dispatch("change", { value: next });
        },
        // Only the list scrolls (never the page), and instantly: no animation. Moving by the distance between the two middles
        // works on either axis and in right-to-left.
        centre() {
            const list = this.$refs.list;
            const option = list?.querySelector(`[data-index="${this.selectedIndex}"]`);
            if (!list || !option) return;
            const box = list.getBoundingClientRect();
            const row = option.getBoundingClientRect();
            if (this.orientation === "horizontal")
                list.scrollLeft += row.left + row.width / 2 - (box.left + box.width / 2);
            else list.scrollTop += row.top + row.height / 2 - (box.top + box.height / 2);
        },
        input: {
            ":value"() {
                return this.value;
            },
            ":disabled"() {
                return this.disabled;
            },
        },
        list: {
            role: "listbox",
            ":aria-orientation"() {
                return this.orientation;
            },
            ":aria-disabled"() {
                return this.disabled ? "true" : null;
            },
            ":aria-activedescendant"() {
                return this.selectedIndex >= 0 ? `${this.uid}-option-${this.selectedIndex}` : null;
            },
            ":tabindex"() {
                return this.disabled ? -1 : 0;
            },
            "@keydown"(event) {
                if (this.disabled) return;
                const step = wheelKeyStep(
                    event,
                    this.options,
                    this.selectedIndex,
                    this._typeahead,
                    {
                        list: this.$refs.list,
                        orientation: this.orientation,
                        loop: this.loop,
                        pageSize: this.pageSize,
                        takeReset: () => this._stopReset?.takeReset() ?? false,
                        initialIndex: () =>
                            this.options.findIndex((o) => o.value === this._initial),
                    },
                );
                if (!step) return;
                this._typeahead = step.typeahead;
                if (step.index >= 0) this.commit(this.options[step.index].value);
                else if (step.reset) this.commit(this._initial);
            },
            "@click"(event) {
                if (this.disabled) return;
                const index = wheelClickIndex(event, this.$refs.list);
                if (index < 0) return;
                this.select(index);
                this.$refs.list.focus();
            },
        },
    }));

    // NavigationMenu overflow mode: the snippet owns the list, the hidden More item and the More list; this measures with a
    // ResizeObserver on the list and moves the items that do not fit (see overflow-navigation.js). Without it the links wrap.
    Alpine.data("lilyNavigationMenu", () => ({
        _overflow: null,
        init() {
            this._overflow = setupOverflowNavigation(this.$el);
        },
        destroy() {
            this._overflow?.dispose();
        },
    }));
}
