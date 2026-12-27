// Cascader component
//
// A multi-level dropdown for selecting a value from a hierarchy. The
// canonical HTML tag is <div>, and the custom element stands in for that
// wrapper div directly (see lib/dom-utils.applySelfClassName): a real
// <button class="cascader-trigger"> and a <div class="cascader-panel">
// are built as constructed children, moving the host's original
// light-DOM children (the panel's nested option lists) into the panel.
//
// Unlike react-headless's fully-controlled port (where the consumer must
// toggle `expanded` itself via `onClick`), this component self-manages
// `expanded` as a bindable host attribute — matching Dialog's `open` and
// every other interactive component in this catalog, and matching
// html-headless's real click-to-toggle script.
//
// Attributes:
//   label — optional when visible text names it. Accessible name via aria-label.
//   expanded — presence-based boolean; bindable. Shows/hides the panel.
//   disabled — presence-based boolean; disables the trigger button.
//   placeholder — shown on the trigger when no value is set.
//   value — display value shown on the trigger.
//
// Keyboard: Tab focuses the trigger; Enter/Space toggle the panel (native
// <button> behaviour); Escape on the trigger closes the panel.
//
// References:
//   - components/cascader/index.md (canonical contract)
//   - WAI-ARIA Combobox Pattern: https://www.w3.org/WAI/ARIA/apg/patterns/combobox/

import { attachTreePopup } from "../lib/widget-keys.js";
import {
    nameControl,
    applySelfClassName,
    nextId,
    describeControl,
    DESCRIBED,
} from "../lib/dom-utils.js";
import { syncManualPopover } from "./popover.js";

export class Cascader extends HTMLElement {
    static get observedAttributes(): string[] {
        return [
            "input-id",
            "labelled-by",
            "expanded",
            "label",
            "disabled",
            "placeholder",
            "value",
            ...DESCRIBED,
        ];
    }

    #built = false;
    #trigger: HTMLButtonElement | null = null;
    #panel: HTMLDivElement | null = null;

    connectedCallback(): void {
        if (!this.#built) {
            this.#built = true;
            applySelfClassName(this, "cascader");
            this.id = this.id || nextId("cascader");

            // Capture the host's original children as the panel content.
            const panelChildren = Array.from(this.childNodes);

            const trigger = document.createElement("button");
            trigger.type = "button";
            trigger.className = "cascader-trigger";
            trigger.setAttribute("role", "combobox");
            trigger.setAttribute("aria-haspopup", "tree");

            const panel = document.createElement("div");
            panel.className = "cascader-panel";
            for (const node of panelChildren) panel.appendChild(node);

            this.appendChild(trigger);
            this.appendChild(panel);
            this.#trigger = trigger;
            this.#panel = panel;
            attachTreePopup(this, {
                exclusive: true,
                onOpen: (open) => this.toggleAttribute("expanded", open),
            });
        }
        this.#sync();
    }

    attributeChangedCallback(name: string): void {
        // A description or error state changes nothing else, so what was typed is left alone.
        if (!DESCRIBED.includes(name)) this.#sync();
        else if (this.#trigger) describeControl(this, this.#trigger);
    }

    #sync(): void {
        if (!this.#built || !this.#trigger || !this.#panel) return;
        const expanded = this.hasAttribute("expanded");
        this.#trigger.setAttribute("aria-expanded", expanded ? "true" : "false");
        syncManualPopover(this.#panel, expanded);

        nameControl(this, this.#trigger);

        this.#trigger.disabled = this.hasAttribute("disabled");
        this.#trigger.textContent =
            this.getAttribute("value") || this.getAttribute("placeholder") || "";
    }
}
