// Autosuggest component
//
// A text input that proposes matching options as users type: the WAI-ARIA
// combobox pattern with list autocomplete. The canonical HTML tag is <div>,
// and the custom element stands in for that wrapper div directly (see
// lib/dom-utils.applySelfClassName); a real <input role="combobox"> and a
// <ul role="listbox"> are built as constructed children.
//
// Suggestions are supplied as light-DOM `<li role="option">` children (this
// catalog's native-element idiom for consumer-supplied list data — see
// Select's `<option>` children) rather than a framework `onInput` callback;
// the host's initial children move into the listbox. A `MutationObserver`
// re-scans the listbox whenever the consumer swaps the options, typically in
// a "lily-input" listener, and reopens or closes it to match.
//
// Attributes:
//   label — optional when visible text names it. Accessible name of the input and the listbox, via aria-label.
//   value — initial input value; also a live `value` property.
//   placeholder — placeholder text for the input.
//   name — form field name of the input.
//
// Fires:
//   "lily-input" — CustomEvent<{ value: string }> on every input change;
//     the consumer recomputes suggestions and updates the option children.
//   "lily-select" — CustomEvent<{ value: string }> when the user chooses a
//     suggestion (Enter or click); the option's data-value (else its text)
//     fills the input.
//
// ARIA:
//   role="combobox" + aria-autocomplete="list" + aria-expanded +
//   aria-controls + aria-activedescendant (only while an option is
//   highlighted) on the input. role="listbox" on the list, hidden while
//   closed; role="option" + aria-selected on each option.
//
// Keyboard:
//   ArrowDown / ArrowUp — open the listbox / move the highlight (wrapping).
//   Alt+ArrowDown — open without moving the highlight. Alt+ArrowUp — close.
//   Home / End — jump to the first / last option (listbox open only).
//   Enter — choose the highlighted option.
//   Escape — close the listbox without choosing.
//   Blur closes; pressing an option keeps focus in the input so a click can choose it.
//
// References:
//   - components/autosuggest/index.md (canonical contract)
//   - WAI-ARIA Combobox pattern: https://www.w3.org/WAI/ARIA/apg/patterns/combobox/

import { afterFieldReset } from "../lib/after-form-reset.js";
import { autosuggestKey } from "../lib/autosuggest-keys.js";
import { optionValue } from "../lib/option-highlight.js";
import {
    nameControl,
    applySelfClassName,
    nextId,
    describeControl,
    DESCRIBED,
} from "../lib/dom-utils.js";

export class Autosuggest extends HTMLElement {
    static get observedAttributes(): string[] {
        return ["input-id", "labelled-by", "label", "placeholder", "name", ...DESCRIBED];
    }

    #built = false;
    #input: HTMLInputElement | null = null;
    #list: HTMLUListElement | null = null;
    #observer: MutationObserver | null = null;
    #wanted = false;
    #activeValue: string | undefined;
    #reset?: ReturnType<typeof afterFieldReset>;

    connectedCallback(): void {
        if (!this.#built) {
            this.#built = true;
            applySelfClassName(this, "autosuggest");

            const listboxId = nextId("autosuggest-listbox");

            // Capture the host's original children as the initial options.
            const optionChildren = Array.from(this.childNodes);

            const input = document.createElement("input");
            input.className = "autosuggest-input";
            input.type = "text";
            input.autocomplete = "off";
            input.setAttribute("role", "combobox");
            input.setAttribute("aria-autocomplete", "list");
            input.setAttribute("aria-expanded", "false");
            input.setAttribute("aria-controls", listboxId);
            input.defaultValue = this.getAttribute("value") ?? "";
            input.addEventListener("input", this.#onInput);
            input.addEventListener("keydown", this.#onKeydown);
            input.addEventListener("blur", this.#close);

            const list = document.createElement("ul");
            list.className = "autosuggest-list";
            list.id = listboxId;
            list.setAttribute("role", "listbox");
            list.hidden = true;
            list.addEventListener("mousedown", (event) => event.preventDefault());
            list.addEventListener("click", this.#onListClick);
            for (const node of optionChildren) list.appendChild(node);

            this.appendChild(input);
            this.appendChild(list);
            this.#input = input;
            this.#list = list;
        }
        if (this.#list) {
            this.#observer = new MutationObserver(this.#render);
            this.#observer.observe(this.#list, {
                childList: true,
                subtree: true,
                characterData: true,
                attributes: true,
                attributeFilter: ["role", "data-value"],
            });
        }
        this.#sync();
        this.#render();
    }

    disconnectedCallback(): void {
        this.#observer?.disconnect();
        this.#observer = null;
        this.#close();
    }

    attributeChangedCallback(name: string): void {
        // A description or error state changes nothing else, so what was typed is left alone.
        if (!DESCRIBED.includes(name)) this.#sync();
        else if (this.#input) describeControl(this, this.#input);
    }

    #sync(): void {
        if (!this.#built || !this.#input || !this.#list) return;
        nameControl(this, this.#input, this.#list);
        const placeholder = this.getAttribute("placeholder");
        if (placeholder !== null) this.#input.placeholder = placeholder;
        const name = this.getAttribute("name");
        if (name !== null) this.#input.name = name;
    }

    #options(): HTMLElement[] {
        return Array.from(this.#list?.querySelectorAll<HTMLElement>("[role='option']") ?? []);
    }

    #highlight(options: HTMLElement[]): number {
        return options.findIndex((option) => optionValue(option) === this.#activeValue);
    }

    // Writes the open state, the option ids and the highlight to the DOM.
    #render = (): void => {
        if (!this.#input || !this.#list) return;
        const options = this.#options();
        const index = this.#highlight(options);
        if (index < 0) this.#activeValue = undefined;
        if (this.#wanted && this.isConnected) {
            this.#reset ??= afterFieldReset(this.#input, this.#close, this.#input);
        } else {
            this.#reset?.();
            this.#reset = undefined;
        }
        const open = this.#wanted && options.length > 0;
        this.#input.setAttribute("aria-expanded", String(open));
        this.#list.hidden = !open;
        options.forEach((option, position) => {
            if (!option.id) option.id = nextId("autosuggest-option");
            option.setAttribute("aria-selected", String(open && position === index));
        });
        const active = open ? options[index] : undefined;
        if (active) this.#input.setAttribute("aria-activedescendant", active.id);
        else this.#input.removeAttribute("aria-activedescendant");
    };

    #onInput = (): void => {
        this.#wanted = true;
        this.#activeValue = undefined;
        this.#render();
        this.dispatchEvent(
            new CustomEvent("lily-input", {
                detail: { value: this.#input?.value ?? "" },
                bubbles: true,
                composed: true,
            }),
        );
    };

    #close = (): void => {
        this.#wanted = false;
        this.#activeValue = undefined;
        this.#render();
    };

    #choose(option: HTMLElement): void {
        if (!this.#input) return;
        const value = optionValue(option);
        this.#input.value = value;
        this.#close();
        this.dispatchEvent(
            new CustomEvent("lily-select", { detail: { value }, bubbles: true, composed: true }),
        );
    }

    #onListClick = (event: MouseEvent): void => {
        const option = (event.target as Element).closest<HTMLElement>("[role='option']");
        if (option && this.#list?.contains(option)) this.#choose(option);
    };

    #onKeydown = (event: KeyboardEvent): void => {
        this.#reset?.flush();
        const options = this.#options();
        const index = this.#highlight(options);
        const action = autosuggestKey(event, options.length, this.#wanted, index);
        if (!action) {
            if (index < 0 && this.#activeValue !== undefined) this.#render();
            return;
        }
        if (action.kind !== "close" || options.length) event.preventDefault();
        if (action.kind === "close") return this.#close();
        if (action.kind === "choose") return this.#choose(options[index]);
        this.#wanted = true;
        this.#activeValue = action.index < 0 ? undefined : optionValue(options[action.index]);
        this.#render();
    };

    get value(): string {
        return this.#input?.value ?? this.getAttribute("value") ?? "";
    }

    set value(v: string) {
        if (this.#input) this.#input.value = v;
        else this.setAttribute("value", v);
    }
}
