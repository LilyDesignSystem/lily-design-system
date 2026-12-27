import { afterEach, describe, expect, test } from "vitest";

import { SearchInput } from "./search-input.js";

if (!customElements.get("lily-search-input")) {
    customElements.define("lily-search-input", SearchInput);
}

afterEach(() => {
    document.body.innerHTML = "";
});

function render(html: string): HTMLElement {
    document.body.innerHTML = html;
    return document.body.firstElementChild as HTMLElement;
}

describe("SearchInput", () => {
    test("renders a native input type=search", () => {
        const host = render('<lily-search-input label="Search"></lily-search-input>');

        const input = host.querySelector("input") as HTMLInputElement;
        expect(input.type).toBe("search");
    });

    test("relies on the native searchbox role of type=search", () => {
        const host = render('<lily-search-input label="Search"></lily-search-input>');

        expect(host.querySelector("input")!.hasAttribute("role")).toBe(false);
    });

    test("uses label as the accessible name", () => {
        const host = render('<lily-search-input label="Search"></lily-search-input>');

        expect(host.querySelector("input")!.getAttribute("aria-label")).toBe("Search");
    });

    test("seeds the initial value from the value attribute", () => {
        const host = render('<lily-search-input label="Search" value="cats"></lily-search-input>');

        expect((host.querySelector("input") as HTMLInputElement).value).toBe("cats");
    });

    test("exposes a live value property proxying the inner input", () => {
        const host = render(
            '<lily-search-input label="Search"></lily-search-input>',
        ) as unknown as SearchInput;
        const input = host.querySelector("input") as HTMLInputElement;

        host.value = "dogs";

        expect(input.value).toBe("dogs");
        expect(host.value).toBe("dogs");
    });

    test("required and disabled propagate to the inner input", () => {
        const host = render(
            '<lily-search-input label="Search" required disabled></lily-search-input>',
        );

        const input = host.querySelector("input") as HTMLInputElement;
        expect(input.required).toBe(true);
        expect(input.disabled).toBe(true);
    });

    test("passes through rest attributes such as placeholder", () => {
        const host = render(
            '<lily-search-input label="Search" placeholder="e.g. cats"></lily-search-input>',
        );

        expect(host.querySelector("input")!.getAttribute("placeholder")).toBe("e.g. cats");
    });

    // Escape in a search field (tasks.md P96-T60), as in the Svelte and React catalogs. Firefox does not clear one itself,
    // and without stopping there the Escape also closes a dialog around the field.
    test("Escape clears text that is there, fires input and stops there; on an empty field it passes through", async () => {
        render('<lily-search-input label="Search"></lily-search-input>');
        const input = document.querySelector<HTMLInputElement>("input[type=search]")!;
        const outer = input.closest<HTMLElement>("[data-outer]") ?? input.parentElement!;
        let inputs = 0;
        let parentSaw = 0;
        input.addEventListener("input", () => (inputs += 1));
        outer.addEventListener("keydown", () => (parentSaw += 1));
        input.value = "ward";
        input.dispatchEvent(new Event("input", { bubbles: true }));
        const escape = () => {
            const event = new KeyboardEvent("keydown", {
                key: "Escape",
                bubbles: true,
                cancelable: true,
            });
            input.dispatchEvent(event);
            return event;
        };
        const first = escape();

        expect(input.value).toBe("");
        expect(inputs).toBe(2);
        expect(first.defaultPrevented).toBe(true);
        expect(parentSaw).toBe(0);
        expect(escape().defaultPrevented).toBe(false);
        expect(parentSaw).toBe(1);
    });

    test("Escape leaves a read-only field, and one the consumer has already handled, as it is", async () => {
        render('<lily-search-input label="Search"></lily-search-input>');
        const input = document.querySelector<HTMLInputElement>("input[type=search]")!;
        const press = () =>
            input.dispatchEvent(
                new KeyboardEvent("keydown", { key: "Escape", bubbles: true, cancelable: true }),
            );
        input.value = "ward";
        input.readOnly = true;
        press();
        expect(input.value).toBe("ward");
        input.readOnly = false;
        input.parentElement!.addEventListener("keydown", (event) => event.preventDefault(), {
            capture: true,
        });
        press();
        expect(input.value).toBe("ward");
    });
});
