// Svelte can report a field's value while the component is still mounting, before the element is bound:
// a range input always has a value, and a reader can type into server-rendered HTML before the script arrives.
import { render } from "@testing-library/svelte";
import { hydrate, tick, unmount, type Component } from "svelte";
import { afterEach, expect, test, vi } from "vitest";

import AccordionCheckbox from "../AccordionCheckbox/AccordionCheckbox.svelte";
import AngleSliderRangeInput from "../AngleSliderRangeInput/AngleSliderRangeInput.svelte";
import Autosuggest from "../Autosuggest/Autosuggest.svelte";
import Combobox from "../Combobox/Combobox.svelte";
import Command from "../Command/Command.svelte";
import MentionsInput from "../MentionsInput/MentionsInput.svelte";
import RangeInput from "../RangeInput/RangeInput.svelte";
import Slider from "../Slider/Slider.svelte";

afterEach(() => document.body.replaceChildren());

/** Props whose `value` is bound to `bound.value`. */
const bind = (bound: { value: unknown }, props: Record<string, unknown> = {}) => ({
    label: "Field",
    ...props,
    get value() {
        return bound.value;
    },
    set value(next) {
        bound.value = next;
    },
});

test.each([
    ["RangeInput", RangeInput],
    ["Slider", Slider],
    ["AngleSliderRangeInput", AngleSliderRangeInput],
])("%s with no value takes the one the browser gives it", (_name, component) => {
    const bound = { value: null as unknown };
    const { container } = render(component as unknown as Component, { props: bind(bound) });
    expect(bound.value).toBe(container.querySelector("input")!.valueAsNumber);
});

// What `render` from svelte/server gives for each, with a label and an empty value.
const server = {
    Autosuggest: `<!--[--><!--$s1--><div class="autosuggest"><input class="autosuggest-input" type="text" role="combobox" autocomplete="off" aria-label="Field" aria-autocomplete="list" aria-expanded="false" aria-controls="autosuggest-list-s1" value=""/> <ul class="autosuggest-list" role="listbox" id="autosuggest-list-s1" aria-label="Field" hidden=""><!--[--><!--]--></ul></div><!--]-->`,
    Combobox: `<!--[--><!--$s1--><div class="combobox"><input type="text" role="combobox" aria-label="Field" aria-expanded="false" aria-controls="combobox-listbox-s1" aria-autocomplete="list" value=""/> <!--[-1--><!--]--> <div role="listbox" popover="manual" id="combobox-listbox-s1" aria-label="Field"><!----></div> <!--[-1--><!--]--></div><!--]-->`,
    Command: `<!--[--><!--$s1--><div class="command" role="search" aria-label="Field"><input type="search" aria-controls="command-list-s1" value="" aria-label="Field" autocomplete="off"/> <div id="command-list-s1" role="listbox" aria-label="Field"><!----></div></div><!--]-->`,
    MentionsInput: `<!--[--><!--$s1--><div class="mentions-input" data-trigger-char="@"><input class="mentions-input-control" type="text" role="combobox" aria-label="Field" aria-haspopup="listbox" aria-controls="s1-suggestions" aria-expanded="false" aria-autocomplete="list" value=""/> <div class="mentions-input-suggestions" id="s1-suggestions" popover="manual"><!--[-1--><!--]--></div></div><!--]-->`,
};

test.each([
    ["Autosuggest", Autosuggest, server.Autosuggest],
    ["Combobox", Combobox, server.Combobox],
    ["Command", Command, server.Command],
    ["MentionsInput", MentionsInput, server.MentionsInput],
])("%s keeps text typed before its script arrived", (_name, component, html) => {
    const warn = vi.spyOn(console, "warn").mockReturnValue();
    const target = document.body.appendChild(document.createElement("div"));
    target.innerHTML = html;
    const input = target.querySelector("input")!;
    input.value = "asp";
    const bound = { value: "" as unknown };
    const app = hydrate(component as unknown as Component, { target, props: bind(bound) });
    // The same element, and no warning: Svelte took over the server's markup.
    expect(target.querySelector("input")).toBe(input);
    expect(warn).not.toHaveBeenCalled();
    expect(bound.value).toBe("asp");
    void unmount(app);
    warn.mockRestore();
});

test("AccordionCheckbox preserves a toggle made before hydration and keeps the original reset default", async () => {
    const target = document.body.appendChild(document.createElement("form"));
    target.innerHTML = `<!--[--><!--$s1--><div class="accordion-checkbox"><input type="checkbox" class="accordion-checkbox-input" id="accordion-checkbox-s1-checkbox" aria-controls="accordion-checkbox-s1-panel" aria-expanded="false"/> <label class="accordion-checkbox-label" for="accordion-checkbox-s1-checkbox">Show</label> <div class="accordion-checkbox-panel" id="accordion-checkbox-s1-panel" role="region" aria-labelledby="accordion-checkbox-s1-checkbox" hidden=""><!----></div></div><!--]-->`;
    const input = target.querySelector("input")!;
    input.click();
    const app = hydrate(AccordionCheckbox as unknown as Component, {
        target,
        props: { label: "Show" },
    });
    try {
        await tick();
        expect(target.querySelector("input")).toBe(input);
        expect(input.checked).toBe(true);
        expect(input.getAttribute("aria-expanded")).toBe("true");
        target.reset();
        await new Promise((resolve) => setTimeout(resolve, 5));
        expect(input.checked).toBe(false);
        expect(input.getAttribute("aria-expanded")).toBe("false");
    } finally {
        await unmount(app);
    }
});
