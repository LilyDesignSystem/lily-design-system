// @vitest-environment jsdom
// A named Editable macro sends what it shows with a form, and a reset restores it (tasks.md P103-T8).
import { afterEach, describe, expect, it } from "vitest";
import nunjucks from "nunjucks";
import { fileURLToPath } from "node:url";
import { dirname, resolve } from "node:path";
import { attachEditable } from "./macro-keys.js";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const env = new nunjucks.Environment(new nunjucks.FileSystemLoader(root), { autoescape: true });
const render = (params) =>
    env.renderString(
        '{% from "components/editable/macro.njk" import editable %}{{ editable(params) }}',
        { params },
    );

let stop = () => {};
afterEach(() => {
    stop();
    document.body.innerHTML = "";
});

const mount = (params) => {
    document.body.innerHTML = `<form id="owner"></form>${render(params)}`;
    stop = attachEditable(document.querySelector(".editable"));
    return document.querySelector("form");
};
const sent = (form) => [...new FormData(form).entries()];
const field = () => document.querySelector(".editable-input");
const button = () => document.querySelector(".editable-button");
const edit = (text, key) => {
    button().click();
    field().value = text;
    field().dispatchEvent(new KeyboardEvent("keydown", { key, bubbles: true, cancelable: true }));
};

describe("editable macro in a form", () => {
    it("sends the value it shows, not a cancelled draft, and restores it on reset", async () => {
        const form = mount({ label: "Title", value: "Old", name: "title", form: "owner" });
        expect(sent(form)).toEqual([["title", "Old"]]);
        edit("Draft", "Escape");
        expect(sent(form)).toEqual([["title", "Old"]]);
        edit("New", "Enter");
        expect(sent(form)).toEqual([["title", "New"]]);
        form.reset();
        await new Promise((done) => setTimeout(done, 0));
        expect(sent(form)).toEqual([["title", "Old"]]);
        expect(button().textContent).toBe("Old");
    });

    it("sends nothing while disabled, or without a name", () => {
        const named = { label: "T", value: "Old", name: "t", form: "owner", disabled: true };
        expect(sent(mount(named))).toEqual([]);
        expect(sent(mount({ label: "T", value: "Old", form: "owner" }))).toEqual([]);
    });
});
