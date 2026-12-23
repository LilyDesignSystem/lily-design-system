import { createRawSnippet } from "svelte";
import { render } from "svelte/server";
import { expect, test } from "vitest";
import HiddenInput from "../components/HiddenInput/HiddenInput.svelte";
import PasswordInput from "../components/PasswordInput/PasswordInput.svelte";
import MultiSelect from "../components/MultiSelect/MultiSelect.svelte";
import Select from "../components/Select/Select.svelte";
import RadioGroup from "../components/RadioGroup/RadioGroup.svelte";

test("the initial HTML keeps password and hidden fields out of visible text inputs", () => {
    const password = render(PasswordInput, { props: { label: "Secret", type: "text" } }).body;
    const hidden = render(HiddenInput, {
        props: { name: "version", value: "1", type: "text" },
    }).body;
    expect(password).toContain('type="password"');
    expect(hidden).toContain('type="hidden"');
    expect(password + hidden).not.toContain('type="text"');
});

test("single and multiple selection modes are set before hydration", () => {
    const props = {
        label: "Choice",
        children: createRawSnippet(() => ({ render: () => '<option value="a">A</option>' })),
    };
    const single = render(Select, { props: { ...props, multiple: true } }).body;
    const multiple = render(MultiSelect, { props: { ...props, multiple: false } }).body;
    expect(single).not.toMatch(/<select\b[^>]*\smultiple\b/);
    expect(multiple).toMatch(/<select\b[^>]*\smultiple\b/);
});

test("a blank group name leaves the server-rendered legend in charge of naming", () => {
    const { body } = render(RadioGroup, {
        props: {
            label: "   ",
            "aria-label": "  ",
            children: createRawSnippet(() => ({ render: () => "<legend>Size</legend>" })),
        },
    });
    expect(body).toContain("<legend>Size</legend>");
    expect(body).not.toContain("aria-label=");
});
