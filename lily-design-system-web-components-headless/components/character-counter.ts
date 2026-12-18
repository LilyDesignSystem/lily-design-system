// CharacterCounter component
//
// A counter showing remaining or used characters in a text field. Renders
// a <span> whose data attributes, visible count and delayed status are
// derived from the `count` and `max` attributes.
//
// Attributes:
//   count — number, default 0. Current character count.
//   max — number, optional. Maximum allowed characters; when provided,
//     enables remaining/over-limit tracking.
//   announce-delay — number, default 1000. Milliseconds of quiet before the status takes the new count.
//   label — optional. Accessible label via aria-label.
//   threshold — number, optional. The count from which the counter speaks: below it the status is empty and
//     data-below-threshold is set.
//
// Properties:
//   format — function, optional. Your words for the count, given the shape measureText returns ({ count, max, remaining,
//     over }); without it the text is "count / max", numbers only.
//
// References:
//   - components/character-counter/index.md (canonical contract)

import { passThroughAttributes, rootClassName } from "../lib/dom-utils.js";
import type { TextLength } from "../lib/text-length.js";

const HANDLED = new Set(["count", "max", "label", "announce-delay", "threshold"]);

// The visible count (.character-counter-text) is aria-hidden; a visually hidden role="status" (.character-counter-status,
// also .screen-reader-span) takes the same text once the count has stopped changing for `announce-delay` ms (default
// 1000), so a run of keystrokes is announced once, as GOV.UK's character count does. `label` names the status.

export class CharacterCounter extends HTMLElement {
    static get observedAttributes(): string[] {
        return ["count", "max", "label", "announce-delay", "threshold"];
    }

    #span: HTMLSpanElement | null = null;
    #text: HTMLSpanElement | null = null;
    #status: HTMLSpanElement | null = null;
    #timer: ReturnType<typeof setTimeout> | undefined;
    #format: ((measure: TextLength) => string) | undefined;

    /** Your words for the count, in place of "count / max". */
    get format(): ((measure: TextLength) => string) | undefined {
        return this.#format;
    }
    set format(value: ((measure: TextLength) => string) | undefined) {
        this.#format = value;
        this.#sync();
    }

    connectedCallback(): void {
        if (!this.#span) {
            const span = document.createElement("span");
            span.className = rootClassName(this, "character-counter");
            passThroughAttributes(this, span, HANDLED);
            const text = document.createElement("span");
            text.className = "character-counter-text";
            text.setAttribute("aria-hidden", "true");
            const status = document.createElement("span");
            status.className = "character-counter-status screen-reader-span";
            status.setAttribute("role", "status");
            span.append(text, status);
            this.appendChild(span);
            this.#span = span;
            this.#text = text;
            this.#status = status;
            this.#sync(true);
        } else this.#sync();
    }

    disconnectedCallback(): void {
        clearTimeout(this.#timer);
    }

    attributeChangedCallback(): void {
        this.#sync();
    }

    /** `first`: the first text is the status's at once. */
    #sync(first = false): void {
        const span = this.#span;
        const text = this.#text;
        const status = this.#status;
        if (!span || !text || !status) return;

        const count = Number(this.getAttribute("count") ?? "0");
        const maxAttr = this.getAttribute("max");
        const label = this.getAttribute("label");

        if (label !== null) status.setAttribute("aria-label", label);
        else status.removeAttribute("aria-label");

        const max = maxAttr === null ? undefined : Number(maxAttr);
        const remaining = max === undefined ? undefined : max - count;
        const over = max !== undefined && count > max;
        const threshold = this.getAttribute("threshold");
        const belowThreshold = threshold !== null && count < Number(threshold);
        const data = {
            "data-count": count,
            "data-max": max,
            "data-remaining": remaining,
            "data-over-limit": over || undefined,
            "data-below-threshold": belowThreshold || undefined,
        };
        for (const [name, value] of Object.entries(data))
            if (value === undefined) span.removeAttribute(name);
            else span.setAttribute(name, String(value));

        const shown = this.#format
            ? this.#format({ count, max, remaining, over })
            : max === undefined
              ? String(count)
              : `${count} / ${max}`;
        text.textContent = shown;

        // The status takes the text only after announce-delay ms of quiet, and nothing below the threshold.
        clearTimeout(this.#timer);
        const next = belowThreshold ? "" : shown;
        if (first) status.textContent = next;
        else if (status.textContent !== next)
            this.#timer = setTimeout(
                () => (status.textContent = next),
                Number(this.getAttribute("announce-delay") ?? 1000),
            );
    }
}
