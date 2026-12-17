import { afterEach, describe, expect, test, vi } from "vitest";

import { Combobox } from "./combobox.js";

if (!customElements.get("lily-combobox")) {
    customElements.define("lily-combobox", Combobox);
}

afterEach(() => {
    document.body.innerHTML = "";
});

function render(html: string): HTMLElement {
    document.body.innerHTML = html;
    return document.body.firstElementChild as HTMLElement;
}

describe("Combobox", () => {
    test("the custom element itself is the wrapper (self-is-the-wrapper) and builds an input+listbox", () => {
        const host = render(
            '<lily-combobox label="Fruit"><div role="option">Apple</div><div role="option">Banana</div></lily-combobox>',
        );

        expect(host.className).toBe("combobox");
        const input = host.querySelector("input") as HTMLInputElement;
        const listbox = host.querySelector('[role="listbox"]') as HTMLElement;
        expect(input.getAttribute("role")).toBe("combobox");
        expect(input.getAttribute("aria-autocomplete")).toBe("list");
        expect(input.getAttribute("aria-controls")).toBe(listbox.id);
    });

    test("uses label as the accessible name on both input and listbox", () => {
        const host = render('<lily-combobox label="Fruit"></lily-combobox>');

        expect(host.querySelector("input")!.getAttribute("aria-label")).toBe("Fruit");
        expect(host.querySelector('[role="listbox"]')!.getAttribute("aria-label")).toBe("Fruit");
    });

    test("described-by and invalid reach the input, not the wrapper (P96-T17)", () => {
        const host = render(
            '<lily-combobox label="Person" described-by="person-desc person-error" invalid></lily-combobox>',
        );

        const input = host.querySelector("input")!;
        expect(input.getAttribute("aria-describedby")).toBe("person-desc person-error");
        expect(input.getAttribute("aria-invalid")).toBe("true");
        expect(host.hasAttribute("aria-describedby")).toBe(false);
        expect(host.hasAttribute("aria-invalid")).toBe(false);
    });

    test("no described-by or invalid renders neither attribute, and a change is shown", () => {
        const host = render('<lily-combobox label="Fruit"></lily-combobox>');
        const input = host.querySelector("input")!;
        expect(input.hasAttribute("aria-describedby")).toBe(false);
        expect(input.hasAttribute("aria-invalid")).toBe(false);

        host.setAttribute("described-by", "fruit-error");
        host.setAttribute("invalid", "");
        expect(input.getAttribute("aria-describedby")).toBe("fruit-error");
        expect(input.getAttribute("aria-invalid")).toBe("true");

        host.removeAttribute("described-by");
        host.setAttribute("invalid", "false");
        expect(input.hasAttribute("aria-describedby")).toBe(false);
        expect(input.hasAttribute("aria-invalid")).toBe(false);
    });

    test("listbox is hidden by default, aria-expanded false; open attribute reveals it", () => {
        const closed = render('<lily-combobox label="Fruit"></lily-combobox>');
        expect(closed.querySelector('[role="listbox"]')!.hidden).toBe(true);
        expect(closed.querySelector("input")!.getAttribute("aria-expanded")).toBe("false");

        const open = render('<lily-combobox label="Fruit" open></lily-combobox>');
        expect(open.querySelector('[role="listbox"]')!.hidden).toBe(false);
        expect(open.querySelector("input")!.getAttribute("aria-expanded")).toBe("true");
    });

    test("ArrowDown opens the listbox when closed", () => {
        const host = render(
            '<lily-combobox label="Fruit"><div role="option">Apple</div></lily-combobox>',
        );
        const input = host.querySelector("input") as HTMLInputElement;

        input.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowDown", bubbles: true }));

        expect(host.hasAttribute("open")).toBe(true);
    });

    test("ArrowDown moves aria-activedescendant among the options", () => {
        const host = render(
            '<lily-combobox label="Fruit" open><div role="option">Apple</div><div role="option">Apricot</div></lily-combobox>',
        );
        const input = host.querySelector("input") as HTMLInputElement;
        const opts = host.querySelectorAll('[role="option"]');

        input.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowDown", bubbles: true }));
        expect(input.getAttribute("aria-activedescendant")).toBe(opts[0].id);

        input.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowDown", bubbles: true }));
        expect(input.getAttribute("aria-activedescendant")).toBe(opts[1].id);
    });

    test("typing opens the list and highlights nothing: choosing stays manual", () => {
        const host = render(
            '<lily-combobox label="Fruit"><div role="option">Apple</div><div role="option">Banana</div></lily-combobox>',
        );
        const input = host.querySelector("input") as HTMLInputElement;

        input.value = "ban";
        input.dispatchEvent(new Event("input", { bubbles: true }));

        expect(input.hasAttribute("aria-activedescendant")).toBe(false);
        expect(host.hasAttribute("open")).toBe(true);
    });

    test("Enter selects the active option, sets value, closes, and dispatches lily-change", () => {
        const host = render(
            '<lily-combobox label="Fruit" open><div role="option">Apple</div><div role="option">Banana</div></lily-combobox>',
        ) as unknown as Combobox;
        const input = host.querySelector("input") as HTMLInputElement;
        const handler = vi.fn();
        host.addEventListener("lily-change", handler);

        input.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowDown", bubbles: true }));
        input.dispatchEvent(new KeyboardEvent("keydown", { key: "Enter", bubbles: true }));

        expect(host.value).toBe("Apple");
        expect(host.hasAttribute("open")).toBe(false);
        expect(handler).toHaveBeenCalledTimes(1);
        expect((handler.mock.calls[0][0] as CustomEvent<{ value: string }>).detail).toEqual({
            value: "Apple",
        });
    });

    test("Escape closes the dropdown without changing the value", () => {
        const host = render(
            '<lily-combobox label="Fruit" open value="ap"><div role="option">Apple</div></lily-combobox>',
        ) as unknown as Combobox;
        const input = host.querySelector("input") as HTMLInputElement;

        input.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true }));

        expect(host.hasAttribute("open")).toBe(false);
        expect(host.value).toBe("ap");
    });

    test("exposes live value/open properties", () => {
        const host = render('<lily-combobox label="Fruit"></lily-combobox>') as unknown as Combobox;

        host.value = "Cherry";
        host.open = true;

        expect(host.value).toBe("Cherry");
        expect(host.open).toBe(true);
        expect((host.querySelector("input") as HTMLInputElement).value).toBe("Cherry");
    });

    test("announces the consumer's count when typing pauses, and says when nothing matches", async () => {
        document.body.innerHTML = `<lily-combobox label="Medicine" open result-count="4" results-label="{n} matches" no-results-label="No matches" status-delay="0"><div role="option">Aspirin</div></lily-combobox>`;
        const host = document.querySelector("lily-combobox")!;
        await new Promise((resolve) => setTimeout(resolve, 10));
        const status = host.querySelector('[role="status"]')!;
        expect(status.textContent).toBe("4 matches");
        host.setAttribute("result-count", "0");
        await new Promise((resolve) => setTimeout(resolve, 10));
        expect(status.textContent).toBe("No matches");
    });
});

// jsdom has no form-associated custom elements, so ElementInternals is stood in for: what the element sends is what it
// last gave setFormValue. A real browser's FormData reads the same value.
const sent = new WeakMap<Element, unknown>();
const realAttachInternals = HTMLElement.prototype.attachInternals;
function fakeInternals(): void {
    HTMLElement.prototype.attachInternals = function (this: HTMLElement) {
        const host = this;
        return {
            setFormValue: (value: unknown) => sent.set(host, value),
        } as unknown as ElementInternals;
    };
}
function realInternals(): void {
    HTMLElement.prototype.attachInternals = realAttachInternals;
}

// P96-T45: with a name, the chosen option's value goes with the form (ElementInternals), not the words in the field.
describe("Combobox as a form field (P96-T45)", () => {
    afterEach(realInternals);
    const options = '<div role="option" data-value="amoxicillin">Amoxicillin</div>';
    const key = (input: HTMLInputElement, k: string) =>
        input.dispatchEvent(
            new KeyboardEvent("keydown", { key: k, bubbles: true, cancelable: true }),
        );
    const type = (input: HTMLInputElement, words: string) => {
        input.value = words;
        input.dispatchEvent(new Event("input", { bubbles: true }));
    };

    test("sends the chosen option's value, clears it on typing, and a form reset restores the first state", () => {
        fakeInternals();
        expect((Combobox as unknown as { formAssociated: boolean }).formAssociated).toBe(true);
        const host = render(
            `<lily-combobox label="Medicine" name="medicine" input-id="medicine">${options}</lily-combobox>`,
        ) as Combobox;
        const input = host.querySelector("input")!;
        expect(input.id).toBe("medicine");
        expect(sent.get(host)).toBe("");
        key(input, "ArrowDown");
        key(input, "Enter");
        expect(host.selected).toBe("amoxicillin");
        expect(sent.get(host)).toBe("amoxicillin");
        type(input, "amox");
        expect(host.selected).toBe("");
        expect(sent.get(host)).toBe("");
        key(input, "ArrowDown");
        key(input, "Enter");
        host.formResetCallback();
        expect(sent.get(host)).toBe("");
        expect(host.value).toBe("");
    });

    test("a selection given first is sent, and is what a reset returns to; no name sends nothing", () => {
        fakeInternals();
        const host = render(
            `<lily-combobox label="Medicine" name="medicine" value="Amoxicillin" selected="amoxicillin">${options}</lily-combobox>`,
        ) as Combobox;
        expect(sent.get(host)).toBe("amoxicillin");
        type(host.querySelector("input")!, "x");
        expect(sent.get(host)).toBe("");
        host.formResetCallback();
        expect(sent.get(host)).toBe("amoxicillin");
        expect(host.querySelector("input")!.value).toBe("Amoxicillin");
        const plain = render(`<lily-combobox label="Medicine">${options}</lily-combobox>`);
        expect(sent.get(plain)).toBeNull();
    });
});
