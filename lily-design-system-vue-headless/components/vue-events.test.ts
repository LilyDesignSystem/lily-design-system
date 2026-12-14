import { fireEvent, render, screen } from "@testing-library/vue";
import { defineComponent } from "vue";
import { describe, expect, test, vi } from "vitest";

import Banner from "./Banner.vue";
import InlineEditForm from "./InlineEditForm.vue";
import MedicalBanner from "./MedicalBanner.vue";
import TextInputWithSearch from "./TextInputWithSearch.vue";

// The callbacks these components take as props (onclose, onsearch, oncancel) name no DOM event, so a Vue listener
// (@close, @search, @cancel) fell through to the root element and never ran. Each now also emits the event.

function mount(template: string, handler: ReturnType<typeof vi.fn>) {
    const Host = defineComponent({
        components: { Banner, InlineEditForm, MedicalBanner, TextInputWithSearch },
        setup: () => ({ handler }),
        template,
    });
    return render(Host);
}

describe("Vue listeners on callback props", () => {
    test("Banner @close runs on dismiss", async () => {
        const handler = vi.fn();
        mount('<Banner dismissible close-label="Dismiss" @close="handler">News</Banner>', handler);
        await fireEvent.click(screen.getByRole("button", { name: "Dismiss" }));
        expect(handler).toHaveBeenCalledTimes(1);
    });

    test("MedicalBanner @close runs on dismiss", async () => {
        const handler = vi.fn();
        mount(
            '<MedicalBanner label="Alerts" dismissible close-label="Dismiss" @close="handler">Allergy</MedicalBanner>',
            handler,
        );
        await fireEvent.click(screen.getByRole("button", { name: "Dismiss" }));
        expect(handler).toHaveBeenCalledTimes(1);
    });

    test("TextInputWithSearch @search gets the value, once, from the button and from Enter", async () => {
        const handler = vi.fn();
        mount(
            '<TextInputWithSearch label="Site" input-label="Terms" search-label="Search" model-value="ward" @search="handler" />',
            handler,
        );
        await fireEvent.click(screen.getByRole("button", { name: "Search" }));
        await fireEvent.keyDown(screen.getByRole("textbox", { name: "Terms" }), { key: "Enter" });
        expect(handler.mock.calls).toEqual([["ward"], ["ward"]]);
    });

    test("the onsearch prop still works, and is not called twice", async () => {
        const handler = vi.fn();
        mount(
            '<TextInputWithSearch label="Site" input-label="Terms" search-label="Search" :onsearch="handler" />',
            handler,
        );
        await fireEvent.click(screen.getByRole("button", { name: "Search" }));
        expect(handler).toHaveBeenCalledTimes(1);
    });

    test("InlineEditForm @cancel runs on Escape", async () => {
        const handler = vi.fn();
        const { container } = mount(
            '<InlineEditForm label="Profile" :editing="true" @cancel="handler"><input aria-label="Name" /></InlineEditForm>',
            handler,
        );
        await fireEvent.keyDown(container.querySelector("form")!, { key: "Escape" });
        expect(handler).toHaveBeenCalledTimes(1);
    });
});
