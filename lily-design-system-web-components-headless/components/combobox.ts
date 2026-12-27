// Combobox component
//
// A headless combobox: a text input paired with a dropdown listbox of
// suggestions, following the WAI-ARIA combobox (list autocomplete)
// pattern. The custom element stands in for the wrapper div directly
// (see lib/dom-utils.applySelfClassName) since <div> has no native
// behaviour worth preserving as a separate element; it builds a real
// <input role="combobox"> and a <div role="listbox"> as its own
// children.
//
// lib/combobox-keys.ts owns the keys, typing, blur and pointer, the module
// the catalogs share (components/combobox/AGENTS.md). Filtering the option
// list remains the consumer's responsibility: the consumer supplies and
// updates the option children, and this component navigates and selects
// among whatever is currently present.
//
// Attributes:
//   label — optional when visible text names it (input-id, labelled-by). Accessible name, via aria-label on both the input
//     and the listbox.
//   described-by — optional. Ids put in aria-describedby on the inner input, such as Field's description and
//     error (its describedBy); the host's aria-describedby is added after them
//     (tasks.md P96-T17).
//   invalid — presence-based boolean (invalid="false" counts as absent). Sets aria-invalid="true" on the inner
//     input while an error is shown.
//   value — bindable current input text; also a live `value` property.
//   open — presence-based boolean; bindable dropdown visibility. Also a
//     live `open` property.
//   input-id — optional. The id of the inner input, for a <label for> such as Field's.
//   selected — the chosen option's value (data-value, else its text); "" while nothing is chosen, and typing
//     clears it. Also a live `selected` property.
//   name — optional. With it the combobox is a form field (tasks.md P96-T45): a form-associated custom element
//     (ElementInternals), so the form sends `selected`, the option's value, never the words in the field. A form
//     reset puts the text and the selection back to what they were when the element first connected. The native
//     `form` attribute names a form elsewhere.
//   ...rest — spread onto the outer wrapper (the host itself).
//
// The listbox stays in the DOM at all times (toggled via the `hidden`
// content attribute rather than added/removed) — equivalent for both
// the accessibility tree and visual rendering, matching this catalog's
// InlineEditForm precedent, and it keeps the listbox's id valid for
// aria-controls even while closed.
//
// Consumer's children are option elements (any element carrying
// role="option") moved into the listbox once, at connect time.
//
// Fires a bubbling, composed "lily-change" CustomEvent<{ value: string }>
// when an option is selected (Enter or pointer click).
//
// References:
//   - components/combobox/index.md (canonical contract)
//   - WAI-ARIA Combobox Pattern: https://www.w3.org/WAI/ARIA/apg/patterns/combobox/

import {
    nameControl,
    applySelfClassName,
    moveChildrenInto,
    nextId,
    describeControl,
    DESCRIBED,
    type OwnDescription,
} from "../lib/dom-utils.js";
import { attachCombobox, setActiveOption } from "../lib/combobox-keys.js";
import { syncManualPopover } from "./popover.js";

export class Combobox extends HTMLElement {
    static formAssociated = true;

    static get observedAttributes(): string[] {
        return [
            "labelled-by",
            "label",
            "input-id",
            "selected",
            "name",
            "described-by",
            "invalid",
            "value",
            "open",
            "result-count",
            "status-delay",
            "results-label",
            "no-results-label",
            ...DESCRIBED,
        ];
    }

    #built = false;
    #detach?: () => void;
    #input: HTMLInputElement | null = null;
    #listbox: HTMLDivElement | null = null;
    #listboxId = nextId("lily-combobox-listbox");
    #status: HTMLParagraphElement | null = null;
    #statusTimer: ReturnType<typeof setTimeout> | undefined;
    // The form value goes through ElementInternals (tasks.md P96-T45); a browser without it sends nothing.
    #internals: ElementInternals | null =
        typeof this.attachInternals === "function" ? this.attachInternals() : null;
    #initial = { value: "", selected: "" };

    disconnectedCallback(): void {
        this.#detach?.();
        this.#detach = undefined;
        // Removed is free: no status timer outlives the element (spec/headless, unused means free).
        clearTimeout(this.#statusTimer);
        this.#statusTimer = undefined;
    }

    connectedCallback(): void {
        if (this.#built) {
            this.#connect();
            return;
        }
        this.#built = true;
        this.#initial = {
            value: this.getAttribute("value") ?? "",
            selected: this.getAttribute("selected") ?? "",
        };

        applySelfClassName(this, "combobox");

        const listbox = document.createElement("div");
        listbox.id = this.#listboxId;
        listbox.setAttribute("role", "listbox");
        moveChildrenInto(this, listbox);
        this.#listbox = listbox;

        const input = document.createElement("input");
        input.type = "text";
        input.setAttribute("role", "combobox");
        input.setAttribute("aria-autocomplete", "list");
        input.setAttribute("aria-controls", this.#listboxId);
        input.addEventListener("input", () => {
            // Typed words name no chosen option.
            this.setAttribute("selected", "");
            this.setAttribute("value", input.value);
        });
        this.#input = input;

        this.appendChild(input);
        this.appendChild(listbox);

        this.#connect();
    }

    #connect(): void {
        this.#detach = attachCombobox(this.#input!, this.#listbox!, {
            open: () => this.hasAttribute("open"),
            setOpen: (next) => this.toggleAttribute("open", next),
            choose: (value) => this.#select(value),
        });

        this.#sync();
    }

    attributeChangedCallback(name: string): void {
        // A description or error state changes nothing else, so what was typed is left alone.
        if (!DESCRIBED.includes(name)) this.#sync();
        else if (this.#input) describeControl(this, this.#input, this.#description());
    }

    // described-by and invalid are this element's own names for a description and an error state.
    #description(): OwnDescription {
        return {
            ids: this.getAttribute("described-by"),
            invalid: this.hasAttribute("invalid") && this.getAttribute("invalid") !== "false",
        };
    }

    get value(): string {
        return this.#input?.value ?? this.getAttribute("value") ?? "";
    }

    set value(v: string) {
        if (this.#input) this.#input.value = v;
        this.setAttribute("value", v);
    }

    get selected(): string {
        return this.getAttribute("selected") ?? "";
    }

    set selected(v: string) {
        this.setAttribute("selected", v);
    }

    /** The form was reset: the text and the selection go back to what they were when the element first connected. */
    formResetCallback(): void {
        this.open = false;
        this.value = this.#initial.value;
        this.selected = this.#initial.selected;
    }

    get open(): boolean {
        return this.hasAttribute("open");
    }

    set open(v: boolean) {
        this.toggleAttribute("open", v);
    }

    #sync(): void {
        if (!this.#built) return;
        const input = this.#input!;
        const listbox = this.#listbox!;

        this.#syncStatus();

        nameControl(this, input, listbox, this.#description());
        // A combobox with no name is no form field.
        this.#internals?.setFormValue?.(this.hasAttribute("name") ? this.selected : null);

        const value = this.getAttribute("value");
        // defaultValue too: a form reset restores an input to its default, so the initial value must be it.
        if (value !== null) input.defaultValue = value;
        if (value !== null && input.value !== value) input.value = value;

        const open = this.hasAttribute("open");
        input.setAttribute("aria-expanded", String(open));
        syncManualPopover(listbox, open);
        if (!open) setActiveOption(input, listbox, null);
    }

    // Result labels can be added or removed while a request is in flight.
    #syncStatus(): void {
        clearTimeout(this.#statusTimer);
        this.#statusTimer = undefined;
        if (!this.hasAttribute("results-label") && !this.hasAttribute("no-results-label")) {
            this.#status?.remove();
            this.#status = null;
            return;
        }
        if (!this.#status) {
            this.#status = this.ownerDocument.createElement("p");
            this.#status.className = "combobox-status";
            this.#status.setAttribute("role", "status");
            this.appendChild(this.#status);
        }
        const status = this.#status;
        const raw = this.getAttribute("result-count");
        if (raw === null) status.removeAttribute("data-results");
        else status.dataset.results = raw;
        const words =
            raw === null
                ? ""
                : Number(raw) === 0
                  ? this.getAttribute("no-results-label")
                  : this.getAttribute("results-label")?.replaceAll("{n}", raw);
        if (!this.isConnected || !this.open || !words) {
            status.textContent = "";
            return;
        }
        this.#statusTimer = setTimeout(
            () => {
                this.#statusTimer = undefined;
                status.textContent = words;
            },
            Number(this.getAttribute("status-delay") ?? "500"),
        );
    }

    #select(value: string): void {
        this.#input!.value = value;
        this.setAttribute("selected", value);
        this.setAttribute("value", value);
        this.dispatchEvent(
            new CustomEvent("lily-change", {
                detail: { value },
                bubbles: true,
                composed: true,
            }),
        );
    }
}
