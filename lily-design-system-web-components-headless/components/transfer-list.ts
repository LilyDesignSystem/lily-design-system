// TransferList component
//
// A dual list box for moving items between two lists. Renders a
// <div role="group">; the custom element stands in for that div directly
// (see lib/dom-utils.applySelfClassName) since <div> has no native
// behaviour worth preserving as a separate element.
//
// `source`, `target`, and `actions` are "slots" per the canonical
// contract; since this catalog is light-DOM only (no shadow root, no real
// <slot>), a slotted child is marked `slot="source"` / `slot="target"` /
// `slot="actions"` and this component distributes it into the matching
// region — the same convention FeaturePhoto/InputGroup use.
//
// Attributes:
//   label — REQUIRED. Accessible name for the group, via aria-label.
//   source-label — REQUIRED. aria-label for the source <section>.
//   target-label — REQUIRED. aria-label for the target <section>.
//
// Usage:
//   <lily-transfer-list label="Assign roles" source-label="Available roles" target-label="Selected roles">
//     <ul role="listbox" slot="source">…</ul>
//     <div slot="actions"><button type="button">→</button><button type="button">←</button></div>
//     <ul role="listbox" slot="target">…</ul>
//   </lily-transfer-list>
//
// References:
//   - components/transfer-list/index.md (canonical contract)
//   - WAI-ARIA Listbox Pattern: https://www.w3.org/WAI/ARIA/apg/patterns/listbox/
//   - Ant Design Transfer: https://ant.design/components/transfer

import { applySelfClassName } from "../lib/dom-utils.js";
import { setOrRemove } from "../lib/live-element.js";

function distribute(host: Element, slotName: string, target: Element): void {
    const nodes = Array.from(host.querySelectorAll(`:scope > [slot="${slotName}"]`));
    for (const node of nodes) target.appendChild(node);
}

// Focus after a move (tasks.md P75-T6). A consumer's move button marked data-transfer-to="target" or "source" keeps focus
// while it still has work. When the move leaves it disabled, aria-disabled or gone, focus would fall to the page, so it
// follows the items into that list: its listbox, else its first focusable element.
function followMove(root: HTMLElement, event: Event): void {
    const button = (event.target as Element | null)?.closest?.(
        "[data-transfer-to]",
    ) as HTMLElement | null;
    if (!button || !root.contains(button)) return;
    const side = button.getAttribute("data-transfer-to") === "source" ? "source" : "target";
    setTimeout(() => {
        const done =
            !button.isConnected ||
            (button as HTMLButtonElement).disabled ||
            button.getAttribute("aria-disabled") === "true";
        if (!done) return;
        const active = document.activeElement;
        if (active && active !== document.body && active !== button && root.contains(active))
            return;
        const list = root.querySelector(`.transfer-list-${side}`);
        const next = list?.querySelector<HTMLElement>(
            '[role="listbox"], [tabindex="0"], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), a[href]',
        );
        next?.focus();
    }, 0);
}

export class TransferList extends HTMLElement {
    #built = false;

    // A change to label, source-label, target-label or class is shown (tasks.md P50-T28).
    static get observedAttributes(): string[] {
        return ["label", "source-label", "target-label", "class"];
    }

    attributeChangedCallback(): void {
        if (!this.#built) return;
        if (!this.classList.contains("transfer-list")) applySelfClassName(this, "transfer-list");
        setOrRemove(this, "aria-label", this.getAttribute("label"));
        const source = this.querySelector(":scope > .transfer-list-source");
        const target = this.querySelector(":scope > .transfer-list-target");
        if (source) setOrRemove(source, "aria-label", this.getAttribute("source-label"));
        if (target) setOrRemove(target, "aria-label", this.getAttribute("target-label"));
    }

    connectedCallback(): void {
        if (this.#built) return;
        this.#built = true;

        applySelfClassName(this, "transfer-list");
        this.setAttribute("role", "group");
        this.addEventListener("click", (event) => followMove(this, event));
        const label = this.getAttribute("label");
        if (label !== null) this.setAttribute("aria-label", label);

        const source = document.createElement("section");
        source.className = "transfer-list-source";
        const sourceLabel = this.getAttribute("source-label");
        if (sourceLabel !== null) source.setAttribute("aria-label", sourceLabel);

        const actions = document.createElement("div");
        actions.className = "transfer-list-actions";

        const target = document.createElement("section");
        target.className = "transfer-list-target";
        const targetLabel = this.getAttribute("target-label");
        if (targetLabel !== null) target.setAttribute("aria-label", targetLabel);

        distribute(this, "source", source);
        distribute(this, "actions", actions);
        distribute(this, "target", target);

        this.appendChild(source);
        if (actions.hasChildNodes()) this.appendChild(actions);
        this.appendChild(target);
    }
}
