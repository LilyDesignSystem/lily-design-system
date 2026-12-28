// widget-init.js — the keys for every macro that is markup only, except those with a client of their own (tab-bar,
// menu, menu-bar, tree-list, combobox, command, autosuggest, tag-input-div). Load it once:
//
//   import { autoInit } from "@lilydesignsystem/nunjucks-headless/components/widget-init.js";
//   autoInit();
//
// widget-keys.js is generated from shared/widget-keys.ts, and macro-keys.js holds the rest. A root inside
// [data-consumer-keys] is left alone by attachGrid, for a consumer running its own keys.

import { attachClipboardButton } from "./clipboard-button.js";
import {
    attachCropper,
    attachGrid,
    attachMentions,
    attachRadioGroup,
    attachSplitter,
    attachSplitView,
    attachToolbar,
    attachTreePopup,
} from "./widget-keys.js";
import {
    attachAccordionCheckbox,
    attachCharacterCounter,
    attachChatComposer,
    attachCountedTextarea,
    attachDial,
    attachExpander,
    attachSearchInput,
    attachEditable,
    attachInlineEditForm,
    attachFileTree,
    attachHorizontalScroller,
    attachListbox,
    attachPinInput,
    attachQuantityInput,
    attachScrollBar,
    attachShowMore,
    attachSliderButton,
    attachTileMap,
    attachTransferList,
    attachTour,
    attachWheelPicker,
} from "./macro-keys.js";
import { attachFieldAutoResize } from "./auto-resize.js";
import { attachDialogAttributes } from "./dialog-attributes.js";
import { setupOverflowNavigation } from "./navigation-menu/overflow-navigation.js";
import { initTreeList } from "./tree-list/tree.js";

/** A splitter's data-step, how far one arrow press moves it (tasks.md P85-T9); a value that is not positive is an error. */
function splitterStep(el) {
    if (el.dataset.step === undefined) return undefined;
    const step = Number(el.dataset.step);
    if (!(step > 0))
        throw new RangeError(
            `splitter: data-step must be a positive number, not "${el.dataset.step}"`,
        );
    return step;
}

/** A splitter's data-unit-size, the pixels in one unit of its value (tasks.md P85-T9); not positive is an error. */
function splitterUnitSize(el) {
    if (el.dataset.unitSize === undefined) return undefined;
    const unitSize = Number(el.dataset.unitSize);
    if (!(unitSize > 0))
        throw new RangeError(
            `splitter: data-unit-size must be a positive number, not "${el.dataset.unitSize}"`,
        );
    return unitSize;
}

/** `open` alone renders a dialog that is not modal. With `modal` it is made modal here, which is what gives it its keys. */
function showModal(dialog) {
    dialog.close();
    dialog.showModal();
    return () => dialog.close();
}

/** `dismissible: false`: Escape and the native cancel request leave the dialog open, for a mandatory action (P85-T20). */
function keepOpen(dialog) {
    const cancel = (event) => event.preventDefault();
    dialog.addEventListener("cancel", cancel);
    return () => dialog.removeEventListener("cancel", cancel);
}

/**
 * A button rendered with `disabled` and `disabledFocusable` stays focusable (aria-disabled="true") and refuses
 * activation: a click, Enter, Space or a form's implicit submission has its default action cancelled and is stopped
 * before later listeners (tasks.md P85-T15, P96-T35). The attributes are read at each click, so a page that clears
 * aria-disabled when the action is no longer busy gets an ordinary button back.
 */
function refuseWhileDisabled(button) {
    const click = (event) => {
        if (button.getAttribute("aria-disabled") !== "true") return;
        event.preventDefault();
        event.stopImmediatePropagation();
    };
    // Capture: before the page's own handlers on the button, an onclick attribute included.
    button.addEventListener("click", click, true);
    return () => button.removeEventListener("click", click, true);
}

/** Wire every widget on the page, once. Returns the cleanups. */
export function autoInit(doc = document) {
    const all = (selector, wire) => [...doc.querySelectorAll(selector)].map(wire);
    return [
        ...all("button.clipboard-copy-button", attachClipboardButton),
        ...all(".accordion-checkbox", attachAccordionCheckbox),
        ...all(".action-bar", (el) => attachToolbar(el, { dismiss: ".action-bar-clear" })),
        ...all(".action-group", (el) => attachToolbar(el)),
        ...all(".task-bar", (el) => attachToolbar(el)),
        ...all(".tool-bar", (el) => attachToolbar(el)),
        ...all(".segment-group", attachRadioGroup),
        // data-step: how far one arrow press moves it; data-unit-size: the position in pixels, that many to a unit.
        // "splitter-commit" reports the settled value (tasks.md P85-T9).
        ...all(".splitter", (el) =>
            attachSplitter(el, { step: splitterStep(el), unitSize: splitterUnitSize(el) }),
        ),
        ...all(".split-view", (el) => attachSplitView(el)),
        ...all(".cascader", (el) => attachTreePopup(el, { exclusive: true })),
        ...all(".tree-select", (el) => attachTreePopup(el)),
        ...all(".mentions-input", (el) => attachMentions(el)),
        ...all(".image-cropper", (el) => attachCropper(el)),
        ...all(".kanban-table", (el) => attachGrid(el)),
        ...all(".data-table", (el) => attachGrid(el)),
        ...all(".calendar-table", (el) => attachGrid(el)),
        ...all(".calendar-year-table", (el) => attachGrid(el)),
        ...all(".calendar-month-table", (el) => attachGrid(el)),
        ...all(".calendar-week-table", (el) => attachGrid(el)),
        ...all(".calendar-day-table", (el) => attachGrid(el)),
        ...all(".gantt-table", (el) => attachGrid(el)),
        ...all(".dial[role=slider]", attachDial),
        ...all(".expander", attachExpander),
        ...all("input.search-input", attachSearchInput),
        ...all(".slider-button", attachSliderButton),
        ...all(".pin-input-div", attachPinInput),
        ...all(".quantity-input-div", attachQuantityInput),
        ...all(".scroll-bar", attachScrollBar),
        ...all(".tile-map", attachTileMap),
        ...all(".transfer-list", attachTransferList),
        ...all(".wheel-picker", attachWheelPicker),
        ...all(".character-counter[data-for]", attachCharacterCounter),
        ...all(".text-area-input-with-character-counter", attachCountedTextarea),
        ...all(".text-area-input[data-auto-resize]", (el) => attachFieldAutoResize(el).stop),
        ...all(".horizontal-scroller", attachHorizontalScroller),
        ...all(".editable", attachEditable),
        ...all(".inline-edit-form", attachInlineEditForm),
        ...all(".tour", attachTour),
        ...all("[role='listbox'].listbox", attachListbox),
        ...all(".tree-menu", (el) => {
            const tree = initTreeList(el);
            return () => tree.dispose();
        }),
        ...all(".file-tree", attachFileTree),
        ...all(".chat-composer", attachChatComposer),
        ...all(".show-more", attachShowMore),
        ...all("button[data-disabled-focusable]", refuseWhileDisabled),
        ...all("dialog[data-dismissible='false']", keepOpen),
        // Closing by the backdrop, and where focus goes on closing (tasks.md P85-T16).
        ...all("dialog[data-close-on-backdrop], dialog[data-return-focus]", (el) =>
            attachDialogAttributes(el, () => el.close()),
        ),
        ...all("dialog[data-modal][open]", showModal),
        ...all(".navigation-menu[data-overflow='true']", (el) => {
            const overflow = setupOverflowNavigation(el);
            return () => overflow?.dispose();
        }),
    ];
}
