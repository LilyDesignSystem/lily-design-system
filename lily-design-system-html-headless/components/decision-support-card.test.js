// decision-support-card.test.js
// DecisionSupportCard component test

const path = require("path");

describe("DecisionSupportCard", function () {
    beforeEach(async function () {
        await browser.url("file://" + path.resolve(__dirname, "decision-support-card.html"));
    });

    it("renders a group named by its summary, not a live region", async function () {
        const card = await $("div.decision-support-card");
        await expect(card).toExist();
        expect(await card.getAttribute("role")).toBe("group");
        expect(await card.getAttribute("aria-label")).toBe("Penicillin allergy recorded");
        expect(await card.getAttribute("data-indicator")).toBe("critical");
        expect(await card.getAttribute("aria-live")).toBeNull();
    });

    it("refuses to dismiss without a reason, and Enter on a suggestion activates it", async function () {
        const form = await $("form.decision-support-card-override");
        expect(
            await browser.execute(() =>
                document.querySelector("form.decision-support-card-override").checkValidity(),
            ),
        ).toBe(false);
        await $(".decision-support-card-override-reason").selectByAttribute("value", "error");
        expect(
            await browser.execute(() =>
                document.querySelector("form.decision-support-card-override").checkValidity(),
            ),
        ).toBe(true);
        await browser.execute(() =>
            document
                .querySelector(".decision-support-card-suggestion")
                .addEventListener("click", (e) => (e.target.dataset.clicked = "true")),
        );
        await browser.execute(() =>
            document.querySelector(".decision-support-card-suggestion").focus(),
        );
        await browser.keys(["Enter"]);
        expect(await $(".decision-support-card-suggestion").getAttribute("data-clicked")).toBe(
            "true",
        );
        await expect(form).toExist();
    });

    it("reset removes the reason and native validation blocks a later keyboard submit", async function () {
        await browser.execute(() => {
            const form = document.querySelector("form");
            form.addEventListener("submit", (event) => {
                event.preventDefault();
                form.dataset.sent = new FormData(form).get("overrideReason");
            });
        });
        const select = await $("select");
        await select.selectByAttribute("value", "error");
        await browser.execute(() => {
            const form = document.querySelector("form");
            form.addEventListener("reset", (event) => event.preventDefault(), { once: true });
            form.reset();
            form.querySelector("button").focus();
        });
        await browser.keys([" "]);
        expect(await $("form").getAttribute("data-sent")).toBe("error");
        await browser.execute(() => {
            const form = document.querySelector("form");
            delete form.dataset.sent;
            form.reset();
            form.querySelector("button").focus();
        });
        await browser.keys(["Enter"]);
        expect(await $("form").getAttribute("data-sent")).toBeNull();
        expect(await select.getValue()).toBe("");
        expect(await select.isFocused()).toBe(true);
    });
});
