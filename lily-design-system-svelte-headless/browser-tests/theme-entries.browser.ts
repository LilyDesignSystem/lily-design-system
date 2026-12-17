// Split theme entries (tasks.md P96-T3, P96-T10; the Roadmaps tracker, "How to deliver smaller theme imports", "Record
// Editor fields" and "Secondary actions in narrow forms"). Every reference theme is cut into entries by
// lily-design-system-themes/entries.js, the code the package build and bin/check-theme-entries run. Here, in a real
// browser: every entry parses with nothing dropped; a page that loads only the tokens and controls entries draws a search
// field exactly as the full theme does, focus ring included; the entries, loaded in any order, style a page exactly as
// the full theme does; and under DHCW, a secondary action in a narrow form opts out of the full-width form button.
import { afterEach, expect, test } from "vitest";
import { flushSync, mount, unmount } from "svelte";
import { page, userEvent } from "vitest/browser";
import SearchInput from "../components/SearchInput/SearchInput.svelte";
import { ENTRY_NAMES, prerequisites, splitTheme } from "../../lily-design-system-themes/entries.js";
import catalog from "../../components.tsv?raw";

const themes = import.meta.glob("../../themes/*.css", {
    query: "?raw",
    import: "default",
    eager: true,
}) as Record<string, string>;
const names = Object.keys(themes).sort();
const slugs = catalog
    .trim()
    .split("\n")
    .slice(1)
    .map((line: string) => line.split("\t")[0]);
const slugOf = (path: string) => path.replace(/^.*\//, "").replace(/\.css$/, "");
const split = (theme: string): Map<string, string> =>
    splitTheme(themes["../../themes/" + theme + ".css"], slugs, theme).entries;

// The themes whose colour pairs bin/check-theme --contrast gates, and the two DHCW themes the tracker uses.
const gated = [
    "light",
    "dark",
    "united-kingdom-national-health-service-wales-dhcw-design-system",
    "united-kingdom-national-health-service-wales-dhcw-design-system-dark",
];

let styles: HTMLStyleElement[] = [];
let app: ReturnType<typeof mount> | undefined;
afterEach(async () => {
    if (app) unmount(app);
    app = undefined;
    unload();
    document.body.innerHTML = "";
    document.documentElement.removeAttribute("data-theme");
    await page.viewport(414, 896);
});

function load(...texts: string[]) {
    for (const text of texts) {
        const style = document.createElement("style");
        style.textContent = text;
        document.head.append(style);
        styles.push(style);
    }
}
function unload() {
    for (const style of styles) style.remove();
    styles = [];
}

// Every rule in a sheet that styles something (style rules, keyframes, @property, @font-face), inside layers, media,
// scope, container, supports and starting-style blocks; not the layer statements, which the entries add.
function countRules(rules: CSSRuleList): number {
    let n = 0;
    for (const rule of Array.from(rules)) {
        if (rule instanceof CSSLayerStatementRule) continue;
        const inner = (rule as CSSGroupingRule).cssRules;
        if (rule instanceof CSSStyleRule || rule instanceof CSSKeyframesRule || !inner) n++;
        if (inner && !(rule instanceof CSSKeyframesRule)) n += countRules(inner);
    }
    return n;
}
function parsedRules(text: string): number {
    const sheet = new CSSStyleSheet();
    sheet.replaceSync(text);
    return countRules(sheet.cssRules);
}

test("every entry of every theme parses, and together they hold every rule of the full theme", () => {
    expect(names.length).toBe(74);
    for (const path of names) {
        const theme = slugOf(path);
        const { entries, leaves } = splitTheme(themes[path], slugs, theme);
        // A rule split by its selector list across entries is one rule more per extra entry.
        const extra =
            leaves.length - new Set(leaves.map((leaf: { node: unknown }) => leaf.node)).size;
        let total = 0;
        for (const name of entries.keys()) total += parsedRules(entries.get(name)!);
        expect(total, theme).toBe(parsedRules(themes[path]) + extra);
    }
});

// The properties a theme sets on a field, its box and its focus ring.
const FIELD = [
    "border-top-width",
    "border-top-style",
    "border-top-color",
    "border-bottom-color",
    "border-inline-start-width",
    "border-top-left-radius",
    "border-bottom-right-radius",
    "padding-top",
    "padding-inline-start",
    "padding-inline-end",
    "min-block-size",
    "block-size",
    "inline-size",
    "max-inline-size",
    "background-color",
    "color",
    "box-sizing",
    "appearance",
    "font-size",
    "font-weight",
];
const RING = ["outline-style", "outline-width", "outline-color", "outline-offset"];

async function searchField(): Promise<{
    rest: Record<string, string>;
    focused: Record<string, string>;
}> {
    const target = document.createElement("main");
    document.body.append(target);
    app = mount(SearchInput, { target, props: { label: "Search roadmaps" } });
    flushSync();
    const input = target.querySelector("input")!;
    const read = (props: string[]) =>
        Object.fromEntries(props.map((p) => [p, getComputedStyle(input).getPropertyValue(p)]));
    const rest = read(FIELD);
    await userEvent.tab();
    expect(document.activeElement).toBe(input);
    const focused = read(RING);
    unmount(app);
    app = undefined;
    target.remove();
    return { rest, focused };
}

// A field inherits the page's font size and line height (`font: inherit`): the host page's own text defaults, which
// the foundations entry would otherwise set. The host here keeps the line height the themes use for Latin text.
const HOST = ":root { line-height: 1.5; }";

test("a page that loads only the tokens and controls entries draws a search field as the full theme does", async () => {
    for (const theme of gated) {
        const entries = split(theme);
        expect(prerequisites("controls")).toEqual(["tokens"]);
        load(HOST, themes["../../themes/" + theme + ".css"]);
        const full = await searchField();
        unload();
        load(HOST, entries.get("tokens")!, entries.get("controls")!);
        const scoped = await searchField();
        unload();
        expect(scoped, theme).toEqual(full);
        expect(full.focused["outline-style"], theme).toBe("solid");
        // The test can tell a styled field from an unstyled one: tokens alone leave the field and its ring to the browser.
        load(HOST, entries.get("tokens")!);
        const bare = await searchField();
        unload();
        expect(bare, theme).not.toEqual(full);
        // And the search field never pulls in the Record Editor or a data grid.
        expect(entries.get("controls")!).not.toMatch(
            /(?<!lily(-shared)?)\.(record-editor|data-grid)/,
        );
    }
});

// One element per kind of hook across the entries: a form with a search field and actions, an error alert, a card, a
// summary list, a breadcrumb, a menu, a closed popover, a dialog, a table, a Record Editor field, a tag and headings.
const FIXTURE = `
<header class="header"><a href="/" data-lily-logo>Home</a></header>
<nav class="breadcrumb-nav" aria-label="Breadcrumb"><ol class="breadcrumb-list"><li class="breadcrumb-list-item"><a href="/">Home</a></li><li class="breadcrumb-list-item" aria-current="page">Roadmaps</li></ol></nav>
<main class="container">
  <h1 class="headline">Roadmaps</h1>
  <p class="body-text">Text with <a href="/x">a link</a>, <code class="code">code</code> and <kbd class="kbd">K</kbd>.</p>
  <form class="form">
    <div class="field"><label class="field-label" for="q">Search</label><p class="field-description">Hint</p>
      <input class="search-input" id="q" type="search"><p class="field-error">Error</p></div>
    <fieldset class="radio-group"><legend>Pick</legend><input class="radio-input" type="radio" name="r" aria-label="One"></fieldset>
    <input class="checkbox-input" type="checkbox" aria-label="Tick"><select class="select" aria-label="Choose"><option class="option">A</option></select>
    <div class="segment-group" role="radiogroup" aria-label="View"><button class="segment-group-item" role="radio" aria-checked="true" type="button">List</button></div>
    <button class="button" type="submit">Save</button><button class="button" data-variant="secondary" type="button">Cancel</button>
  </form>
  <div class="alert" data-type="error" role="alert"><h2 class="alert-heading">Problem</h2><p>Message</p></div>
  <div class="card"><h3>Card</h3><dl class="summary-list"><div class="summary-list-item"><dt>Name</dt><dd>Value</dd></div></dl></div>
  <ul class="check-list"><li class="check-list-item">Done</li></ul>
  <div class="menu" role="menu"><button class="menu-item" role="menuitem" type="button">Edit</button></div>
  <div class="popover" popover>Closed popover</div>
  <dialog class="dialog"><p>Closed dialog</p></dialog>
  <table class="table"><thead class="table-head"><tr class="table-row"><th class="table-th">H</th></tr></thead><tbody class="table-body"><tr class="table-row"><td class="table-td"><time>10:30</time></td></tr></tbody></table>
  <div class="record-editor"><div class="record-editor-fields"><div class="field record-editor-field" data-invalid><label class="field-label record-editor-label" for="d">Date</label>
    <div class="record-editor-control-row"><input class="record-editor-input" id="d" type="date"><button class="button" data-variant="secondary" type="button">Today</button></div>
    <p class="field-error record-editor-error"><span class="record-editor-error-prefix">Error:</span> Enter a date</p></div></div>
    <div class="record-editor-actions"><button class="button" type="submit">Save</button></div></div>
  <span class="tag">Draft</span><progress class="progress" max="10" value="3"></progress>
  <div class="data-grid"><div class="data-grid-toolbar"><input class="data-grid-search" type="search" aria-label="Filter"></div></div>
</main>
<footer class="footer"><p>Footer</p></footer>
`;

function snapshot(): string[][] {
    return Array.from(document.body.querySelectorAll("*")).map((el) => {
        const style = getComputedStyle(el);
        return Array.from(
            { length: style.length },
            (_, i) => style[i] + ": " + style.getPropertyValue(style[i]),
        );
    });
}

function differences(a: string[][], b: string[][]): string[] {
    const out: string[] = [];
    const all = Array.from(document.body.querySelectorAll("*"));
    a.forEach((props, i) => {
        const other = new Set(b[i]);
        for (const p of props)
            if (!other.has(p)) out.push(all[i].tagName + "." + (all[i].className || "") + " " + p);
    });
    return out;
}

test("the entries, loaded in any order, style a page exactly as the full theme does", async () => {
    await page.viewport(1024, 768);
    for (const theme of [
        "light",
        "united-kingdom-national-health-service-wales-dhcw-design-system",
    ]) {
        document.body.innerHTML = FIXTURE;
        load(themes["../../themes/" + theme + ".css"]);
        const full = snapshot();
        unload();
        const entries = split(theme);
        const inOrder = ENTRY_NAMES.filter((n: string) => entries.has(n)).map((n: string) =>
            entries.get(n)!,
        );
        load(...inOrder);
        expect(differences(full, snapshot()), theme + " in order").toEqual([]);
        unload();
        // Tokens first (it names the layers), then the rest backwards.
        load(inOrder[0], ...inOrder.slice(1).reverse());
        expect(differences(full, snapshot()), theme + " backwards").toEqual([]);
        unload();
        // Without the sub-layer order the tokens entry declares, loading backwards changes the page: the test can see it.
        load(
            inOrder[0]
                .replace(/^@layer lily\.[^;]*;$/m, "")
                .replace(/^@layer lily-shared\.[^;]*;$/m, ""),
            ...inOrder.slice(1).reverse(),
        );
        expect(differences(full, snapshot()).length, theme + " control").toBeGreaterThan(0);
        unload();
        document.body.innerHTML = "";
    }
});

test("light and dark share every structural entry, so a page loads both schemes' tokens and one set of the rest", () => {
    const strip = (text: string) => text.replace(/^[\s\S]*?\*\/\n\/\* Split entry[^\n]*\n/, "");
    for (const [a, b] of [
        ["light", "dark"],
        [
            "united-kingdom-national-health-service-wales-dhcw-design-system",
            "united-kingdom-national-health-service-wales-dhcw-design-system-dark",
        ],
    ]) {
        const x = split(a),
            y = split(b);
        for (const name of ENTRY_NAMES.filter((n: string) => n !== "tokens"))
            expect(strip(x.get(name) ?? ""), a + " " + name).toBe(strip(y.get(name) ?? ""));
    }
});

// The Roadmaps form at 320px under DHCW: a date with a Today action in a Record Editor control row, a long Welsh label,
// and the form's submit button. Below 40rem DHCW makes a form button without data-variant full width; the secondary
// action opts out with data-variant="secondary" and stays beside the input, with no horizontal overflow.
const NARROW_FORM = `
<form class="form" lang="cy">
  <div class="record-editor"><div class="record-editor-fields">
    <div class="field record-editor-field"><label class="field-label record-editor-label" for="start">Dyddiad dechrau'r gwasanaeth digidol newydd ar gyfer cleifion</label>
      <div class="record-editor-control-row"><input class="record-editor-input" id="start" type="date"><button class="button" data-variant="secondary" type="button">Heddiw</button></div>
    </div>
  </div>
  <div class="record-editor-actions"><button class="button" type="submit">Cadw'r newidiadau</button></div></div>
</form>`;

test("a secondary action in a narrow DHCW form opts out of the full-width form button", async () => {
    await page.viewport(320, 640);
    for (const theme of gated.slice(2)) {
        const entries = split(theme);
        expect(prerequisites("record-editor")).toEqual(["tokens", "controls", "forms"]);
        load(...["tokens", "controls", "forms", "record-editor"].map((n) => entries.get(n)!));
        document.body.innerHTML = NARROW_FORM;
        const form = document.querySelector("form")!;
        const [today, save] = Array.from(form.querySelectorAll("button"));
        const width = (el: Element) => el.getBoundingClientRect().width;
        expect(width(save), theme + " submit").toBeCloseTo(width(save.parentElement!), 0);
        expect(width(today), theme + " secondary").toBeLessThan(width(today.parentElement!) / 2);
        expect(document.documentElement.scrollWidth, theme + " overflow").toBeLessThanOrEqual(320);
        // Without data-variant the same action is full width: the opt-out is what keeps it beside the date.
        today.removeAttribute("data-variant");
        expect(width(today), theme + " control").toBeCloseTo(width(today.parentElement!), 0);
        unload();
        document.body.innerHTML = "";
    }
});
