// Visible names for the fieldset groups (tasks.md P85-T24): a group named by a <legend> written inside it, or by
// aria-labelledby, needs no label prop and renders no aria-label that would override the legend; a group with no name at
// all is still warned about, and an empty label renders no aria-label.
import { render } from "@testing-library/svelte";
import { createRawSnippet, type Component } from "svelte";
import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";
import { resetDevWarnings } from "./dev-warning";

const NAMES = [
    "CheckboxGroup",
    "ColorRadioGroup",
    "EmojiCharacterRadioGroup",
    "FiveFaceRatingRadioGroup",
    "FiveStarRatingRadioGroup",
    "NetPromoterScoreRadioGroup",
    "RadioGroup",
    "RedAmberGreenRadioGroup",
    "RedOrangeYellowGreenBlueRadioGroup",
];

const modules = import.meta.glob<{ default: Component<Record<string, unknown>> }>("./*/*.svelte");
const load = async (name: string) => (await modules[`./${name}/${name}.svelte`]()).default;

const content = (html: string) => createRawSnippet(() => ({ render: () => `<div>${html}</div>` }));
const withLegend = () => createRawSnippet(() => ({ render: () => "<legend>Ward</legend>" }));

let warn: ReturnType<typeof vi.spyOn>;
beforeEach(() => {
    resetDevWarnings();
    warn = vi.spyOn(console, "warn").mockImplementation(() => {});
});
afterEach(() => {
    warn.mockRestore();
    document.body.innerHTML = "";
});

const named = () =>
    warn.mock.calls.some((call: unknown[]) => String(call[0]).includes("has no accessible name"));

describe.each(NAMES)("%s", (name) => {
    test("a <legend> inside names it: no label prop, no aria-label, no warning", async () => {
        const { container } = render(await load(name), { props: { children: withLegend() } });
        const fieldset = container.querySelector("fieldset")!;
        expect(fieldset.querySelector(":scope > legend")?.textContent).toBe("Ward");
        expect(fieldset.hasAttribute("aria-label")).toBe(false);
        expect(named()).toBe(false);
    });

    test("aria-labelledby names it: no aria-label, no warning", async () => {
        const { container } = render(await load(name), {
            props: { "aria-labelledby": "heading", children: content("") },
        });
        const fieldset = container.querySelector("fieldset")!;
        expect(fieldset.getAttribute("aria-labelledby")).toBe("heading");
        expect(fieldset.hasAttribute("aria-label")).toBe(false);
        expect(named()).toBe(false);
    });

    test("a label prop still names it with aria-label", async () => {
        const { container } = render(await load(name), {
            props: { label: "Ward", children: content("") },
        });
        expect(container.querySelector("fieldset")!.getAttribute("aria-label")).toBe("Ward");
        expect(named()).toBe(false);
    });

    test("with no name at all, or an empty label, it warns and renders no aria-label", async () => {
        const { container } = render(await load(name), {
            props: { label: "", children: content("") },
        });
        expect(container.querySelector("fieldset")!.hasAttribute("aria-label")).toBe(false);
        expect(named()).toBe(true);
    });
});
