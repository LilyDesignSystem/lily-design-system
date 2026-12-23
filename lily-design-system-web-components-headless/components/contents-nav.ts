// ContentsNav component
//
// A navigation landmark for a table of contents: a <nav> wrapping a
// ContentsList of ContentsListItem entries.
//
// Attributes:
//   label — REQUIRED. Accessible name for the navigation landmark (e.g.
//     "Contents", "On this page"), via aria-label.
//   spy — presence-based boolean. Scrollspy: mark the link of the section currently in view.
//   offset — number (px), default 0. Activation line below the top of the scroller (a fixed header's height).
//   root — CSS selector of a scrolling element other than the viewport. Default: the viewport.
//   current — aria-current token for the active link, default "true".
//   ...rest — spread onto the <nav>.
//
// Scrollspy (spy): the links are the consumer's own <a href="#id"> elements inside the nav. The active
//   section is the last one whose top has passed the activation line; at the bottom of the scroll range
//   the last section is active; before the first section, the first. The active link gets
//   aria-current and data-active; its ancestor <li>s get data-descendant-active. A click makes its link
//   active at once and holds it until the scroll settles. Lily never animates or moves focus. Each change
//   fires a bubbling, composed "lily-active-change" CustomEvent<{ id: string }>; `active` holds the id.
//
// References:
//   - components/contents-nav/index.md (canonical contract)
//   - WAI-ARIA Navigation Landmark: https://www.w3.org/WAI/ARIA/apg/patterns/landmark-regions/
//   - MDN nav element: https://developer.mozilla.org/en-US/docs/Web/HTML/Element/nav

import { moveChildrenInto, passThroughAttributes, rootClassName } from "../lib/dom-utils.js";

const HANDLED = new Set(["label", "spy", "offset", "root", "current"]);

import { startScrollspy } from "../lib/contents-nav-spy.js";
export {
    activeSectionIndex,
    contentsLinkId,
    contentsLinks,
    contentsTarget,
    startScrollspy,
    type ScrollspyOptions,
} from "../lib/contents-nav-spy.js";

export class ContentsNav extends HTMLElement {
    static get observedAttributes(): string[] {
        return ["spy", "offset", "root", "current"];
    }

    #stop: (() => void) | null = null;
    #active = "";

    /** The id of the section currently in view (spy only). */
    get active(): string {
        return this.#active;
    }

    #navigation(): HTMLElement | undefined {
        return Array.from(this.children).find((child): child is HTMLElement =>
            child.matches("nav.contents-nav"),
        );
    }

    connectedCallback(): void {
        if (!this.#navigation()) {
            const nav = this.ownerDocument.createElement("nav");
            nav.className = rootClassName(this, "contents-nav");
            const label = this.getAttribute("label");
            if (label !== null) nav.setAttribute("aria-label", label);
            passThroughAttributes(this, nav, HANDLED);

            moveChildrenInto(this, nav);
            this.appendChild(nav);
        }
        this.#restart();
    }

    disconnectedCallback(): void {
        this.#stop?.();
        this.#stop = null;
    }

    attributeChangedCallback(): void {
        if (this.isConnected) this.#restart();
    }

    #restart(): void {
        this.#stop?.();
        this.#stop = null;
        const nav = this.#navigation();
        if (!this.hasAttribute("spy") || !nav) {
            this.#active = "";
            return;
        }
        const rootSelector = this.getAttribute("root");
        this.#stop = startScrollspy(nav, {
            offset: Number(this.getAttribute("offset") ?? "0") || 0,
            root: rootSelector
                ? (this.getRootNode() as Document | ShadowRoot).querySelector<HTMLElement>(
                      rootSelector,
                  )
                : null,
            current: this.getAttribute("current") ?? "true",
            onClear: () => {
                this.#active = "";
            },
            onChange: (id) => {
                this.#active = id;
                this.dispatchEvent(
                    new CustomEvent("lily-active-change", {
                        detail: { id },
                        bubbles: true,
                        composed: true,
                    }),
                );
            },
        });
    }
}
