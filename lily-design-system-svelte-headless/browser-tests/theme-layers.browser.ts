// Every rule of a theme is in a cascade layer, so a layer of the application's own wins when it is named later, whatever the
// selectors, and a theme loaded by a plain <link> gives way to a Tailwind utility (docs/patterns/css-layers, tasks.md P90-T1).
import { afterEach, expect, test } from "vitest";

const themes = import.meta.glob("../../themes/*.css", {
    query: "?raw",
    import: "default",
    eager: true,
}) as Record<string, string>;

const ORDER =
    "@layer reset, lily-theme-default, lily-theme-selected, lily, lily-shared, application;";
// One of each shared section that once sat outside a layer, and two component rules. Every selector is as weak as can be.
const APPLICATION = `@layer application {
    :where(#group) { padding: 5px; }
    :where(#table) { max-width: 77px; }
    :where(#input) { min-height: 7px; border-radius: 0; }
    :where(#header) { --lily-link: rgb(1, 2, 3); }
    :where(#button) { border-radius: 0; }
}`;
const PAGE = `<header class="header" id="header"></header>
    <fieldset class="checkbox-group" id="group"></fieldset>
    <table id="table"><tbody><tr><td>5</td></tr></tbody></table>
    <input class="text-input" id="input" aria-label="Name">
    <button class="button" id="button" type="button">Save</button>`;

function read(...sheets: string[]) {
    document.head.replaceChildren();
    for (const sheet of sheets) {
        const style = document.createElement("style");
        style.textContent = sheet;
        document.head.append(style);
    }
    document.body.innerHTML = PAGE;
    const value = (id: string, name: string) =>
        getComputedStyle(document.getElementById(id)!).getPropertyValue(name).trim();
    return {
        group: value("group", "padding-top"),
        table: value("table", "max-width"),
        input: value("input", "min-height"),
        inputRadius: value("input", "border-top-left-radius"),
        link: value("header", "--lily-link"),
        button: value("button", "border-top-left-radius"),
    };
}

const WON = {
    group: "5px",
    table: "77px",
    input: "7px",
    inputRadius: "0px",
    link: "rgb(1, 2, 3)",
    button: "0px",
};

afterEach(() => {
    document.head.replaceChildren();
    document.body.replaceChildren();
});

test("an application's later layer beats every theme, whichever sheet loads first", () => {
    expect(Object.keys(themes)).toHaveLength(74);
    for (const [path, css] of Object.entries(themes)) {
        expect(read(ORDER, css, APPLICATION), path).toEqual(WON);
        expect(read(ORDER, APPLICATION, css), path + ", loaded last").toEqual(WON);
    }
});

test("the comparison can fail: the same rules outside a layer beat the application's", () => {
    const light = themes["../../themes/light.css"];
    const before = light.replaceAll("@layer lily-shared {", "@media all {");
    expect(before).not.toBe(light);
    const { group, table, input } = read(ORDER, before, APPLICATION);
    expect([group, table, input]).toEqual(["0px", "100%", "24px"]);
});

test("the shared sections still beat the component rules", () => {
    const light = themes["../../themes/light.css"];
    const theirs = "@layer lily { :where(#input) { min-height: 7px; } }";
    expect(read(light, theirs).input).toBe("24px");
});
