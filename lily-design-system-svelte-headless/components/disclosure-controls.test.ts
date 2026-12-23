import { fireEvent, render, screen } from "@testing-library/svelte";
import { userEvent } from "@testing-library/user-event";
import { createRawSnippet } from "svelte";
import { expect, test } from "vitest";
import AccordionList from "./AccordionList/AccordionList.svelte";
import AccordionListItem from "./AccordionListItem/AccordionListItem.svelte";
import Collapsible from "./Collapsible/Collapsible.svelte";
import Details from "./Details/Details.svelte";
import Expander from "./Expander/Expander.svelte";
import ShowMore from "./ShowMore/ShowMore.svelte";

const children = createRawSnippet(() => ({ render: () => "<p>Terms</p>" }));

test("an optional accordion name is omitted while blank", async () => {
    const { rerender } = render(AccordionList, {
        props: {
            label: " ",
            children: createRawSnippet(() => ({ render: () => "<li>Terms</li>" })),
        },
    });
    const list = screen.getByRole("list");
    expect(list.hasAttribute("aria-label")).toBe(false);
    await rerender({ label: "Policies" });
    expect(screen.getByRole("list", { name: "Policies" })).toBe(list);
});

for (const [name, Subject] of Object.entries({ Details, Collapsible })) {
    test(`${name} announces an unavailable summary and only toggles when enabled`, async () => {
        const { container, rerender } = render<typeof Subject>(Subject, {
            props: { children, summary: "Policies", "aria-disabled": "true" },
        });
        const details = container.querySelector("details")!;
        const summary = container.querySelector("summary")!;
        expect(summary.getAttribute("aria-disabled")).toBe("true");
        expect(await fireEvent.keyDown(summary, { key: "Enter" })).toBe(false);
        await fireEvent.click(summary);
        expect(details.open).toBe(false);
        await rerender({ "aria-disabled": false });
        await fireEvent.click(summary);
        expect(details.open).toBe(true);
    });
}
test("a disabled accordion item blocks activation of its summary", async () => {
    const children = createRawSnippet(() => ({ render: () => "<summary>Policies</summary>" }));
    const { container, rerender } = render(AccordionListItem, {
        props: { children, "aria-disabled": true },
    });
    const summary = container.querySelector("summary")!;
    const details = container.querySelector("details")!;
    await fireEvent.click(summary);
    expect(details.open).toBe(false);
    await rerender({ "aria-disabled": "false" });
    await fireEvent.click(summary);
    expect(details.open).toBe(true);
});

for (const [name, Subject] of Object.entries({ ShowMore, Expander })) {
    test(`${name} keeps its button focusable and blocks activation until enabled`, async () => {
        const user = userEvent.setup();
        const props = {
            children,
            ...(Subject === ShowMore
                ? { moreLabel: "More", lessLabel: "Less" }
                : { label: "Policies" }),
            "aria-disabled": true,
        };
        const { rerender } = render<typeof Subject>(Subject, { props });
        const control = screen.getByRole("button");
        await user.tab();
        expect(document.activeElement).toBe(control);
        expect(control.getAttribute("aria-disabled")).toBe("true");
        await user.keyboard(" {Enter}");
        await user.click(control);
        expect(control.getAttribute("aria-expanded")).toBe("false");
        await rerender({ "aria-disabled": false });
        await user.keyboard("{Enter}");
        expect(control.getAttribute("aria-expanded")).toBe("true");
    });
}

test("focus on open skips disabled fields and does not steal focus on unrelated updates", async () => {
    const children = createRawSnippet(() => ({
        render: () =>
            '<div><fieldset disabled><input /></fieldset><input aria-label="Name" /><button type="button">Save</button></div>',
    }));
    const { rerender } = render(Expander, {
        props: { label: "Edit", children, focusOnOpen: true },
    });
    const trigger = screen.getByRole("button");
    await fireEvent.click(trigger);
    expect(document.activeElement).toBe(screen.getByRole("textbox", { name: "Name" }));
    const save = screen.getByRole("button", { name: "Save" });
    save.focus();
    await rerender({ label: "Edit profile" });
    expect(document.activeElement).toBe(save);
    await rerender({ expanded: false });
    expect(document.activeElement).toBe(trigger);
});
