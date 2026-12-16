// Field's documented examples are executable (the Roadmaps tracker, 2026-12-16): the old ones gave their inputs literal
// ids, so in Chromium label.control was null, a label click focused nothing and the textboxes had no name.
import { afterEach, expect, test } from "vitest";
import { flushSync, mount, unmount } from "svelte";
import { page, userEvent } from "vitest/browser";
import FieldExamplesFixture from "./FieldExamplesFixture.svelte";
import fieldSource from "../components/Field/Field.svelte?raw";
import fixtureSource from "./FieldExamplesFixture.svelte?raw";

// Prettier breaks the fixture's tags over lines; compare without the white space around tags and between words.
const squash = (s: string) =>
    s
        .replace(/\s+/g, " ")
        .replace(/\s*([<>])\s*/g, "$1")
        .trim();

let app: ReturnType<typeof mount> | undefined;
afterEach(() => {
    if (app) unmount(app);
    app = undefined;
});

test("every example in Field's header comment is in the fixture, word for word", () => {
    const block = fieldSource.slice(
        fieldSource.indexOf("// Examples"),
        fieldSource.indexOf("// Keyboard:"),
    );
    const examples = block
        .split("\n")
        .slice(1)
        .map((line) => line.replace(/^\s*\/\/ {0,3}/, ""))
        .join("\n")
        .split(/\n\s*\n/)
        .map(squash)
        .filter(Boolean);
    expect(examples).toHaveLength(3);
    for (const example of examples) expect(squash(fixtureSource)).toContain(example);
});

test("the examples connect each label to its control, by click and by name", async () => {
    app = mount(FieldExamplesFixture, { target: document.body });
    flushSync();
    const labels = [...document.querySelectorAll<HTMLLabelElement>("label.field-label")];
    expect(labels).toHaveLength(2);
    for (const label of labels) {
        expect(label.control).not.toBeNull();
        await userEvent.click(label);
        expect(document.activeElement).toBe(label.control);
    }
    const name = page.getByRole("textbox", { name: "Name" });
    const email = page.getByRole("textbox", { name: "Email (required)" });
    await expect.element(name).toHaveAccessibleDescription("Enter your full name");
    await expect.element(email).toHaveAccessibleDescription("Error: Enter an email address");
    await expect.element(email).toBeRequired();
    await expect.element(email).toHaveAttribute("aria-invalid", "true");
    await expect
        .element(page.getByRole("group", { name: "Contact by" }))
        .toHaveAccessibleDescription("Choose one");
});
