// QuickExitLink — a link that leaves the page at once for a safe site, for a person who may be at risk from someone
// who can see their screen. Activating it dispatches `exit`, then replaces the current history entry with href, so
// Back does not return. Shift pressed on its own three times leaves from anywhere on the page, unless the
// `no-shortcut` attribute is set. The logic is lib/quick-exit.ts (shared/quick-exit.ts).
//
// Attributes:
//   href        — required. The safe page. No default.
//   label       — optional. aria-label when the visible text is not enough.
//   no-shortcut — optional. Turns off Shift three times.
// Properties:
//   onExit — optional. Called just before leaving (the `exit` event fires too).

import { quickExit, watchShiftShortcut } from "../lib/quick-exit.js";
import { moveChildrenInto, passThroughAttributes, rootClassName } from "../lib/dom-utils.js";

const HANDLED: ReadonlySet<string> = new Set(["href", "label", "no-shortcut"]);

export class QuickExitLink extends HTMLElement {
    static get observedAttributes(): string[] {
        return ["class", "href", "label", "no-shortcut"];
    }

    onExit: (() => void) | undefined;
    #watched: { destroy(): void } | undefined;

    connectedCallback(): void {
        let link = this.querySelector<HTMLAnchorElement>(":scope > a.quick-exit-link");
        if (!link) {
            link = document.createElement("a");
            passThroughAttributes(this, link, HANDLED);
            link.setAttribute("rel", "nofollow noreferrer");
            moveChildrenInto(this, link);
            link.addEventListener("click", (event) => {
                event.preventDefault();
                this.#leave();
            });
            this.append(link);
        }
        this.#sync();
    }

    disconnectedCallback(): void {
        this.#watched?.destroy();
        this.#watched = undefined;
    }

    attributeChangedCallback(): void {
        this.#sync();
    }

    #leave(): void {
        quickExit(this.getAttribute("href") ?? "", () => {
            this.onExit?.();
            this.dispatchEvent(new CustomEvent("exit", { bubbles: true }));
        });
    }

    #sync(): void {
        const link = this.querySelector<HTMLAnchorElement>(
            ":scope > a.quick-exit-link, :scope > a",
        );
        if (!link) return;
        link.className = rootClassName(this, "quick-exit-link");
        const href = this.getAttribute("href");
        if (href === null) link.removeAttribute("href");
        else link.setAttribute("href", href);
        const label = this.getAttribute("label");
        if (label === null) link.removeAttribute("aria-label");
        else link.setAttribute("aria-label", label);
        const wanted = this.isConnected && !this.hasAttribute("no-shortcut");
        if (wanted && !this.#watched)
            this.#watched = watchShiftShortcut(document, () => this.#leave());
        if (!wanted && this.#watched) {
            this.#watched.destroy();
            this.#watched = undefined;
        }
    }
}
