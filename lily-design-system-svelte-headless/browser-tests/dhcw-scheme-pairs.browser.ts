// NHS Wales DHCW Light and Dark share one structure and switch their colour roles together (tasks.md P96-T5; the Roadmaps
// DHCW tracker, "Share structure across colour schemes"). Every rule after a theme's colour scheme roles is the same in
// both (bin/check-theme rule 31); here each colour pair is measured on the surface it really sits on: disabled controls
// on the page and on a card, a card inside a dialog, every status tag, success text, a statistic and a details summary,
// and the header navigation, which the Dark theme once lacked. The geometry of a button, a tag and a card is the same in
// both schemes.
import { afterEach, expect, test } from "vitest";
import dhcw from "../../themes/united-kingdom-national-health-service-wales-dhcw-design-system.css?raw";
import dhcwDark from "../../themes/united-kingdom-national-health-service-wales-dhcw-design-system-dark.css?raw";
import { contrast, over, rgba } from "./colour";

const SCHEMES = Object.entries({ "DHCW Light": dhcw, "DHCW Dark": dhcwDark });
const TONES = [
    "white",
    "grey",
    "green",
    "aqua-green",
    "blue",
    "purple",
    "pink",
    "red",
    "orange",
    "yellow",
];

let style: HTMLStyleElement | undefined;
afterEach(() => {
    style?.remove();
    for (const dialog of document.querySelectorAll("dialog")) dialog.close();
    document.body.innerHTML = "";
});

function render(css: string) {
    style = document.createElement("style");
    style.textContent = css;
    document.head.append(style);
    document.body.innerHTML = `
        <header class="header"><nav class="navigation-menu" aria-label="Prif lywio"><ul class="navigation-menu-list">
            <li><a id="nav-current" href="#a" aria-current="page">Mapiau ffyrdd</a></li></ul></nav></header>
        <main id="page">
            <button type="button" class="button" id="page-disabled" disabled>Cadw</button>
            <div class="card" id="card"><button type="button" class="button" id="card-disabled" disabled>Cadw</button></div>
            ${TONES.map((t) => `<span class="tag" data-tone="${t}" id="tag-${t}">Ar y gweill</span>`).join(" ")}
            <ul class="validation-list"><li class="validation-list-item" data-status="passed" id="passed">Mae’r cyfrinair yn ddigon hir</li></ul>
            <div class="statistic"><span data-part="value" id="statistic">42</span></div>
            <details class="details"><summary id="summary">Rhagor o wybodaeth</summary><p>Testun</p></details>
        </main>
        <dialog class="dialog" id="dialog" aria-label="Golygu">
            <div class="card" id="dialog-card"><p id="dialog-text">Manylion y prosiect</p>
            <a class="action-link" id="dialog-link" href="#b">Golygu’r manylion</a></div>
        </dialog>`;
    (document.getElementById("dialog") as HTMLDialogElement).showModal();
}

const byId = (id: string) => document.getElementById(id)!;

// The opaque colour behind `element`, from its own background out through its ancestors to the page surface.
function ground(element: Element) {
    const layers = [];
    for (let node: Element | null = element; node; node = node.parentElement) {
        const c = rgba(getComputedStyle(node).backgroundColor);
        if (c[3] > 0) layers.push(c);
        if (c[3] === 255) break;
    }
    const probe = document.createElement("span");
    probe.style.color = "var(--lily-surface)";
    document.body.append(probe);
    let colour = rgba(getComputedStyle(probe).color);
    probe.remove();
    for (const layer of layers.reverse()) colour = over(layer, colour);
    return colour;
}
const ratio = (id: string) => contrast(rgba(getComputedStyle(byId(id)).color), ground(byId(id)));

test.each(SCHEMES)("%s: each colour pair reads on the surface it sits on", (_, css) => {
    render(css);
    // A disabled control is exempt from WCAG 1.4.3, but a person still has to read it: 3:1 on the page and on a card.
    expect(ratio("page-disabled"), "disabled button on the page").toBeGreaterThanOrEqual(3);
    expect(ratio("card-disabled"), "disabled button on a card").toBeGreaterThanOrEqual(3);
    // A card inside a dialog: its text and its link at 4.5:1 on the card.
    expect(ratio("dialog-text"), "card text in a dialog").toBeGreaterThanOrEqual(4.5);
    expect(ratio("dialog-link"), "card link in a dialog").toBeGreaterThanOrEqual(4.5);
    // Every status tag: its text on its fill at 4.5:1, and its border against the page at 3:1 (WCAG 1.4.11).
    for (const tone of TONES) {
        const tag = byId(`tag-${tone}`);
        expect(ratio(`tag-${tone}`), `${tone} tag text`).toBeGreaterThanOrEqual(4.5);
        const border = rgba(getComputedStyle(tag).borderTopColor);
        const fill = rgba(getComputedStyle(tag).backgroundColor);
        const page = ground(byId("page"));
        expect(
            Math.max(contrast(border, page), contrast(fill, page)),
            `${tone} tag edge`,
        ).toBeGreaterThanOrEqual(3);
    }
    expect(ratio("passed"), "success text").toBeGreaterThanOrEqual(4.5);
    expect(ratio("statistic"), "a statistic, large text").toBeGreaterThanOrEqual(3);
    expect(ratio("summary"), "a details summary").toBeGreaterThanOrEqual(4.5);
});

test("Light and Dark draw the same structure: button, tag, card and header navigation geometry", () => {
    const measure = (css: string) => {
        render(css);
        const pick = (id: string, props: string[]) => {
            const s = getComputedStyle(byId(id));
            return props.map((p) => `${p}=${s.getPropertyValue(p)}`).join(" ");
        };
        const box = [
            "padding-top",
            "padding-inline-start",
            "min-height",
            "border-top-width",
            "border-top-left-radius",
            "font-size",
            "font-weight",
            "line-height",
        ];
        const out = {
            button: pick("page-disabled", box),
            tag: pick("tag-blue", box),
            card: pick("card", box),
            nav: pick("nav-current", ["padding-top", "text-decoration-line", "box-shadow"]).replace(
                /rgb\([^)]*\)|oklch\([^)]*\)/g,
                "colour",
            ),
        };
        style?.remove();
        (byId("dialog") as HTMLDialogElement).close();
        document.body.innerHTML = "";
        return out;
    };
    const light = measure(dhcw);
    const dark = measure(dhcwDark);
    expect(dark).toEqual(light);
    expect(light.nav, "the current page is marked with a bar, not colour alone").toContain("inset");
});
