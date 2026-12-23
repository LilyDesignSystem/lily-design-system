// TimerButton component
//
// A native <button> with a countdown timer that automatically activates
// when it reaches zero. Renders a real <button> element (pattern 1); the
// consumer's light-DOM children become the button's visible label content.
//
// Attributes:
//   label — REQUIRED. Accessible name describing the action, via
//     aria-label.
//   duration — REQUIRED. Countdown duration in seconds.
//   disabled — presence-based boolean.
//
// Exposes the remaining time as data-remaining-seconds so consumer CSS/JS
// can render a live countdown. A manual click activates immediately;
// reaching zero activates automatically. Either path fires a bubbling,
// composed "lily-activate" CustomEvent exactly once.
//
// References:
//   - components/timer-button/index.md (canonical contract)

import { buttonCountdown } from "../lib/button-countdown.js";
import { moveChildrenInto, passThroughAttributes, rootClassName } from "../lib/dom-utils.js";
import { setOrRemove, applyLiveRegion } from "../lib/live-element.js";

const HANDLED = new Set(["atomic", "live", "label", "disabled", "duration"]);

export class TimerButton extends HTMLElement {
    #button: HTMLButtonElement | null = null;
    #remaining = 0;
    #paused?: number;
    readonly #countdown = buttonCountdown(
        (seconds) => {
            this.#remaining = seconds;
            this.#button?.setAttribute("data-remaining-seconds", String(seconds));
        },
        () =>
            this.dispatchEvent(new CustomEvent("lily-activate", { bubbles: true, composed: true })),
    );

    static get observedAttributes(): string[] {
        return [...HANDLED, "class"];
    }

    attributeChangedCallback(name: string, previous: string | null, value: string | null): void {
        if (!this.#button || previous === value) return;
        if (name === "duration") {
            this.#paused = undefined;
            this.#start();
        } else this.#syncButton();
    }

    connectedCallback(): void {
        if (!this.#button) {
            const button = this.ownerDocument.createElement("button");
            button.type = "button";
            passThroughAttributes(this, button, HANDLED);
            button.addEventListener("click", () => {
                if (!button.disabled && this.isConnected) this.#countdown.fire();
            });
            moveChildrenInto(this, button);
            this.appendChild(button);
            this.#button = button;
            this.#syncButton();
        }
        this.#start();
    }

    disconnectedCallback(): void {
        this.#paused = this.#countdown.pause();
    }

    get remainingSeconds(): number {
        return this.#remaining;
    }

    #syncButton(): void {
        const button = this.#button!;
        applyLiveRegion(this, button, "polite");
        button.className = rootClassName(this, "timer-button");
        setOrRemove(button, "aria-label", this.getAttribute("label"));
        button.disabled = this.hasAttribute("disabled");
    }

    #start(): void {
        const duration = Number(this.getAttribute("duration"));
        // This element's disabled attribute blocks manual clicks only.
        // A missing or nonpositive duration leaves activation manual.
        this.#countdown.start(this.#paused ?? duration, !this.isConnected || duration <= 0);
        this.#paused = undefined;
    }
}
