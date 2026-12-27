// Byline component
//
// An author attribution with publish and update timestamps. A plain <div>
// — the custom element stands in for the wrapper div directly (see
// lib/dom-utils.applySelfClassName). Inspired by Reuters Graphics' Byline
// component.
//
// Parts: children marked slot="published" or slot="updated" go into .byline-published and .byline-updated, and the
// rest, the authors, into .byline-authors, as in the other catalogs. They are sorted once, when first shown.
//
// Attributes:
//   label — optional. Accessible name via aria-label.
//
// References:
//   - components/byline/index.md (canonical contract)

import { applySelfClassName, followSelf } from "../lib/dom-utils.js";

export class Byline extends HTMLElement {
    #built = false;

    // A change to class is shown (tasks.md P50-T28); the content is the consumer's children.
    static get observedAttributes(): string[] {
        return ["class"];
    }

    attributeChangedCallback(name: string): void {
        if (this.#built) followSelf(this, "byline", name);
    }

    connectedCallback(): void {
        if (this.#built) return;
        this.#built = true;

        applySelfClassName(this, "byline");
        this.#sortIntoParts();
    }

    #sortIntoParts(): void {
        if (this.querySelector(":scope > .byline-authors")) return;

        const part = (name: string, nodes: Node[]): HTMLSpanElement => {
            const span = document.createElement("span");
            span.className = `byline-${name}`;
            span.append(...nodes);
            return span;
        };
        const marked = (name: string) =>
            Array.from(this.querySelectorAll(`:scope > [slot="${name}"]`));
        const published = marked("published");
        const updated = marked("updated");
        const authors = Array.from(this.childNodes).filter(
            (node) => !published.includes(node as Element) && !updated.includes(node as Element),
        );

        this.append(part("authors", authors));
        if (published.length) this.append(part("published", published));
        if (updated.length) this.append(part("updated", updated));
    }
}
