// AccordionCheckbox component
//
// A checkbox option that reveals an accordion panel when checked. The
// canonical HTML tag is <div>, and the custom element stands in for that
// wrapper div directly (see lib/dom-utils.applySelfClassName); the checkbox
// input, its label, and the revealable panel are all built as constructed
// children inside it, moving the host's original light-DOM children (the
// panel content) into the panel.
//
// Attributes:
//   label — REQUIRED. The checkbox label text.
//   checked — presence-based boolean; bindable. Reveals the panel when
//     present.
//   data-id — optional base id used to link the checkbox and panel
//     (auto-generated when absent so multiple instances don't collide).
//
// Fires a bubbling, composed "lily-change" CustomEvent<{ checked: boolean }>
// whenever the state changes by user interaction.
//
// Keyboard: Tab focuses the checkbox; Space toggles it (native <input
// type="checkbox"> behaviour).
//
// References:
//   - components/accordion-checkbox/index.md (canonical contract)
//   - WAI-ARIA Disclosure Pattern: https://www.w3.org/WAI/ARIA/apg/patterns/disclosure/

import { watchAccordionReset } from "../lib/accordion-reset.js";
import { applySelfClassName, nextId } from "../lib/dom-utils.js";

export class AccordionCheckbox extends HTMLElement {
    static get observedAttributes(): string[] {
        return ["checked", "label"];
    }

    #built = false;
    #input: HTMLInputElement | null = null;
    #label: HTMLLabelElement | null = null;
    #panel: HTMLDivElement | null = null;
    #stopReset?: ReturnType<typeof watchAccordionReset>;

    connectedCallback(): void {
        if (!this.#built) {
            this.#built = true;
            applySelfClassName(this, "accordion-checkbox");

            const baseId = this.getAttribute("data-id") ?? nextId("accordion-checkbox");
            const checkboxId = `${baseId}-checkbox`;
            const panelId = `${baseId}-panel`;

            // Capture the host's original children as the panel content.
            const panelChildren = Array.from(this.childNodes);

            const input = document.createElement("input");
            input.type = "checkbox";
            input.className = "accordion-checkbox-input";
            input.id = checkboxId;
            input.setAttribute("aria-controls", panelId);
            input.addEventListener("change", this.#onChange);

            const label = document.createElement("label");
            label.className = "accordion-checkbox-label";
            label.setAttribute("for", checkboxId);
            label.textContent = this.getAttribute("label") ?? "";

            const panel = document.createElement("div");
            panel.className = "accordion-checkbox-panel";
            panel.id = panelId;
            panel.setAttribute("role", "region");
            panel.setAttribute("aria-labelledby", checkboxId);
            for (const node of panelChildren) panel.appendChild(node);

            this.appendChild(input);
            this.appendChild(label);
            this.appendChild(panel);

            this.#input = input;
            this.#label = label;
            this.#panel = panel;
            input.defaultChecked = this.hasAttribute("checked");
        }
        const field = this.#input!;
        this.#stopReset = watchAccordionReset(field, () => {
            this.toggleAttribute("checked", field.checked);
            this.#sync();
        });
        this.#sync();
    }

    disconnectedCallback(): void {
        this.#stopReset?.();
        this.#stopReset = undefined;
    }

    attributeChangedCallback(name: string): void {
        // A label edit between reset and its deferred callback must leave
        // the browser's restored checkbox value alone.
        if (name === "label") {
            if (this.#label) this.#label.textContent = this.getAttribute("label") ?? "";
            return;
        }
        this.#sync();
    }

    #sync(): void {
        if (!this.#built || !this.#input || !this.#panel) return;
        const checked = this.hasAttribute("checked");
        this.#input.checked = checked;
        this.#stopReset?.sync();
        this.#input.setAttribute("aria-expanded", checked ? "true" : "false");
        const root = this.#panel.getRootNode() as Document | ShadowRoot;
        if (!checked && this.#panel.contains(root.activeElement)) this.#input.focus();
        this.#panel.hidden = !checked;
    }

    #onChange = (): void => {
        if (!this.isConnected || !this.#input || this.#input.matches(":disabled")) return;
        const checked = this.#input.checked;
        this.toggleAttribute("checked", checked);
        this.dispatchEvent(
            new CustomEvent("lily-change", { detail: { checked }, bubbles: true, composed: true }),
        );
    };
}
