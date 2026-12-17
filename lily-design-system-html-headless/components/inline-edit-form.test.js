// inline-edit-form.test.js
// InlineEditForm component test

const path = require("path");

describe("InlineEditForm", function () {
    beforeEach(async function () {
        await browser.url("file://" + path.resolve(__dirname, "inline-edit-form.html"));
    });

    it("should render the form element with correct class", async function () {
        const el = await $("form.inline-edit-form");
        await expect(el).toExist();
        const className = await el.getAttribute("class");
        expect(className).toContain("inline-edit-form");
    });

    it("should have an aria-label attribute", async function () {
        const el = await $("form.inline-edit-form");
        const label = await el.getAttribute("aria-label");
        expect(label).not.toBeNull();
    });
});

// Keyboard behaviour (P12-T4): real key presses in a real browser.
describe("InlineEditForm keyboard", function () {
    async function load(inner) {
        await browser.url("file://" + path.resolve(__dirname, "inline-edit-form.html"));
        if (inner !== undefined) {
            await browser.execute(
                (sel, html) => {
                    document.querySelector(sel).insertAdjacentHTML("beforeend", html);
                },
                ".inline-edit-form",
                inner,
            );
        }
    }
    async function active() {
        return browser.execute(() => document.activeElement && document.activeElement.id);
    }
    async function focus(id) {
        await browser.execute((i) => document.getElementById(i).focus(), id);
    }
    async function attr(selector, name) {
        return browser.execute((s, n) => document.querySelector(s).getAttribute(n), selector, name);
    }

    const isHidden = () =>
        browser.execute(() => document.querySelector(".inline-edit-form").hidden);
    it("is hidden until data-editing is true, then takes focus", async function () {
        await load('<input id="f" type="text">');
        expect(await isHidden()).toBe(true);
        await browser.execute(() =>
            document.querySelector(".inline-edit-form").setAttribute("data-editing", "true"),
        );
        await browser.waitUntil(async () => !(await isHidden()));
        expect(await browser.execute(() => document.activeElement.className)).toBe(
            "inline-edit-form",
        );
    });
    it("Escape stops editing and dispatches cancel", async function () {
        await load('<input id="f" type="text">');
        await browser.execute(() => {
            window.__cancelled = 0;
            const f = document.querySelector(".inline-edit-form");
            f.addEventListener("cancel", () => window.__cancelled++);
            f.setAttribute("data-editing", "true");
        });
        await browser.waitUntil(async () => !(await isHidden()));
        await focus("f");
        await browser.keys("Escape");
        expect(await attr(".inline-edit-form", "data-editing")).toBe("false");
        expect(await isHidden()).toBe(true);
        expect(await browser.execute(() => window.__cancelled)).toBe(1);
    });
    // P84-T4: an Escape a nested widget already handled (a combobox closing its list) is not a cancel.
    it("an Escape a nested widget handled does not stop editing", async function () {
        await load('<input id="f" type="text">');
        await browser.execute(() => {
            window.__cancelled = 0;
            const f = document.querySelector(".inline-edit-form");
            f.addEventListener("cancel", () => window.__cancelled++);
            document.getElementById("f").addEventListener("keydown", (e) => e.preventDefault());
            f.setAttribute("data-editing", "true");
        });
        await browser.waitUntil(async () => !(await isHidden()));
        await focus("f");
        await browser.keys("Escape");
        expect(await attr(".inline-edit-form", "data-editing")).toBe("true");
        expect(await browser.execute(() => window.__cancelled)).toBe(0);
    });
    it("submitting stops editing without navigating", async function () {
        await load('<input id="f" type="text"><button type="submit" id="s">ok</button>');
        await browser.execute(() =>
            document.querySelector(".inline-edit-form").setAttribute("data-editing", "true"),
        );
        await browser.waitUntil(async () => !(await isHidden()));
        await focus("f");
        await browser.keys("Enter");
        expect(await attr(".inline-edit-form", "data-editing")).toBe("false");
        expect(await browser.getUrl()).toContain("inline-edit-form.html");
    });

    // P96-T16: inline creation keeps the form open after a submit, so the caller can start a fresh draft in the same
    // field, or keep a rejected value as typed.
    it('data-close-on-submit="false" keeps the form open after a submit', async function () {
        await load('<input id="f" type="text"><button type="submit" id="s">ok</button>');
        await browser.execute(() => {
            const form = document.querySelector(".inline-edit-form");
            form.setAttribute("data-close-on-submit", "false");
            form.setAttribute("data-editing", "true");
        });
        await browser.waitUntil(async () => !(await isHidden()));
        await focus("f");
        await browser.keys("Enter");
        expect(await attr(".inline-edit-form", "data-editing")).toBe("true");
        expect(await isHidden()).toBe(false);
        expect(await browser.getUrl()).toContain("inline-edit-form.html");
    });
});
