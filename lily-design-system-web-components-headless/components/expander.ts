// Expander component
//
// A disclosure control that shows or hides additional content. The
// custom element stands in for the wrapper div directly (see
// lib/dom-utils.applySelfClassName), and builds a real <button> trigger
// plus a <div role="region"> content wrapper as its own children. The
// consumer's light-DOM children (the expandable content) are moved into
// the region once, at connect time; visibility after that is toggled
// via the `hidden` content attribute rather than truly removing the
// region — equivalent for the accessibility tree, matching this
// catalog's InlineEditForm precedent, and it avoids repeatedly
// reparenting the consumer's content.
//
// Attributes:
//   label — REQUIRED. Button text and accessible name for both the
//     button and the content region.
//   expanded — presence-based boolean; bindable.
//
//   region — "false" leaves the content unnamed, when it names itself (a fieldset with a legend).
//
// Children, read at connect time:
//   slot="trigger" — the button's content in place of label: phrasing content only, no controls.
//   slot="actions" — controls beside the button, never inside it, moved into .expander-actions.
//
// Keyboard: Enter / Space toggle (native <button> behaviour).
//
// References:
//   - components/expander/index.md (canonical contract)
//   - WAI-ARIA Disclosure Pattern: https://www.w3.org/WAI/ARIA/apg/patterns/disclosure/

import { applySelfClassName, moveChildrenInto, nextId } from "../lib/dom-utils.js";

// The controls focus-on-open looks for, in order (tasks.md P85-T7).
const FOCUSABLE =
    'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

export class Expander extends HTMLElement {
    static get observedAttributes(): string[] {
        return ["label", "expanded", "focus-on-open", "region"];
    }

    #built = false;
    #wasExpanded: boolean | null = null;
    #customTrigger = false;
    #button: HTMLButtonElement | null = null;
    #region: HTMLDivElement | null = null;

    connectedCallback(): void {
        if (this.#built) return;
        this.#built = true;

        applySelfClassName(this, "expander");

        const contentId = nextId("lily-expander-content");

        // Named children leave the light DOM before the rest moves into the region.
        const summary = Array.from(this.querySelectorAll(':scope > [slot="trigger"]'));
        const actions = Array.from(this.querySelectorAll(':scope > [slot="actions"]'));
        for (const part of [...summary, ...actions]) {
            part.removeAttribute("slot");
            part.remove();
        }

        const region = document.createElement("div");
        region.id = contentId;
        region.className = "expander-content";
        moveChildrenInto(this, region);
        this.#region = region;

        const button = document.createElement("button");
        button.type = "button";
        button.className = "expander-trigger";
        button.setAttribute("aria-controls", contentId);
        button.addEventListener("click", this.#onClick);
        button.append(...summary);
        this.#customTrigger = summary.length > 0;
        this.#button = button;

        this.appendChild(button);
        if (actions.length > 0) {
            const beside = document.createElement("div");
            beside.className = "expander-actions";
            beside.append(...actions);
            this.appendChild(beside);
        }
        this.appendChild(region);

        this.#sync();
    }

    attributeChangedCallback(): void {
        this.#sync();
    }

    #sync(): void {
        if (!this.#built) return;
        const label = this.getAttribute("label") ?? "";
        const expanded = this.hasAttribute("expanded");

        if (!this.#customTrigger) this.#button!.textContent = label;
        this.#button!.setAttribute("aria-expanded", String(expanded));
        if (this.getAttribute("region") === "false") {
            this.#region!.removeAttribute("role");
            this.#region!.removeAttribute("aria-label");
        } else {
            this.#region!.setAttribute("role", "region");
            this.#region!.setAttribute("aria-label", label);
        }
        // Focus (tasks.md P85-T7). Hiding the region would drop focus inside it to the body: it returns to the trigger.
        // With focus-on-open, opening moves focus to the region's first control. The first sync never moves focus.
        const returnFocus = !expanded && this.#region!.contains(document.activeElement);
        this.#region!.hidden = !expanded;
        const opened = expanded && this.#wasExpanded === false;
        this.#wasExpanded = expanded;
        if (returnFocus) this.#button!.focus();
        else if (opened && this.hasAttribute("focus-on-open"))
            this.#region!.querySelector<HTMLElement>(FOCUSABLE)?.focus();
    }

    #onClick = (): void => {
        this.toggleAttribute("expanded", !this.hasAttribute("expanded"));
    };
}
