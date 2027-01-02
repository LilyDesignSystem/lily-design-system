// Splitter component
//
// The host is the focusable separator. Pointer and keyboard input update
// aria-valuenow and --splitter-position, and emit splitter-change. Listen
// for splitter-commit to save the settled position.
//
// References:
//   - components/splitter/index.md (canonical contract)
//   - WAI-ARIA Window Splitter Pattern: https://www.w3.org/WAI/ARIA/apg/patterns/windowsplitter/
//   - WAI-ARIA Separator Role: https://www.w3.org/TR/wai-aria-1.2/#separator

import { attachSplitter, splitterPosition, splitterValue } from "../lib/widget-keys.js";
import { applySelfClassName } from "../lib/dom-utils.js";

export class Splitter extends HTMLElement {
    static get observedAttributes(): string[] {
        return ["label", "orientation", "value", "min", "max", "step", "unit-size"];
    }

    #built = false;
    #detach?: () => void;

    connectedCallback(): void {
        if (!this.#built) {
            applySelfClassName(this, "splitter");
            this.setAttribute("role", "separator");
            this.tabIndex = 0;
            this.#sync(true);
            this.#built = true;
        }
        this.#attach();
    }

    disconnectedCallback(): void {
        this.#detach?.();
        this.#detach = undefined;
    }

    #attach(): void {
        this.#detach = attachSplitter(this, {
            step: this.#positive("step"),
            unitSize: this.#positive("unit-size"),
        });
    }

    #positive(name: string): number | undefined {
        const raw = this.getAttribute(name);
        if (raw === null) return undefined;
        const value = Number(raw);
        if (!(value > 0) || !Number.isFinite(value)) {
            throw new RangeError(`lily-splitter: ${name} must be a positive number`);
        }
        return value;
    }

    attributeChangedCallback(name: string, before: string | null, after: string | null): void {
        if (!this.#built || before === after) return;
        if (name === "step" || name === "unit-size") {
            if (this.isConnected) this.#attach();
            // The unit also says how the position is written.
            if (name === "unit-size") this.#sync(false);
        } else this.#sync(name === "value");
    }

    #sync(resetPosition: boolean): void {
        const label = this.getAttribute("label");
        if (label === null) this.removeAttribute("aria-label");
        else this.setAttribute("aria-label", label);
        this.setAttribute("aria-orientation", this.getAttribute("orientation") ?? "vertical");

        const read = (name: string, fallback: number) => {
            const value = Number(this.getAttribute(name) ?? fallback);
            return Number.isFinite(value) ? value : fallback;
        };
        const min = read("min", 0);
        const max = read("max", 100);
        // Keep the user's position on label and range changes.
        const value = splitterValue(read(resetPosition ? "value" : "aria-valuenow", 50), min, max);
        this.setAttribute("aria-valuemin", String(min));
        this.setAttribute("aria-valuemax", String(max));
        this.setAttribute("aria-valuenow", String(value));
        this.style.setProperty(
            "--splitter-position",
            splitterPosition(value, this.#positive("unit-size")),
        );
    }
}
