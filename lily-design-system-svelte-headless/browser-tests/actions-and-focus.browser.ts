// Actions and focus (tasks.md P96-T23; the Roadmaps tracker, "P0 · Headless and Themes — Actions and focus" and "Keep
// focus during a busy action"). ActionsAndFocusFixture.svelte is the example: a Button, a link styled as an action and an
// unstyled disclosure, in standard, compact and icon-only sizes with leading and trailing icons, and a pending action.
// The pending action keeps keyboard focus through a request that fails and through its retry, and a second activation
// (Enter, Space or a click) while it is busy starts no second request. Then every reference theme draws each variant
// from the hooks the fixture's comment lists.
import { flushSync, mount, unmount } from "svelte";
import { afterEach, expect, test } from "vitest";
import { page, server, userEvent } from "vitest/browser";
import Fixture from "./ActionsAndFocusFixture.svelte";

const themes = import.meta.glob("../../themes/*.css", {
    query: "?raw",
    import: "default",
    eager: true,
}) as Record<string, string>;
const names = Object.keys(themes).sort();

let app: Record<string, unknown> | undefined;
const added: Element[] = [];
afterEach(() => {
    if (app) unmount(app);
    app = undefined;
    for (const node of added.splice(0)) node.remove();
});

function render(props: Record<string, unknown> = {}) {
    const target = document.body.appendChild(document.createElement("div"));
    target.style.inlineSize = "320px";
    added.push(target);
    app = mount(Fixture, { target, props: props as never });
    flushSync();
    return target;
}

const byId = <T extends HTMLElement = HTMLElement>(id: string) => document.getElementById(id) as T;

test("a pending action keeps focus through a failed request and its retry, and refuses a second activation", async () => {
    const requests: { resolve: () => void; reject: (error: Error) => void }[] = [];
    const publish = () =>
        new Promise<void>((resolve, reject) => void requests.push({ resolve, reject }));
    render({ publish });
    const button = byId<HTMLButtonElement>("publish");
    const outcome = byId("outcome");

    // A key press first puts the page in keyboard modality; WebKit's Tab skips buttons, so focus() places it.
    await userEvent.keyboard("{Shift}");
    button.focus();
    await userEvent.keyboard("{Enter}");
    expect(requests).toHaveLength(1);
    await expect.poll(() => button.getAttribute("aria-busy")).toBe("true");
    expect(button.getAttribute("aria-disabled")).toBe("true");
    expect(button.disabled, "never the native disabled, which drops focus").toBe(false);
    expect(document.activeElement).toBe(button);
    expect(button.matches(":focus-visible")).toBe(true);

    // A second activation, by every route, while the first request runs.
    await userEvent.keyboard("{Enter}");
    await userEvent.keyboard(" ");
    // force: Playwright waits for an aria-disabled element to be enabled; a person's click does not.
    await userEvent.click(button, { force: true });
    expect(requests).toHaveLength(1);
    // WebKit, like Safari on macOS, never focuses a clicked button, busy or not; the keyboard checks go on from it.
    if (server.browser === "webkit") button.focus();
    expect(document.activeElement).toBe(button);

    // The request fails: the action is available again, focus has not moved, and the outcome is announced.
    requests[0].reject(new Error("offline"));
    await expect.poll(() => button.hasAttribute("aria-busy")).toBe(false);
    expect(button.hasAttribute("aria-disabled")).toBe(false);
    expect(document.activeElement).toBe(button);
    await expect
        .element(page.getByRole("status"))
        .toHaveTextContent("Publishing failed. Try again.");

    // The retry starts exactly one more request, and succeeds.
    await userEvent.keyboard(" ");
    expect(requests).toHaveLength(2);
    await userEvent.keyboard("{Enter}");
    expect(requests).toHaveLength(2);
    requests[1].resolve();
    await expect.element(page.getByRole("status")).toHaveTextContent("Published.");
    expect(document.activeElement).toBe(button);
});

test("each action has its name, and the icons are hidden from assistive technology", async () => {
    render();
    await expect.element(page.getByRole("button", { name: "Save draft" }).first()).toBeVisible();
    await expect.element(page.getByRole("button", { name: "Next step" }).first()).toBeVisible();
    await expect.element(page.getByRole("link", { name: "Create a roadmap" })).toBeVisible();
    await expect.element(page.getByRole("link", { name: "All roadmaps" })).toBeVisible();
    expect(byId("icon-only").getAttribute("aria-label")).toBe("Add item");
    const trigger = document.querySelector(".expander-trigger")!;
    expect(trigger.getAttribute("aria-expanded")).toBe("false");
    for (const svg of document.querySelectorAll("svg"))
        expect(svg.getAttribute("aria-hidden")).toBe("true");
});

test.each(names.map((path) => [path.replace(/^.*\//, ""), path] as const))(
    "%s: the theme draws each variant from its hook",
    async (_, path) => {
        const style = document.createElement("style");
        style.textContent = themes[path];
        document.head.append(style);
        added.push(style);
        render();
        const rect = (id: string) => byId(id).getBoundingClientRect();
        const css = (id: string) => getComputedStyle(byId(id));
        const rem = parseFloat(getComputedStyle(document.documentElement).fontSize);

        // Standard, with a leading and a trailing icon: the button rule's inline-flex spaces the icon from the text.
        for (const id of ["standard", "leading", "trailing"]) {
            expect(css(id).display, id).toBe("inline-flex");
            expect(parseFloat(css(id).columnGap), id).toBeGreaterThan(0);
        }
        const leading = byId("leading").querySelector("svg")!.getBoundingClientRect();
        const trailing = byId("trailing").querySelector("svg")!.getBoundingClientRect();
        expect(leading.left).toBeLessThan(rect("leading").left + rect("leading").width / 2);
        expect(trailing.right).toBeGreaterThan(rect("trailing").left + rect("trailing").width / 2);

        // Compact: the scope's density variables reach every button in it (a theme's own standard size may be smaller
        // still: the practitioner themes' is).
        for (const id of ["compact", "compact-leading", "compact-trailing"]) {
            expect(parseFloat(css(id).minHeight), id).toBeCloseTo(2 * rem, 1);
            expect(parseFloat(css(id).paddingInlineStart), id).toBeCloseTo(0.75 * rem, 1);
        }

        // Icon-only: square.
        expect(Math.abs(rect("icon-only").width - rect("icon-only").height)).toBeLessThanOrEqual(1);

        // A link styled as an action keeps a target of at least 24 by 24 CSS pixels (WCAG 2.5.8).
        expect(rect("link").height).toBeGreaterThanOrEqual(24);
        expect(rect("compact-link").height).toBeGreaterThanOrEqual(24);

        // The unstyled disclosure is not drawn as a button: the text's weight, and it wraps inside its column.
        const trigger = document.querySelector<HTMLElement>(".expander-trigger")!;
        expect(getComputedStyle(trigger).fontWeight).toBe(css("sentence").fontWeight);
        expect(getComputedStyle(trigger).whiteSpace).toBe("normal");
        expect(trigger.getBoundingClientRect().height).toBeGreaterThan(
            parseFloat(getComputedStyle(trigger).fontSize) * 2,
        );
        expect(trigger.getBoundingClientRect().width).toBeLessThanOrEqual(320);
    },
);
