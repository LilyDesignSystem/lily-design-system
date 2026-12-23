// <lily-body-map>: marking regions of the body on a consumer-supplied drawing (spec/healthcare-ui item 11). Renders a
// light-DOM <fieldset class="body-map"> named by its legend; the element's children (the drawing) move into an
// aria-hidden .body-map-figure; every region is a real checkbox in a list, which submits with the form, and a click on
// a shape marked data-region toggles it. Chosen shapes get data-selected.
// Attributes: label, regions (JSON [{id,label}]), selected (JSON array of ids), name, form (external form id), disabled. Fires a bubbling "change"; the
// host's selected property reads the choice.
import { afterFieldReset } from "../lib/after-form-reset.js";
import { clickedRegion, markRegions } from "../lib/body-map-selection.js";
import { moveChildrenInto, passThroughAttributes, rootClassName } from "../lib/dom-utils.js";

// disabled is set as a property: the attribute's own text must not reach the fieldset (phi-attributes.tsv).
const HANDLED = new Set(["label", "regions", "selected", "name", "disabled"]);

function parseList<T>(raw: string | null): T[] {
    if (!raw) return [];
    try {
        const parsed = JSON.parse(raw);
        return Array.isArray(parsed) ? parsed : [];
    } catch {
        return [];
    }
}

export class BodyMap extends HTMLElement {
    #stopReset?: () => void;
    #stopDrawing?: () => void;
    #fieldset: HTMLFieldSetElement | null = null;

    // A change to label, regions, selected, name or class is shown (tasks.md P50-T28): the regions are built again. selected is
    // the default, as a checkbox's checked attribute is: a region the person ticked or unticked keeps their choice.
    static get observedAttributes(): string[] {
        return [...HANDLED, "class", "form"];
    }

    attributeChangedCallback(attribute: string): void {
        const fieldset = this.#fieldset;
        const list = fieldset?.querySelector<HTMLElement>(":scope > .body-map-regions");
        if (!fieldset || !list) return;
        if (attribute === "disabled") {
            fieldset.disabled = this.hasAttribute("disabled");
            return;
        }
        if (attribute === "form") {
            for (const field of [fieldset, ...list.querySelectorAll("input")]) this.#setForm(field);
            return;
        }
        fieldset.className = rootClassName(this, "body-map");
        const legend = fieldset.querySelector(":scope > .body-map-legend");
        if (legend) legend.textContent = this.getAttribute("label") ?? "";
        // What the person changed: a box whose state is not its default.
        const changed = new Map<string, boolean>();
        for (const box of list.querySelectorAll<HTMLInputElement>("input"))
            if (box.checked !== box.defaultChecked) changed.set(box.value, box.checked);
        list.replaceWith(this.#regions(changed));
        this.#mirror();
    }

    connectedCallback(): void {
        if (this.#fieldset) {
            this.#listen(this.#fieldset);
            return;
        }
        const fieldset = document.createElement("fieldset");
        fieldset.className = rootClassName(this, "body-map");
        passThroughAttributes(this, fieldset, HANDLED);
        fieldset.disabled = this.hasAttribute("disabled");
        const legend = document.createElement("legend");
        legend.className = "body-map-legend";
        legend.textContent = this.getAttribute("label") ?? "";
        fieldset.append(legend);

        let figure: HTMLDivElement | null = null;
        if (this.childNodes.length > 0) {
            figure = document.createElement("div");
            figure.className = "body-map-figure";
            figure.setAttribute("aria-hidden", "true");
            moveChildrenInto(this, figure);
            fieldset.append(figure);
        }

        fieldset.append(this.#regions(new Map()));

        figure?.addEventListener("click", (event) => {
            const boxes = [
                ...fieldset.querySelectorAll<HTMLInputElement>(":scope > .body-map-regions input"),
            ];
            const id = clickedRegion(
                event,
                boxes.map((box) => ({ id: box.value })),
            );
            if (id) boxes.find((box) => box.value === id)?.click();
        });

        this.appendChild(fieldset);
        this.#fieldset = fieldset;
        this.#listen(fieldset);
    }

    #listen(fieldset: HTMLFieldSetElement): void {
        this.#stopReset = afterFieldReset(fieldset, () => this.#mirror());
        this.#mirror();
    }

    disconnectedCallback(): void {
        this.#stopReset?.();
        this.#stopDrawing?.();
    }

    #setForm(field: HTMLElement): void {
        const form = this.getAttribute("form");
        if (form === null) field.removeAttribute("form");
        else field.setAttribute("form", form);
    }

    #regions(changed: Map<string, boolean>): HTMLUListElement {
        const regions = parseList<{ id: string; label: string }>(this.getAttribute("regions"));
        const chosen = new Set(parseList<string>(this.getAttribute("selected")));
        const list = document.createElement("ul");
        list.className = "body-map-regions";
        for (const region of regions) {
            const li = document.createElement("li");
            const label = document.createElement("label");
            label.className = "body-map-region";
            const input = document.createElement("input");
            input.type = "checkbox";
            this.#setForm(input);
            if (this.getAttribute("name")) input.name = this.getAttribute("name") as string;
            input.value = region.id;
            input.defaultChecked = chosen.has(region.id);
            input.checked = changed.get(region.id) ?? input.defaultChecked;
            input.addEventListener("change", () => this.#mirror());
            label.append(input, ` ${region.label}`);
            li.append(label);
            list.append(li);
        }
        return list;
    }

    get selected(): string[] {
        return [
            ...(this.#fieldset?.querySelectorAll<HTMLInputElement>(
                ":scope > .body-map-regions input:checked",
            ) ?? []),
        ].map((i) => i.value);
    }

    #mirror(): void {
        this.#stopDrawing?.();
        const figure = this.#fieldset?.querySelector(":scope > .body-map-figure");
        if (figure && this.isConnected) this.#stopDrawing = markRegions(figure, this.selected);
    }
}
