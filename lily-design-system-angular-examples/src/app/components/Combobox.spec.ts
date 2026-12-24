import { describe, expect, test } from "vitest";
import { Component } from "@angular/core";
import { TestBed } from "@angular/core/testing";

import { Combobox } from "./Combobox";

function mount(inputs: Record<string, unknown> = {}) {
    const fixture = TestBed.createComponent(Combobox);
    for (const [name, value] of Object.entries(inputs)) fixture.componentRef.setInput(name, value);
    fixture.detectChanges();
    return fixture;
}

describe("Combobox", () => {
    test("renders the div root with the base class", () => {
        const el = mount().nativeElement.querySelector("div.combobox");
        expect(el).toBeTruthy();
    });

    test("describedBy and invalid reach the input, not the wrapper (P96-T17)", () => {
        const root = mount({
            label: "Person",
            describedBy: "person-desc person-error",
            invalid: true,
        }).nativeElement as HTMLElement;
        const input = root.querySelector('input[role="combobox"]')!;
        expect(input.getAttribute("aria-describedby")).toBe("person-desc person-error");
        expect(input.getAttribute("aria-invalid")).toBe("true");
        const wrapper = root.querySelector(".combobox")!;
        expect(wrapper.hasAttribute("aria-describedby")).toBe(false);
        expect(wrapper.hasAttribute("aria-invalid")).toBe(false);
    });

    test("no describedBy or invalid renders neither attribute", () => {
        const root = mount({ label: "Fruit" }).nativeElement as HTMLElement;
        const input = root.querySelector('input[role="combobox"]')!;
        expect(input.hasAttribute("aria-describedby")).toBe(false);
        expect(input.hasAttribute("aria-invalid")).toBe(false);
    });

    test("appends the className input to the root class list", () => {
        const el = mount({ className: "extra" }).nativeElement.querySelector("div.combobox");
        expect(el.classList.contains("extra")).toBe(true);
    });

    test("the input is a labelled combobox that controls the listbox", () => {
        const root = mount({ label: "Fruit", open: true }).nativeElement as HTMLElement;
        const input = root.querySelector('input[role="combobox"]')!;
        const listbox = root.querySelector('[role="listbox"]')!;
        expect(input.getAttribute("aria-label")).toBe("Fruit");
        expect(input.getAttribute("aria-autocomplete")).toBe("list");
        expect(input.getAttribute("aria-controls")).toBe(listbox.id);
        expect(listbox.getAttribute("aria-label")).toBe("Fruit");
    });

    test("the listbox is shown (not hidden) only while open, and aria-expanded says so", () => {
        const closed = mount({ label: "Fruit" }).nativeElement as HTMLElement;
        expect(closed.querySelector('[role="listbox"]')!.hasAttribute("hidden")).toBe(true);
        expect(closed.querySelector("input")!.getAttribute("aria-expanded")).toBe("false");
        const open = mount({ label: "Fruit", open: true }).nativeElement as HTMLElement;
        expect(open.querySelector("input")!.getAttribute("aria-expanded")).toBe("true");
    });

    test("Escape closes the listbox", () => {
        const fixture = mount({ label: "Fruit", open: true });
        const input = fixture.nativeElement.querySelector("input") as HTMLInputElement;
        input.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true }));
        fixture.detectChanges();
        expect(fixture.componentInstance.open()).toBe(false);
        expect(fixture.nativeElement.querySelector('[role="listbox"]').hasAttribute("hidden")).toBe(
            true,
        );
        expect(input.getAttribute("aria-expanded")).toBe("false");
    });

    test("typing updates the value model", () => {
        const fixture = mount({ label: "Fruit" });
        const input = fixture.nativeElement.querySelector("input") as HTMLInputElement;
        input.value = "app";
        input.dispatchEvent(new Event("input"));
        expect(fixture.componentInstance.value()).toBe("app");
    });

    test("announces the consumer's count when typing pauses, and says when nothing matches", async () => {
        const fixture = mount({
            label: "Medicine",
            open: true,
            resultCount: 4,
            resultsLabel: (n: number) => `${n} matches`,
            noResultsLabel: "No matches",
            statusDelay: 0,
        });
        await new Promise((resolve) => setTimeout(resolve, 10));
        fixture.detectChanges();
        const status = (fixture.nativeElement as HTMLElement).querySelector('[role="status"]')!;
        expect(status.textContent).toBe("4 matches");
        fixture.componentRef.setInput("resultCount", 0);
        fixture.detectChanges();
        await new Promise((resolve) => setTimeout(resolve, 10));
        fixture.detectChanges();
        expect(status.textContent).toBe("No matches");
    });
});

// P96-T45: with a name, the chosen option's value goes with the form, not the words in the field.
@Component({
    standalone: true,
    imports: [Combobox],
    template: `<form>
        <lily-combobox label="Medicine" name="medicine" [(value)]="text" [(selectedValue)]="chosen" inputId="medicine">
            <div role="option" data-value="amoxicillin">Amoxicillin</div>
        </lily-combobox>
    </form>`,
})
class ComboboxInForm {
    text = "";
    chosen = "";
}

describe("Combobox as a form field (P96-T45)", () => {
    const settle = () => new Promise((resolve) => setTimeout(resolve, 0));
    async function setup(text = "", chosen = "") {
        const fixture = TestBed.createComponent(ComboboxInForm);
        fixture.componentInstance.text = text;
        fixture.componentInstance.chosen = chosen;
        fixture.detectChanges();
        await fixture.whenStable();
        const form = fixture.nativeElement.querySelector("form") as HTMLFormElement;
        const input = form.querySelector('[role="combobox"]') as HTMLInputElement;
        const key = (k: string) => {
            input.dispatchEvent(new KeyboardEvent("keydown", { key: k, bubbles: true }));
            fixture.detectChanges();
        };
        const type = (words: string) => {
            input.value = words;
            input.dispatchEvent(new Event("input", { bubbles: true }));
            fixture.detectChanges();
        };
        return { fixture, form, input, key, type };
    }

    test("typing immediately after reset wins over pending restoration", async () => {
        const { fixture, form, input, type } = await setup();
        expect(input.id).toBe("medicine");

        form.reset();
        type("fresh");
        await settle();
        fixture.detectChanges();
        expect(input.value).toBe("fresh");
        expect(new FormData(form).get("medicine")).toBe("");
    });

    test("reset drops a stale highlight before Enter and preserves fresh arrow navigation", async () => {
        const { fixture, form, input, key } = await setup();
        expect(input.id).toBe("medicine");

        key("ArrowDown");
        fixture.detectChanges();
        form.reset();
        key("Enter");
        await settle();
        fixture.detectChanges();
        expect(new FormData(form).get("medicine")).toBe("");
        expect(input.hasAttribute("aria-activedescendant")).toBe(false);
        expect(input.getAttribute("aria-expanded")).toBe("false");
        form.reset();
        key("ArrowDown");

        await settle();
        fixture.detectChanges();

        expect(input.getAttribute("aria-expanded")).toBe("true");
        expect(input.getAttribute("aria-activedescendant")).toBeTruthy();
    });

    test("choosing an option immediately after reset wins over pending restoration", async () => {
        const { fixture, form, input, key } = await setup();
        expect(input.id).toBe("medicine");

        form.reset();
        key("ArrowDown");
        key("Enter");
        await settle();
        fixture.detectChanges();
        expect(new FormData(form).get("medicine")).toBe("amoxicillin");
    });

    test("sends the chosen option's data-value, clears it when the person types, and a reset restores it", async () => {
        const { fixture, form, input, key, type } = await setup();
        expect(input.id).toBe("medicine");
        expect(new FormData(form).get("medicine")).toBe("");
        key("ArrowDown");
        key("Enter");
        expect(new FormData(form).get("medicine")).toBe("amoxicillin");
        expect(fixture.componentInstance.chosen).toBe("amoxicillin");
        type("amox");
        expect(new FormData(form).get("medicine")).toBe("");
        key("ArrowDown");
        key("Enter");
        expect(new FormData(form).get("medicine")).toBe("amoxicillin");
        form.reset();
        await settle();
        fixture.detectChanges();
        expect(new FormData(form).get("medicine")).toBe("");
        expect(input.value).toBe("");
    });

    test("a selection given first is sent, and is what a reset returns to", async () => {
        const { fixture, form, input, type } = await setup("Amoxicillin", "amoxicillin");
        expect(new FormData(form).get("medicine")).toBe("amoxicillin");
        type("x");
        expect(new FormData(form).get("medicine")).toBe("");
        form.reset();
        await settle();
        fixture.detectChanges();
        expect(new FormData(form).get("medicine")).toBe("amoxicillin");
        expect(input.value).toBe("Amoxicillin");
    });

    test("without a name there is no hidden input", () => {
        const root = mount({ label: "Medicine" }).nativeElement as HTMLElement;
        expect(root.querySelector('input[type="hidden"]')).toBeNull();
    });
});
