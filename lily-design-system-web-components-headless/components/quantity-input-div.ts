// <lily-quantity-input-div>: a quantity entered as a number and a unit, each unit with its own min, max and step (tasks.md
// P29-T8). Builds a light-DOM <div class="quantity-input-div" role="group"> with a labelled number input and, for more than
// one unit, a labelled unit <select>; one unit is text linked by aria-describedby. Nothing is converted.
// Attributes: label, magnitude-label, unit-label, units (a JSON array of { value, label, min?, max?, step? }), magnitude,
//   unit, name, required, disabled, id (read once). Properties: magnitude, unit.
import { afterFieldReset } from "../lib/after-form-reset.js";
import { nextId, passThroughAttributes, rootClassName } from "../lib/dom-utils.js";
import { setOrRemove } from "../lib/live-element.js";

type Unit = { value: string; label: string; min?: number; max?: number; step?: number | "any" };

const HANDLED = new Set([
    "label",
    "magnitude-label",
    "unit-label",
    "units",
    "magnitude",
    "unit",
    "name",
    "form",
    "required",
    "disabled",
    "id",
]);

export class QuantityInputDiv extends HTMLElement {
    #root: HTMLDivElement | null = null;
    #number: HTMLInputElement | null = null;
    #select: HTMLSelectElement | null = null;
    #baseId = "";
    #stopReset?: () => void;

    #units(): Unit[] {
        try {
            const parsed = JSON.parse(this.getAttribute("units") || "[]");
            if (!Array.isArray(parsed)) return [];
            return parsed.filter(
                (unit) => typeof unit?.value === "string" && typeof unit.label === "string",
            );
        } catch {
            return [];
        }
    }

    get magnitude(): string {
        return this.#number?.value ?? this.getAttribute("magnitude") ?? "";
    }

    get unit(): string {
        if (this.#select) return this.#select.value;
        return this.#root
            ? (this.#units()[0]?.value ?? "")
            : (this.getAttribute("unit") ?? this.#units()[0]?.value ?? "");
    }

    static get observedAttributes(): string[] {
        return [...HANDLED].filter((name) => name !== "id").concat("class");
    }

    attributeChangedCallback(name: string, before: string | null, after: string | null): void {
        if (this.#root && before !== after) this.#sync(name);
    }

    disconnectedCallback(): void {
        this.#stopReset?.();
        this.#stopReset = undefined;
    }

    connectedCallback(): void {
        if (!this.#root) {
            this.#baseId = this.getAttribute("id") || nextId("lily-quantity-input-div");
            this.removeAttribute("id");
            const root = document.createElement("div");
            root.setAttribute("role", "group");
            passThroughAttributes(this, root, HANDLED);

            const label = document.createElement("label");
            const number = document.createElement("input");
            number.className = "quantity-input-div-magnitude";
            number.id = label.htmlFor = this.#baseId + "-magnitude";
            number.type = "number";
            number.inputMode = "decimal";
            root.append(label, number);
            this.#number = number;
            this.#root = root;
            this.appendChild(root);
            this.#sync("initial");
        }
        this.#stopReset = afterFieldReset(this.#number!, this.#limit);
        this.#limit();
    }

    #field(field: HTMLInputElement | HTMLSelectElement, suffix: string): void {
        const form = this.getAttribute("form");
        if (form === null) field.removeAttribute("form");
        else field.setAttribute("form", form);
        const name = this.getAttribute("name");
        setOrRemove(field, "name", name ? name + "-" + suffix : null);
        field.disabled = this.hasAttribute("disabled");
        if (field.type !== "hidden") field.required = this.hasAttribute("required");
    }

    // Keep the native editors in place across relabelling, validation and option updates.
    #sync(changed: string): void {
        const root = this.#root!;
        const number = this.#number!;
        root.className = rootClassName(this, "quantity-input-div");
        setOrRemove(root, "aria-label", this.getAttribute("label"));
        root.firstElementChild!.textContent = this.getAttribute("magnitude-label") ?? "";
        this.#field(number, "magnitude");
        if (changed === "initial" || changed === "magnitude") {
            const pristine = number.value === number.defaultValue;
            number.defaultValue = this.getAttribute("magnitude") ?? "";
            if (pristine) number.value = number.defaultValue;
        }

        const units = this.#units();
        if (units.length > 1) {
            if (!this.#select) {
                this.#clearUnit();
                const label = document.createElement("label");
                const select = document.createElement("select");
                select.className = "quantity-input-div-unit";
                select.id = label.htmlFor = this.#baseId + "-unit";
                select.addEventListener("input", this.#limit);
                select.addEventListener("change", this.#limit);
                root.append(label, select);
                this.#select = select;
            }
            const select = this.#select;
            select.previousElementSibling!.textContent = this.getAttribute("unit-label") ?? "";
            this.#field(select, "unit");
            if (changed === "initial" || changed === "units" || changed === "unit") {
                const previous = select.options[select.selectedIndex];
                const keep = previous && !previous.defaultSelected ? previous.value : null;
                const initial =
                    units.find((u) => u.value === this.getAttribute("unit")) ?? units[0];
                const current = units.find((u) => u.value === keep) ?? initial;
                select.replaceChildren(
                    ...units.map(
                        (u) =>
                            new this.ownerDocument.defaultView!.Option(
                                u.label,
                                u.value,
                                u === initial,
                                u === current,
                            ),
                    ),
                );
            }
        } else {
            this.#clearUnit();
            if (units.length === 1) {
                const single = document.createElement("span");
                single.className = "quantity-input-div-unit";
                single.id = this.#baseId + "-unit";
                single.textContent = units[0].label;
                number.setAttribute("aria-describedby", single.id);
                root.append(single);
                if (this.getAttribute("name")) {
                    const hidden = document.createElement("input");
                    hidden.type = "hidden";
                    hidden.value = units[0].value;
                    this.#field(hidden, "unit");
                    root.append(hidden);
                }
            }
        }
        this.#limit();
    }

    #clearUnit(): void {
        this.#select?.removeEventListener("input", this.#limit);
        this.#select?.removeEventListener("change", this.#limit);
        this.#select = null;
        const number = this.#number!;
        number.removeAttribute("aria-describedby");
        while (number.nextSibling) number.nextSibling.remove();
    }

    /** The number takes the limits of the unit chosen. */
    #limit = (): void => {
        const units = this.#units();
        const chosen = units.find((u) => u.value === this.unit) ?? units[0];
        const number = this.#number;
        if (!number) return;
        for (const key of ["min", "max", "step"] as const) {
            const value = chosen?.[key];
            if (value === undefined) number.removeAttribute(key);
            else number.setAttribute(key, String(value));
        }
    };
}
