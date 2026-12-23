// switch-button.test.js
// SwitchButton component test

const path = require("path");

describe("SwitchButton", function () {
    beforeEach(async function () {
        await browser.url("file://" + path.resolve(__dirname, "switch-button.html"));
    });

    it("should render the button element with correct class", async function () {
        const el = await $("button.switch-button");
        await expect(el).toExist();
        const className = await el.getAttribute("class");
        expect(className).toContain("switch-button");
    });

    it("should have the correct ARIA role", async function () {
        const el = await $("button.switch-button");
        const roleAttr = await el.getAttribute("role");
        expect(roleAttr).toBe("switch");
    });

    it("should have an aria-label attribute", async function () {
        const el = await $("button.switch-button");
        const label = await el.getAttribute("aria-label");
        expect(label).not.toBeNull();
    });
});

// Keyboard behaviour (P12-T4): real key presses in a real browser.
describe("SwitchButton keyboard", function () {
    async function load(inner) {
        await browser.url("file://" + path.resolve(__dirname, "switch-button.html"));
        if (inner !== undefined) {
            await browser.execute(
                (sel, html) => {
                    document.querySelector(sel).insertAdjacentHTML("beforeend", html);
                },
                "body",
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

    it("Space toggles aria-checked", async function () {
        await load();
        await browser.execute(() => document.querySelector(".switch-button").focus());
        expect(await attr(".switch-button", "aria-checked")).toBe("false");
        await browser.keys(" ");
        expect(await attr(".switch-button", "aria-checked")).toBe("true");
        await browser.keys(" ");
        expect(await attr(".switch-button", "aria-checked")).toBe("false");
    });
    it("Enter toggles aria-checked", async function () {
        await load();
        await browser.execute(() => document.querySelector(".switch-button").focus());
        await browser.keys("Enter");
        expect(await attr(".switch-button", "aria-checked")).toBe("true");
    });
    it("has the switch role", async function () {
        await load();
        expect(await attr(".switch-button", "role")).toBe("switch");
    });
    it("a disabled control does not toggle", async function () {
        await load();
        await browser.execute(() =>
            document.querySelector(".switch-button").setAttribute("disabled", ""),
        );
        await browser.execute(() => document.querySelector(".switch-button").click());
        expect(await attr(".switch-button", "aria-checked")).toBe("false");
    });
});

// Form value (tasks.md P96-T45): a hidden input inside the button, sent only while the switch is on and enabled.
describe("SwitchButton form value", function () {
    const sent = () =>
        browser.execute(() => new FormData(document.getElementById("f")).get("reminders"));

    beforeEach(async function () {
        await browser.url("file://" + path.resolve(__dirname, "switch-button.html"));
        await browser.execute(() => {
            const code = Array.from(document.querySelectorAll("script"), (s) => s.textContent).join(
                "\n",
            );
            document.body.innerHTML =
                '<form id="f"><button class="switch-button" type="button" role="switch" aria-label="Reminders" aria-checked="false"><input type="hidden" name="reminders" value="yes" disabled></button></form>';
            new Function(code)();
        });
    });

    it("sends name=value while on and nothing while off or disabled", async function () {
        expect(await sent()).toBeNull();
        await $("button.switch-button").click();
        expect(await sent()).toBe("yes");
        await browser.execute(
            () => (document.querySelector("button.switch-button").disabled = true),
        );
        await browser.pause(20);
        expect(await sent()).toBeNull();
    });

    it("keeps a successful reset when the next is cancelled, then accepts a new click", async function () {
        await browser.execute(() => {
            const form = document.getElementById("f");
            form.querySelector("button").click();
            form.reset();
            form.addEventListener("reset", (event) => event.preventDefault(), { once: true });
            form.reset();
        });
        await browser.waitUntil(async () => (await sent()) === null);
        await browser.execute(() => {
            const form = document.getElementById("f");
            form.reset();
            form.querySelector("button").click();
            return new Promise((resolve) => setTimeout(resolve, 0));
        });
        expect(await sent()).toBe("yes");
    });

    it("a form reset puts the switch back to the state it had when the page loaded", async function () {
        await $("button.switch-button").click();
        expect(await $("button.switch-button").getAttribute("aria-checked")).toBe("true");
        await browser.execute(() => document.getElementById("f").reset());
        await browser.pause(50);
        expect(await $("button.switch-button").getAttribute("aria-checked")).toBe("false");
        expect(await sent()).toBeNull();
    });
});
