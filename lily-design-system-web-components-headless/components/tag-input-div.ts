// TagInputDiv component
//
// A group holding the consumer's tags and a text field that adds to them.
// Pressing Enter with a non-empty trimmed value fires a bubbling, composed
// "lily-add" CustomEvent<{ value: string }> and clears the field, matching the
// framework ports' `onadd` callback. The event is cancelable: preventDefault()
// rejects the tag and the field keeps the text (onadd returning false, P96-T16). The tags are the consumer's: it keeps the
// collection and renders it as children, with its own remove buttons.
//
// Attributes:
//   label — optional when visible text names it. Accessible name of the group and the field, via aria-label.
//   value — initial value; also exposed as a live `value` property.
//   disabled, required — presence-based booleans, on the field.
//   placeholder, name — on the field.
//
// Keyboard:
//   Enter — when non-empty (trimmed), fires "lily-add" and clears the field
//   (unless a listener called preventDefault() on it). With
//   no text it stays a normal Enter, which submits a surrounding form. During an
//   IME composition it confirms the composition, so it adds nothing.
//
// References:
//   - components/tag-input-div/index.md (canonical contract)
//   - WAI-ARIA textbox role (implicit via input type="text"): https://www.w3.org/TR/wai-aria-1.2/#textbox

import {
    moveChildrenInto,
    passThroughAttributes,
    rootClassName,
    nameFromLabel,
} from "../lib/dom-utils.js";
import { setOrRemove } from "../lib/live-element.js";
import { applyPartAttributes, type PartAttributes } from "../lib/part-attributes.js";
import { isTagEnter, offerTags, pasteTags, tagsIn } from "../lib/tag-entry.js";

const HANDLED = new Set(["label", "value", "disabled", "required", "placeholder", "name"]);
// The attributes the component owns on its field; a consumer's cannot replace them.
const FIELD_OWN = [
    "type",
    "value",
    "aria-label",
    "aria-labelledby",
    "disabled",
    "required",
    "placeholder",
    "name",
];

export class TagInputDiv extends HTMLElement {
    #input: HTMLInputElement | null = null;
    #inputAttributes: PartAttributes | undefined;
    #undoAttributes: (() => void) | undefined;

    /**
     * Splits text into tags, such as on commas and line breaks. With it, Enter adds every tag it returns, and a paste that
     * splits into more than one adds them all instead of inserting the text. Rejected tags stay in the field, each with the
     * separator that followed it, so a retry adds none twice (tasks.md P85-T9, P96-T64).
     */
    parse: ((text: string) => string[]) | undefined;

    /**
     * More attributes for the inner `<input>` (id, autocomplete, maxlength, aria-describedby, inputmode; tasks.md P85-T9).
     */
    get inputAttributes(): PartAttributes | undefined {
        return this.#inputAttributes;
    }

    set inputAttributes(attributes: PartAttributes | undefined) {
        this.#inputAttributes = attributes;
        this.#applyAttributes();
    }

    #applyAttributes(): void {
        if (!this.#input) return;
        this.#undoAttributes?.();
        this.#undoAttributes = applyPartAttributes(this.#input, this.#inputAttributes, FIELD_OWN);
    }

    // A change to label, value (the default), disabled, required, placeholder, name or class is shown (tasks.md P50-T28).
    static get observedAttributes(): string[] {
        return [...HANDLED, "class"];
    }

    attributeChangedCallback(): void {
        const input = this.#input;
        const root = this.querySelector<HTMLElement>(":scope > div.tag-input-div");
        if (!input || !root) return;
        root.className = rootClassName(this, "tag-input-div");
        const label = this.getAttribute("label");
        setOrRemove(root, "aria-label", label);
        setOrRemove(input, "aria-label", label);
        setOrRemove(input, "aria-labelledby", label ? null : root.getAttribute("aria-labelledby"));
        input.defaultValue = this.getAttribute("value") ?? "";
        input.disabled = this.hasAttribute("disabled");
        input.required = this.hasAttribute("required");
        for (const name of ["placeholder", "name"])
            setOrRemove(input, name, this.getAttribute(name));
    }

    connectedCallback(): void {
        if (this.#input) return;

        const root = document.createElement("div");
        root.className = rootClassName(this, "tag-input-div");
        root.setAttribute("role", "group");
        const label = this.getAttribute("label");
        nameFromLabel(root, label || null);
        passThroughAttributes(this, root, HANDLED);

        const input = document.createElement("input");
        input.type = "text";
        input.className = "tag-input-div-field";
        if (label) input.setAttribute("aria-label", label);
        else setOrRemove(input, "aria-labelledby", this.getAttribute("aria-labelledby"));
        input.defaultValue = this.getAttribute("value") ?? "";
        input.disabled = this.hasAttribute("disabled");
        input.required = this.hasAttribute("required");
        for (const name of ["placeholder", "name"]) {
            const value = this.getAttribute(name);
            if (value !== null) input.setAttribute(name, value);
        }
        input.addEventListener("keydown", this.#onKeydown);
        input.addEventListener("paste", (event) => pasteTags(event, input, this.parse, this.#add));

        moveChildrenInto(this, root);
        root.appendChild(input);
        this.appendChild(root);
        this.#input = input;
        this.#applyAttributes();
    }

    get value(): string {
        return this.#input?.value ?? this.getAttribute("value") ?? "";
    }

    set value(v: string) {
        if (this.#input) this.#input.value = v;
        else this.setAttribute("value", v);
    }

    // Cancelable: a listener that calls preventDefault() rejects the tag, and the field keeps the text (tasks.md P96-T16), so
    // the person can correct it.
    #add = (tag: string): boolean =>
        this.dispatchEvent(
            new CustomEvent("lily-add", {
                detail: { value: tag },
                bubbles: true,
                cancelable: true,
                composed: true,
            }),
        );

    #onKeydown = (event: KeyboardEvent): void => {
        const input = event.currentTarget as HTMLInputElement;
        if (!isTagEnter(event, input)) return;
        const draft = input.value;
        const tags = tagsIn(draft, this.parse);
        if (tags.length === 0) return;
        event.preventDefault();
        const rest = offerTags(draft, tags, this.#add);
        if (input.value !== draft) return;
        input.value = rest;
    };
}
