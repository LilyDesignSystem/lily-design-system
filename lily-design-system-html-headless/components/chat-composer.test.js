// chat-composer.test.js
// ChatComposer component test

const path = require("path");

describe("ChatComposer", function () {
    beforeEach(async function () {
        await browser.url("file://" + path.resolve(__dirname, "chat-composer.html"));
    });

    it("Space activates Stop without submitting the busy form or clearing its draft", async function () {
        await browser.execute(() => {
            const form = document.querySelector("#chat-composer-busy");
            window.actions = [];
            form.addEventListener("submit", (event) => {
                event.preventDefault();
                window.actions.push("submit");
            });
            form.querySelector("button").addEventListener("click", () =>
                window.actions.push("stop"),
            );
        });
        const field = await $("#chat-composer-busy textarea");
        const draft = await field.getValue();
        await field.click();
        await browser.keys("Tab");
        await browser.keys("Space");
        expect(await browser.execute(() => window.actions)).toEqual(["stop"]);
        expect(await field.getValue()).toBe(draft);
    });

    it("each form restores its own draft and honours reset cancellation", async function () {
        const drafts = await browser.execute(() => {
            const [empty, busy] = document.querySelectorAll(".chat-composer-input");
            empty.value = "New";
            busy.value = "Replacement";
            busy.form.addEventListener("reset", (event) => event.preventDefault(), { once: true });
            busy.form.reset();
            const kept = busy.value;
            busy.form.reset();
            const other = empty.value;
            empty.form.reset();
            return [kept, busy.value, other, empty.value];
        });
        expect(drafts).toEqual(["Replacement", "Explain headless components", "New", ""]);
    });

    it("should render a form with the base class as its first class", async function () {
        const els = await $$("form.chat-composer");
        expect(els.length).toBe(2);
        for (const el of els) {
            expect((await el.getAttribute("class")).split(" ")[0]).toBe("chat-composer");
        }
    });

    it("should have a named textarea", async function () {
        for (const t of await $$("form.chat-composer textarea.chat-composer-input")) {
            expect(await t.getAttribute("aria-label")).toBe("Message");
        }
    });

    it("should have one button per form: send, disabled while empty", async function () {
        const b = await $(
            "form.chat-composer:not(#chat-composer-busy) button.chat-composer-button",
        );
        expect(await b.getAttribute("type")).toBe("submit");
        expect(await b.getAttribute("data-state")).toBe("send");
        expect(await b.getAttribute("disabled")).not.toBeNull();
        expect(await b.getText()).toBe("Send");
    });

    it("should render stop while busy", async function () {
        const b = await $("#chat-composer-busy button.chat-composer-button");
        expect(await b.getAttribute("type")).toBe("button");
        expect(await b.getAttribute("data-state")).toBe("stop");
        expect(await b.getText()).toBe("Stop");
    });

    it("should not ship inline styles", async function () {
        for (const el of await $$("form.chat-composer")) {
            expect(await el.getAttribute("style")).toBeNull();
        }
    });
});
