// What a theme changes on an existing app's plain elements, with no Lily class (docs/patterns/css-layers, tasks.md P85-T11).
// The page itself takes the theme's colour scheme and line height, and its elements follow. Beyond that, each theme has the
// short list of rules below and no other: a new rule that reaches a plain element fails here, and belongs in that page too.
import { afterEach, expect, test } from "vitest";
import pattern from "../../docs/patterns/css-layers/index.md?raw";

const themes = import.meta.glob("../../themes/*.css", {
    query: "?raw",
    import: "default",
    eager: true,
}) as Record<string, string>;
const slugOf = (path: string) => path.split("/").pop()!.replace(".css", "");

// Every element an existing page is likely to have, each with its own name as its id.
const PLAIN = `<header id="header"><a href="#x" id="a">Link</a></header><nav id="nav"></nav><main id="main">
    <h1 id="h1">T</h1><h2 id="h2">T</h2><h3 id="h3">T</h3>
    <p id="p">T <code id="code">c</code> <kbd id="kbd">k</kbd> <mark id="mark">m</mark> <time id="time">10:00</time>
        <data id="data" value="5">5 mg</data> <small id="small">s</small> <strong id="strong">s</strong></p>
    <ul id="ul"><li id="li">x</li></ul><ol id="ol"><li>x</li></ol><dl id="dl"><dt id="dt">a</dt><dd id="dd">b</dd></dl>
    <table id="table"><caption id="caption">c</caption><thead><tr id="tr"><th id="th">H</th></tr></thead>
        <tbody><tr><td id="td">5</td></tr></tbody></table>
    <form id="form"><fieldset id="fieldset"><legend id="legend">l</legend><label id="label">l</label>
        <input id="input"><input id="input-checkbox" type="checkbox"><input id="input-radio" type="radio">
        <input id="input-range" type="range"><input id="input-date" type="date">
        <select id="select"><option>o</option></select><textarea id="textarea"></textarea>
        <button id="button" type="button">b</button></fieldset></form>
    <pre id="pre">p</pre><blockquote id="blockquote">q</blockquote><hr id="hr">
    <figure id="figure"><img id="img" alt=""><figcaption id="figcaption">f</figcaption></figure>
    <details id="details" open><summary id="summary">s</summary>d</details><dialog id="dialog" open>d</dialog>
    <progress id="progress"></progress><meter id="meter" value="1"></meter>
    <section id="section"></section><article id="article"></article><aside id="aside"></aside>
</main><footer id="footer"></footer>`;

// Properties a page author sets, longhand and physical; the rest follow from them.
const PROPERTIES = [
    ...["display", "position", "visibility", "opacity", "float", "box-sizing", "appearance"],
    ...[
        "color",
        "background-color",
        "background-image",
        "accent-color",
        "box-shadow",
        "outline-style",
    ],
    ...["font-family", "font-size", "font-weight", "font-style", "line-height", "letter-spacing"],
    ...[
        "text-align",
        "text-transform",
        "text-decoration-line",
        "white-space-collapse",
        "overflow-wrap",
    ],
    ...[
        "min-width",
        "min-height",
        "max-width",
        "max-height",
        "overflow-x",
        "overflow-y",
        "list-style-type",
    ],
    ...["transition-property", "animation-name", "border-collapse", "border-top-left-radius"],
    ...["top", "right", "bottom", "left"].flatMap((side) => [
        `margin-${side}`,
        `padding-${side}`,
        `border-${side}-width`,
        `border-${side}-style`,
        `border-${side}-color`,
    ]),
];

const EXPECTED = [
    "a: overflow-wrap",
    "code: overflow-wrap",
    "dialog: transition-property",
    "input-date: min-height",
    "input-range: min-height",
    "input: min-height",
    "pre: max-width",
    "pre: overflow-x",
    "pre: overflow-y",
    "select: min-height",
    "table: max-width",
    "td: overflow-wrap",
    "textarea: min-height",
    "th: overflow-wrap",
];
// The three dense staff themes also set the page's own text, at 14px.
const PRACTITIONERS = Object.keys(themes)
    .map(slugOf)
    .filter((slug) => slug.endsWith("-for-practitioners"))
    .sort();

let style: HTMLStyleElement | undefined;
afterEach(() => {
    style?.remove();
    document.body.innerHTML = "";
});

const read = (elements: Element[]) =>
    elements.map((element) => {
        const computed = getComputedStyle(element);
        return PROPERTIES.map((property) => computed.getPropertyValue(property));
    });

/** The page's own scheme, text and colours under the theme, as a stylesheet with nothing else in it. */
function pageAlone(): string {
    const rule = (element: Element) => {
        const { colorScheme, color, backgroundColor, fontFamily, fontSize, lineHeight } =
            getComputedStyle(element);
        // 16px is the browser's own: naming it would change the browser's smaller monospace text.
        const size = fontSize === "16px" ? "" : `font-size: ${fontSize};`;
        const ratio = parseFloat(lineHeight) / parseFloat(fontSize);
        return `${element.localName} { color-scheme: ${colorScheme}; color: ${color}; background-color: ${backgroundColor};
            font-family: ${fontFamily}; ${size} line-height: ${ratio}; }`;
    };
    return rule(document.documentElement) + rule(document.body);
}

test("every theme changes the same few things on plain elements, and nothing else", () => {
    document.body.innerHTML = PLAIN;
    const elements = [...document.querySelectorAll("[id]")];
    const found: Record<string, string[]> = {};
    const smaller: string[] = [];
    for (const [path, css] of Object.entries(themes)) {
        style = document.head.appendChild(document.createElement("style"));
        style.textContent = css;
        const themed = read(elements);
        if (getComputedStyle(document.body).fontSize !== "16px") smaller.push(slugOf(path));
        style.textContent = pageAlone();
        const page = read(elements);
        style.remove();
        const changed = elements.flatMap((element, at) =>
            PROPERTIES.filter((_, i) => themed[at][i] !== page[at][i]).map(
                (property) => `${element.id}: ${property}`,
            ),
        );
        (found[changed.sort().join("\n")] ??= []).push(slugOf(path));
    }
    expect(Object.keys(themes)).toHaveLength(74);
    expect(Object.keys(found)).toEqual([[...EXPECTED].sort().join("\n")]);
    expect(smaller.sort()).toEqual(PRACTITIONERS);
});

test("the list in the docs names each of those elements", () => {
    const section = pattern
        .split("## What a theme changes on your own plain elements")[1]
        .split("\n## ")[0];
    for (const line of EXPECTED) {
        const [element, property] = line.split(": ");
        const cell = element.split("-")[0];
        expect(section, line).toContain(`\`${cell}\``);
        expect(section, line).toContain(`\`${property.replace(/^overflow-[xy]$/, "overflow")}\``);
    }
});
