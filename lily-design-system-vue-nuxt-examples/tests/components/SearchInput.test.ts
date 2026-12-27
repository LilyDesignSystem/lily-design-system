import { fireEvent, render, screen } from "@testing-library/vue";
import { describe, expect, test } from "vitest";
import { nextTick } from "vue";

import Subject from "../../components/SearchInput.vue";

describe("SearchInput", () => {
    test("renders a search input", () => {
        render(Subject, { props: { label: "Search" } });
        expect(screen.getByRole("searchbox")).toBeTruthy();
    });

    test("has aria-label", () => {
        render(Subject, { props: { label: "Search site" } });
        expect(screen.getByLabelText("Search site")).toBeTruthy();
    });

    test("supports required", () => {
        render(Subject, { props: { label: "Search", required: true } });
        expect((screen.getByRole("searchbox") as HTMLInputElement).required).toBe(true);
    });

    test("supports disabled", () => {
        render(Subject, { props: { label: "Search", disabled: true } });
        expect((screen.getByRole("searchbox") as HTMLInputElement).disabled).toBe(true);
    });

    test("passes through attributes", () => {
        render(Subject, { props: { label: "Search", "data-testid": "si" } });
        expect(screen.getByTestId("si")).toBeTruthy();
    });

    // Escape in a search field (tasks.md P96-T60), as in the Svelte and React catalogs. Firefox does not clear one itself,
    // and without stopping there the Escape also closes a dialog around the field.
    test("Escape clears text that is there, fires input and stops there; on an empty field it passes through", async () => {
        render(Subject, { props: { label: "Search" } });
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
        await nextTick();
        expect(input.value).toBe("");
        expect(inputs).toBe(2);
        expect(first.defaultPrevented).toBe(true);
        expect(parentSaw).toBe(0);
        expect(escape().defaultPrevented).toBe(false);
        expect(parentSaw).toBe(1);
    });

    test("Escape leaves a read-only field, and one the consumer has already handled, as it is", async () => {
        render(Subject, { props: { label: "Search" } });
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

    test("Escape tells v-model, after the consumer's own keydown handler, which can keep the text", async () => {
        const seen: string[] = [];
        let keep = true;
        const { emitted } = render(Subject, {
            props: { label: "Search", modelValue: "ward" },
            attrs: {
                onKeydown: (event: KeyboardEvent) => {
                    seen.push(event.key);
                    if (keep) event.preventDefault();
                },
            },
        });
        const input = screen.getByRole("searchbox") as HTMLInputElement;
        await fireEvent.keyDown(input, { key: "Escape" });
        expect(input.value).toBe("ward");
        keep = false;
        await fireEvent.keyDown(input, { key: "Escape" });
        expect(input.value).toBe("");
        expect(emitted()["update:modelValue"]).toEqual([[""]]);
        expect(seen).toEqual(["Escape", "Escape"]);
    });
});
