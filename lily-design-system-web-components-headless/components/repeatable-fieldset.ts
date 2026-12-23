// <lily-repeatable-fieldset>: the "add another" pattern (tasks.md P29-T10). Builds a light-DOM <fieldset
// class="repeatable-fieldset"> holding one <fieldset class="repeatable-fieldset-item"> per item, each a clone of the element's
// <template> child, with a legend and a remove button, and an add button. Words come from templates in which "{n}" is the
// item's number, so no English is built.
// Attributes: legend, item-legend ("Medicine {n}"), add-label, remove-label ("Remove medicine {n}"), added-label and
//   removed-label (optional, announced politely), count (the starting number of items, default 1), min (default 0), max.
// Events: "add" and "remove", with detail { index }. Property: count.
import { rowChange, finishRowChange } from "../lib/repeatable-focus.js";
import { passThroughAttributes, rootClassName } from "../lib/dom-utils.js";

const HANDLED = new Set([
    "legend",
    "item-legend",
    "add-label",
    "remove-label",
    "added-label",
    "removed-label",
    "count",
    "min",
    "max",
]);
function wholeCount(value: string | null, defaultValue: number): number {
    const count = Number(value ?? defaultValue);
    return Number.isSafeInteger(count) && count >= 0 ? count : defaultValue;
}

export class RepeatableFieldset extends HTMLElement {
    #root: HTMLFieldSetElement | null = null;
    #template: HTMLTemplateElement | null = null;
    #add: HTMLButtonElement | null = null;
    #status: HTMLParagraphElement | null = null;

    get count(): number {
        return this.#items().length;
    }

    // A change to legend, item-legend, add-label, remove-label, added-label, removed-label, min, max or class is shown (tasks.md
    // P50-T28): a raised min adds items up to it. count is the starting number only, so it is read once and never takes away
    // items the person added.
    static get observedAttributes(): string[] {
        return [...HANDLED].filter((name) => name !== "count").concat("class");
    }

    attributeChangedCallback(): void {
        const root = this.#root;
        const add = this.#add;
        if (!root || !add) return;
        root.className = rootClassName(this, "repeatable-fieldset");
        const legend = root.querySelector(":scope > legend");
        if (legend) legend.textContent = this.getAttribute("legend") ?? "";
        add.textContent = this.getAttribute("add-label") ?? "";
        const wantStatus = this.hasAttribute("added-label") || this.hasAttribute("removed-label");
        if (wantStatus && !this.#status) {
            this.#status = document.createElement("p");
            this.#status.className = "repeatable-fieldset-status";
            this.#status.setAttribute("role", "status");
            root.append(this.#status);
        } else if (!wantStatus && this.#status) {
            this.#status.remove();
            this.#status = null;
        }
        for (let i = this.count, min = this.#min(); i < min; i++) this.#append();
        this.#renumber();
    }

    connectedCallback(): void {
        if (this.#root) return;
        this.#template = this.querySelector(":scope > template");
        const root = document.createElement("fieldset");
        root.className = rootClassName(this, "repeatable-fieldset");
        passThroughAttributes(this, root, HANDLED);
        const legend = document.createElement("legend");
        legend.textContent = this.getAttribute("legend") ?? "";
        root.append(legend);
        const add = document.createElement("button");
        add.type = "button";
        add.className = "repeatable-fieldset-add";
        add.textContent = this.getAttribute("add-label") ?? "";
        add.addEventListener("click", (event) => this.#addItem(event));
        root.append(add);
        if (this.hasAttribute("added-label") || this.hasAttribute("removed-label")) {
            const status = document.createElement("p");
            status.className = "repeatable-fieldset-status";
            status.setAttribute("role", "status");
            root.append(status);
            this.#status = status;
        }
        this.#root = root;
        this.#add = add;
        this.appendChild(root);
        const count = Math.max(wholeCount(this.getAttribute("count"), 1), this.#min());
        for (let i = 0; i < count; i++) this.#append();
        this.#renumber();
    }

    #min(): number {
        return wholeCount(this.getAttribute("min"), 0);
    }

    #max(): number | undefined {
        const max = this.getAttribute("max");
        return max === null ? undefined : wholeCount(max, 0);
    }

    #items(): HTMLFieldSetElement[] {
        return this.#root
            ? [
                  ...this.#root.querySelectorAll<HTMLFieldSetElement>(
                      ":scope > .repeatable-fieldset-item",
                  ),
              ]
            : [];
    }

    #words(name: string, n: number): string {
        return (this.getAttribute(name) ?? "").replaceAll("{n}", String(n));
    }

    #append(): HTMLFieldSetElement {
        const item = document.createElement("fieldset");
        item.tabIndex = -1;
        item.className = "repeatable-fieldset-item";
        const legend = document.createElement("legend");
        legend.className = "repeatable-fieldset-item-legend";
        item.append(legend);
        if (this.#template) item.append(this.#template.content.cloneNode(true));
        const remove = document.createElement("button");
        remove.type = "button";
        remove.className = "repeatable-fieldset-remove";
        remove.addEventListener("click", (event) => this.#removeItem(event, item));
        item.append(remove);
        this.#root!.insertBefore(item, this.#add);
        return item;
    }

    /** Legends, labels, data-index and the remove and add buttons' state follow the count. */
    #renumber(): void {
        const items = this.#items();
        const canRemove = items.length > this.#min();
        items.forEach((item, index) => {
            item.dataset.index = String(index);
            item.querySelector(":scope > legend")!.textContent = this.#words(
                "item-legend",
                index + 1,
            );
            const remove = item.querySelector<HTMLButtonElement>(
                ":scope > .repeatable-fieldset-remove",
            )!;
            remove.textContent = this.#words("remove-label", index + 1);
            remove.hidden = !canRemove;
        });
        const max = this.#max();
        this.#add!.disabled = max !== undefined && items.length >= max;
        this.#root!.dataset.count = String(items.length);
    }

    #addItem(event: MouseEvent): void {
        const max = this.#max();
        if (max !== undefined && this.count >= max) return;
        const change = rowChange(event, this.count);
        if (!change) return;
        this.#append();
        this.#renumber();
        const index = this.count - 1;
        if (this.#status) this.#status.textContent = this.#words("added-label", index + 1);
        finishRowChange(change);
        this.dispatchEvent(new CustomEvent("add", { bubbles: true, detail: { index } }));
    }

    #removeItem(event: MouseEvent, item: HTMLFieldSetElement): void {
        if (this.count <= this.#min()) return;
        const index = this.#items().indexOf(item);
        const change = rowChange(event, this.count, index);
        if (!change) return;
        item.remove();
        this.#renumber();
        if (this.#status) this.#status.textContent = this.#words("removed-label", index + 1);
        finishRowChange(change);
        this.dispatchEvent(new CustomEvent("remove", { bubbles: true, detail: { index } }));
    }
}
