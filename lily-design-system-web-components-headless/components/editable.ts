// Editable component
//
// An inline-editable text element that toggles between a read-only
// display and an edit field. The canonical contract's own "HTML tag:
// <div>" is honoured as the wrapper (this catalog's autonomous custom
// elements always introduce one host node — see lib/dom-utils.ts);
// inside it, a native display <button type="button" class="editable-button">
// and an edit <input type="text" class="editable-input"> are both built once and toggled via the `hidden`
// content attribute (only one is ever visible), matching this
// catalog's InlineEditForm/Drawer precedent for "hidden is equivalent to
// conditional mount."
//
// Attributes:
//   label — optional when visible text names it. Accessible name in both display and edit modes,
//     via aria-label.
//   value — bindable current text value; also a live `value` property.
//   editing — presence-based boolean; bindable edit-mode state.
//   disabled — presence-based boolean; disables activating edit mode.
//
// Keyboard (display mode): Enter / Space activates edit mode (the button's own keys).
// Focus moves to the field on edit, and back to the button on confirm or cancel.
// Keyboard (edit mode): Enter confirms (copies the draft to `value`);
// Escape cancels (reverts the draft, discarding the edit).
//
// Fires a bubbling, composed "lily-change" CustomEvent<{ value: string }>
// when an edit is confirmed.
//
// References:
//   - components/editable/index.md (canonical contract)
//   - WAI-ARIA Button Pattern: https://www.w3.org/WAI/ARIA/apg/patterns/button/

import {
    nameControl,
    nextId,
    applySelfClassName,
    describeControl,
    DESCRIBED,
} from "../lib/dom-utils.js";
import { followReset } from "../lib/after-form-reset.js";
import { setOrRemove } from "../lib/live-element.js";

export class Editable extends HTMLElement {
    static get observedAttributes(): string[] {
        return [
            "input-id",
            "labelled-by",
            "label",
            "value",
            "editing",
            "disabled",
            "name",
            "form",
            ...DESCRIBED,
        ];
    }

    #built = false;
    #displayId = nextId("lily-editable");
    #display: HTMLButtonElement | null = null;
    #input: HTMLInputElement | null = null;
    /** What a form reset goes back to. */
    #initial = "";
    // A named control joins its form, so a reset restores what it started with, as a native field does.
    #follow = followReset(() => {
        this.setAttribute("value", this.#initial);
        if (this.#input) this.#input.value = this.#initial;
    });

    connectedCallback(): void {
        if (this.#built) {
            this.#listen();
            return;
        }
        this.#built = true;
        this.#initial = this.value;

        applySelfClassName(this, "editable");

        // A native button: focusable, with Enter and Space, so it needs no role and no keys of its own.
        const display = document.createElement("button");
        display.type = "button";
        display.className = "editable-button";
        display.addEventListener("click", this.#onActivate);
        this.#display = display;

        const input = document.createElement("input");
        input.className = "editable-input";
        input.type = "text";
        input.addEventListener("keydown", this.#onInputKeydown);
        this.#input = input;
        input.defaultValue = this.#initial;

        this.appendChild(display);
        this.appendChild(input);

        this.#sync();
    }

    disconnectedCallback(): void {
        this.#follow(null);
    }

    #listen(): void {
        const input = this.#input;
        this.#follow(input?.name ? input.form : null);
    }

    attributeChangedCallback(name: string): void {
        // A description or error state changes nothing else, so what is being typed is left alone.
        if (!DESCRIBED.includes(name)) this.#sync();
        else if (this.#built) this.#describe();
    }

    // The button that shows the value takes the description too; only the input takes the error state.
    #describe(): void {
        describeControl(this, this.#input!);
        describeControl(this, this.#display!, { state: false });
    }

    get value(): string {
        return this.getAttribute("value") ?? "";
    }

    set value(v: string) {
        this.setAttribute("value", v);
    }

    #sync(): void {
        if (!this.#built) return;
        const label = this.getAttribute("label");
        const value = this.getAttribute("value") ?? "";
        const editing = this.hasAttribute("editing");
        const disabled = this.hasAttribute("disabled");

        const display = this.#display!;
        const input = this.#input!;

        nameControl(this, input);
        describeControl(this, display, { state: false });
        // Both controls are in the page, one hidden, so the id a <label for> points to goes to the one that shows. The
        // button's name starts with its own value; the visible label labelled-by points to is added to it.
        const labelledBy = this.getAttribute("labelled-by");
        const inputId = this.getAttribute("input-id");
        const byId = !editing && !value && !labelledBy && inputId;
        display.id = byId || this.#displayId;
        if (byId) input.removeAttribute("id");
        setOrRemove(display, "aria-labelledby", labelledBy && `${display.id} ${labelledBy}`);
        setOrRemove(display, "aria-label", label && (value ? `${value}, ${label}` : label));
        display.textContent = value;
        display.disabled = disabled;

        display.hidden = editing;
        input.hidden = !editing;
        // The field stays in the page, so it holds what is shown: a form never sends a cancelled draft.
        input.value = value;
        setOrRemove(input, "name", this.getAttribute("name"));
        setOrRemove(input, "form", this.getAttribute("form"));
        input.disabled = disabled;
        this.#listen();
    }

    #startEditing(): void {
        if (this.hasAttribute("disabled")) return;
        this.setAttribute("editing", "");
        this.#input!.focus();
    }

    #confirm(): void {
        this.setAttribute("value", this.#input!.value);
        this.removeAttribute("editing");
        this.#display!.focus();
        this.dispatchEvent(
            new CustomEvent("lily-change", {
                detail: { value: this.#input!.value },
                bubbles: true,
                composed: true,
            }),
        );
    }

    #cancel(): void {
        this.removeAttribute("editing");
        this.#display!.focus();
    }

    #onActivate = (): void => {
        this.#startEditing();
    };

    #onInputKeydown = (event: KeyboardEvent): void => {
        if (event.key === "Enter") {
            event.preventDefault();
            this.#confirm();
        } else if (event.key === "Escape") {
            event.preventDefault();
            this.#cancel();
        }
    };
}
