// TreeSelect component
//
// A select dropdown showing a tree of hierarchical options. Renders a
// <div> around a <button role="combobox">; the custom element stands in for that div
// directly (see lib/dom-utils.applySelfClassName) since <div> has no
// native behaviour worth preserving as a separate element. Behaviour
// idiom follows this catalog's own split-button.ts: internal open/closed
// state, reflected via aria-expanded/hidden, plus a bubbling, composed
// "lily-expanded-change" CustomEvent<{ expanded: boolean }> so a consumer
// can observe the toggle without polling attributes.
//
// Attributes:
//   label — optional when visible text names it. aria-label for the combobox.
//   expanded — presence-based boolean; bindable (also a JS `expanded`
//     property, mirroring split-button's `menuOpen`).
//   disabled — presence-based boolean; disables the trigger.
//   multiple — presence-based boolean; sets data-multiple="true".
//   placeholder — optional. Trigger text when no value is set.
//   value — optional. Display value shown on the trigger.
//
// The `children` slot is tree content only (typically TreeNav/TreeList),
// moved into `.tree-select-panel` — the trigger's text comes from the
// value/placeholder attributes instead, since those are plain strings.
//
// Keyboard:
//   Tab — focus the trigger.
//   Enter/Space (native <button> activation) — toggle the panel.
//   Escape — close the panel and return focus to the trigger.
//
// References:
//   - components/tree-select/index.md (canonical contract)
//   - WAI-ARIA Combobox Pattern: https://www.w3.org/WAI/ARIA/apg/patterns/combobox/
//   - WAI-ARIA Tree Pattern: https://www.w3.org/WAI/ARIA/apg/patterns/treeview/

import { attachTreePopup } from "../lib/widget-keys.js";
import {
    nameControl,
    applySelfClassName,
    moveChildrenInto,
    DESCRIBED,
    describeControl,
} from "../lib/dom-utils.js";
import { syncManualPopover } from "./popover.js";

export class TreeSelect extends HTMLElement {
    #built = false;
    #trigger: HTMLButtonElement | null = null;
    #panel: HTMLDivElement | null = null;

    // A change to label, value, placeholder, disabled, multiple, expanded or class is shown (tasks.md P50-T28).
    static get observedAttributes(): string[] {
        return [
            "input-id",
            "labelled-by",
            "label",
            "value",
            "placeholder",
            "disabled",
            "multiple",
            "expanded",
            "class",
            ...DESCRIBED,
        ];
    }

    attributeChangedCallback(name: string): void {
        const trigger = this.#trigger;
        if (!this.#built || !trigger) return;
        // A description or error state changes nothing else, so what was typed is left alone.
        if (DESCRIBED.includes(name)) return describeControl(this, trigger);
        if (name === "expanded") {
            this.expanded = this.hasAttribute("expanded");
            return;
        }
        if (!this.classList.contains("tree-select")) applySelfClassName(this, "tree-select");
        if (this.hasAttribute("multiple")) this.setAttribute("data-multiple", "true");
        else this.removeAttribute("data-multiple");
        nameControl(this, trigger);
        trigger.textContent = this.getAttribute("value") ?? this.getAttribute("placeholder") ?? "";
        trigger.disabled = this.hasAttribute("disabled");
    }

    connectedCallback(): void {
        if (this.#built) return;
        this.#built = true;

        applySelfClassName(this, "tree-select");
        if (this.hasAttribute("multiple")) this.setAttribute("data-multiple", "true");

        const trigger = document.createElement("button");
        trigger.type = "button";
        trigger.className = "tree-select-trigger";
        trigger.setAttribute("role", "combobox");
        trigger.setAttribute("aria-haspopup", "tree");
        nameControl(this, trigger);
        trigger.textContent = this.getAttribute("value") ?? this.getAttribute("placeholder") ?? "";
        trigger.disabled = this.hasAttribute("disabled");

        const panel = document.createElement("div");
        panel.className = "tree-select-panel";

        moveChildrenInto(this, panel);

        const initiallyExpanded = this.hasAttribute("expanded");
        trigger.setAttribute("aria-expanded", initiallyExpanded ? "true" : "false");
        syncManualPopover(panel, initiallyExpanded);

        this.appendChild(trigger);
        this.appendChild(panel);
        this.#trigger = trigger;
        this.#panel = panel;
        attachTreePopup(this, { onOpen: (open) => this.#announce(open) });
    }

    get expanded(): boolean {
        return this.#trigger?.getAttribute("aria-expanded") === "true";
    }

    set expanded(value: boolean) {
        if (this.expanded === value) return;
        this.#trigger?.setAttribute("aria-expanded", value ? "true" : "false");
        if (this.#panel) syncManualPopover(this.#panel, value);
        this.#announce(value);
    }

    #announce(value: boolean): void {
        this.toggleAttribute("expanded", value);
        this.dispatchEvent(
            new CustomEvent("lily-expanded-change", {
                detail: { expanded: value },
                bubbles: true,
                composed: true,
            }),
        );
    }

    get disabled(): boolean {
        return this.#trigger?.disabled ?? this.hasAttribute("disabled");
    }

    set disabled(value: boolean) {
        this.toggleAttribute("disabled", value);
        if (this.#trigger) this.#trigger.disabled = value;
    }
}
