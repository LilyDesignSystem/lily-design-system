// Options added after a select element is built (tasks.md P96-T58).
import { afterEach, describe, expect, test } from "vitest";

import { MultiSelect } from "./multi-select.js";
import { MultiSelectWithExtras } from "./multi-select-with-extras.js";
import { Select } from "./select.js";
import { SelectWithExtras } from "./select-with-extras.js";
import { ThemeSelect } from "./theme-select.js";

const TAGS = {
    "lily-select": Select,
    "lily-theme-select": ThemeSelect,
    "lily-select-with-extras": SelectWithExtras,
    "lily-multi-select": MultiSelect,
    "lily-multi-select-with-extras": MultiSelectWithExtras,
};
for (const [tag, element] of Object.entries(TAGS))
    if (!customElements.get(tag)) customElements.define(tag, element);

afterEach(() => {
    document.body.innerHTML = "";
});

const later = () => new Promise((resolve) => setTimeout(resolve));
const options = (...values: string[]) => values.map((value) => new Option(value, value));

function render(tag: string, attributes = "") {
    document.body.innerHTML = `<form><${tag} label="Plan" name="plan" ${attributes}></${tag}></form>`;
    const host = document.querySelector<HTMLElement & { value: string | string[] }>(tag)!;
    return { host, select: host.querySelector("select")!, form: document.querySelector("form")! };
}

describe.each(Object.keys(TAGS))("%s", (tag) => {
    const multi = tag.includes("multi");
    const b = multi ? ["b"] : "b";

    test("options appended to the host go into the select, showing the value attribute", async () => {
        const { host, select, form } = render(tag, 'value="b"');
        host.append(...options("a", "b"));
        await later();
        expect(select.options.length).toBe(2);
        expect(host.value).toEqual(b);
        select.selectedIndex = 0;
        form.reset();
        expect(host.value).toEqual(b);
    });

    test("a value set by a script before the options is shown when they arrive", async () => {
        const { host } = render(tag);
        host.value = b;
        host.append(...options("a", "b"));
        await later();
        expect(host.value).toEqual(b);
    });

    test("a value set before the element is connected is shown when the options arrive", async () => {
        const host = document.createElement(tag) as HTMLElement & { value: string | string[] };
        customElements.upgrade(host);
        host.value = b;
        document.body.append(host);
        host.append(...options("a", "b"));
        await later();
        expect(host.value).toEqual(b);
    });

    test("after the person picks, more options leave the choice alone", async () => {
        const { host, select } = render(tag, 'value="b"');
        host.append(...options("a", "b"));
        await later();
        select.value = "a";
        select.dispatchEvent(new Event("change", { bubbles: true }));
        host.append(...options("c"));
        await later();
        expect(select.options.length).toBe(3);
        expect(host.value).toEqual(multi ? ["a"] : "a");
    });

    test("a changed value attribute is what later options show", async () => {
        const { host } = render(tag, 'value="a"');
        host.setAttribute("value", "c");
        host.append(...options("a", "b"), ...options("c"));
        await later();
        expect(host.value).toEqual(multi ? ["c"] : "c");
    });

    test("with no value asked for, the select chooses as it would natively", async () => {
        const { host } = render(tag);
        const group = document.createElement("optgroup");
        group.append(...options("a", "b"));
        host.append(group);
        await later();
        expect(host.value).toEqual(multi ? [] : "a");
    });
});
