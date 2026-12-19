// Tooltip component
//
// A small popup showing descriptive text on hover or focus. Wraps a real
// <div role="tooltip">.
//
// DEVIATION FLAG: the canonical Svelte implementation fully unmounts the
// tooltip from the DOM when `visible` is false (a framework-native `{#if}`).
// There is no equivalent primitive for an autonomous custom element without
// destroying the host itself (which would discard the consumer's element
// entirely, not just its content) — this catalog's own established idiom
// for exactly this shape is Dialog's `open` attribute toggling the real
// element's `hidden`/`open` state instead of removing it (see dialog.ts).
// This port follows that idiom: `visible` (bindable, like Dialog's `open`)
// toggles the inner element's `hidden` property, which is equivalent from
// both a visual and an assistive-technology standpoint.
//
// Attributes:
//   label — REQUIRED. The tooltip text content.
//   visible — presence-based boolean; bindable. Absent by default (the
//     tooltip starts hidden).
//   id — optional; for linking to a trigger element via aria-describedby.
//
// Keyboard: none built in — the consumer hides the tooltip on Escape by
// toggling `visible` (per the canonical contract).
//
// References:
//   - components/tooltip/index.md (canonical contract)
//   - WAI-ARIA Tooltip Pattern: https://www.w3.org/WAI/ARIA/apg/patterns/tooltip/

import { passThroughAttributes, rootClassName } from "../lib/dom-utils.js";
import { syncManualPopover } from "./popover.js";
import { tooltipTrigger, type TooltipTriggerController } from "../lib/tooltip-trigger.js";

const HANDLED = new Set(["label", "visible", "id", "trigger-id"]);

export class Tooltip extends HTMLElement {
    static get observedAttributes(): string[] {
        return ["label", "visible", "id", "trigger-id"];
    }

    #tooltip: HTMLDivElement | null = null;
    #controller: TooltipTriggerController | undefined;
    #attached: HTMLElement | string | null = null;
    #trigger: HTMLElement | null = null;
    #triggered = false;

    /**
     * The trigger element itself, instead of its id: for a trigger with no id, in a portal or a shadow root. It wins over
     * `trigger-id`; set null to let it go (tasks.md P85-T10).
     */
    get trigger(): HTMLElement | null {
        return this.#trigger;
    }

    set trigger(element: HTMLElement | null) {
        this.#trigger = element;
        this.#attach();
    }

    connectedCallback(): void {
        if (!this.#tooltip) {
            const tooltip = document.createElement("div");
            tooltip.className = rootClassName(this, "tooltip");
            tooltip.setAttribute("role", "tooltip");
            passThroughAttributes(this, tooltip, HANDLED);
            this.appendChild(tooltip);
            this.#tooltip = tooltip;
        }
        this.#sync();
        // The trigger may come after this element in the document: look once parsing has gone on.
        queueMicrotask(() => this.#attach());
    }

    disconnectedCallback(): void {
        this.#controller?.destroy();
        this.#controller = undefined;
        this.#attached = null;
        this.#triggered = false;
    }

    #attach(): void {
        const id = this.getAttribute("trigger-id");
        const wanted = this.#trigger ?? id;
        if (!this.#tooltip || !this.isConnected || wanted === this.#attached) return;
        this.#controller?.destroy();
        this.#controller = undefined;
        this.#triggered = false;
        this.#attached = wanted;
        const trigger = this.#trigger ?? (id ? document.getElementById(id) : null);
        if (trigger) {
            this.#controller = tooltipTrigger(trigger, this.#tooltip, {
                onChange: (next) => {
                    this.#triggered = next;
                    this.#sync();
                },
            });
        } else if (id) {
            console.warn(`[Lily] lily-tooltip: nothing has the id "${id}", so it never shows.`);
        }
        this.#sync();
    }

    attributeChangedCallback(name?: string): void {
        if (name === "trigger-id") this.#attach();
        this.#sync();
    }

    #sync(): void {
        const tooltip = this.#tooltip;
        if (!tooltip) return;
        tooltip.textContent = this.getAttribute("label") ?? "";
        // The `id` belongs on the ARIA tooltip node itself (what a trigger's
        // aria-describedby resolves to), not the inert host wrapper — leaving
        // it on both would be a duplicate id in the document.
        const id = this.getAttribute("id");
        if (id !== null) {
            tooltip.id = id;
            this.removeAttribute("id");
        }
        const shown =
            this.#trigger || this.hasAttribute("trigger-id")
                ? this.#triggered
                : this.hasAttribute("visible");
        syncManualPopover(tooltip, shown);
    }
}
