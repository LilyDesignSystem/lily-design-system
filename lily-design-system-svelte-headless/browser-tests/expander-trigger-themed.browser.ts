// Expander's trigger is a text disclosure in every theme (found 2026-12-17; tasks.md P96-T24). No theme styled
// .expander-trigger, so the <button> kept the browser's look: a 13.33px system font and a grey fill. Now it takes the
// page's font, no fill, a 24px target and a visible focus ring, in every reference theme.
import { flushSync, mount, unmount, createRawSnippet } from "svelte";
import { afterEach, expect, test } from "vitest";
import { userEvent } from "vitest/browser";
import Expander from "../components/Expander/Expander.svelte";
import { rgba } from "./colour";

const themes = import.meta.glob("../../themes/*.css", {
    query: "?raw",
    import: "default",
    eager: true,
}) as Record<string, string>;
const names = Object.keys(themes).sort();

let mounted: Record<string, unknown> | undefined;
let style: HTMLStyleElement | undefined;
afterEach(() => {
    if (mounted) unmount(mounted);
    mounted = undefined;
    style?.remove();
    document.body.innerHTML = "";
});

test("every theme is loaded", () => {
    expect(names.length).toBe(74);
});

test.each(names)(
    "%s: the trigger reads as text, with the page's font and a focus ring",
    async (path) => {
        style = document.createElement("style");
        style.textContent = themes[path];
        document.head.append(style);
        document.body.innerHTML =
            '<button type="button" id="before">Cyn</button><p id="text">Testun</p>';
        const target = document.createElement("div");
        document.body.append(target);
        mounted = mount(Expander, {
            target,
            props: {
                label: "Manylion y map ffordd",
                children: createRawSnippet(() => ({ render: () => "<p>Cynnwys</p>" })),
            },
        });
        flushSync();
        const trigger = target.querySelector<HTMLButtonElement>(".expander-trigger")!;
        const rest = getComputedStyle(trigger);
        const page = getComputedStyle(document.getElementById("text")!);
        expect(rest.fontFamily).toBe(page.fontFamily);
        expect(rest.fontSize).toBe(page.fontSize);
        expect(rgba(rest.backgroundColor)[3], "no fill").toBe(0);
        expect(rest.borderTopStyle === "none" || parseFloat(rest.borderTopWidth) === 0).toBe(true);
        expect(trigger.getBoundingClientRect().height).toBeGreaterThanOrEqual(24);

        document.getElementById("before")!.focus();
        await userEvent.keyboard("{Shift}");
        trigger.focus();
        expect(trigger.matches(":focus-visible")).toBe(true);
        const focused = getComputedStyle(trigger);
        expect(focused.outlineStyle).not.toBe("none");
        expect(parseFloat(focused.outlineWidth)).toBeGreaterThanOrEqual(2);
    },
);
