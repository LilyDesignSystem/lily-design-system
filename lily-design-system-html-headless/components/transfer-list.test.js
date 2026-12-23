// transfer-list.test.js
// TransferList component test

const path = require("path");

describe("TransferList", function () {
    beforeEach(async function () {
        await browser.url("file://" + path.resolve(__dirname, "transfer-list.html"));
    });

    it("should render a div with the transfer-list class", async function () {
        const el = await $("div.transfer-list");
        await expect(el).toExist();
        const className = await el.getAttribute("class");
        expect(className).toContain("transfer-list");
    });

    it('should have role="group"', async function () {
        const el = await $("div.transfer-list");
        const role = await el.getAttribute("role");
        expect(role).toBe("group");
    });

    it("should have an aria-label attribute on the root", async function () {
        const el = await $("div.transfer-list");
        const label = await el.getAttribute("aria-label");
        expect(label).not.toBeNull();
    });

    it("should contain source, actions, and target regions", async function () {
        const source = await $("section.transfer-list-source");
        const actions = await $("div.transfer-list-actions");
        const target = await $("section.transfer-list-target");
        await expect(source).toExist();
        await expect(actions).toExist();
        await expect(target).toExist();
    });

    it("should expose aria-label on the source and target sections", async function () {
        const source = await $("section.transfer-list-source");
        const target = await $("section.transfer-list-target");
        const sourceLabel = await source.getAttribute("aria-label");
        const targetLabel = await target.getAttribute("aria-label");
        expect(sourceLabel).not.toBeNull();
        expect(targetLabel).not.toBeNull();
    });

    // P75-T6: focus after a move. The snippet's script listens on the group, so fill it before clicking.
    async function fill() {
        await browser.execute(() => {
            const root = document.querySelector(".transfer-list");
            root.querySelector(".transfer-list-source").innerHTML =
                '<ul role="listbox" tabindex="0" aria-label="Available"><li role="option">Admin</li></ul>';
            root.querySelector(".transfer-list-actions").innerHTML =
                '<button type="button" data-transfer-to="target">Add</button>';
            root.querySelector(".transfer-list-target").innerHTML =
                '<ul role="listbox" tabindex="0" aria-label="Selected"></ul>';
        });
    }

    it("P75-T6 focus stays on the move button while it still has work", async function () {
        await fill();
        const same = await browser.execute(async () => {
            const button = document.querySelector("[data-transfer-to]");
            button.focus();
            button.click();
            await new Promise((r) => setTimeout(r, 20));
            return document.activeElement === button;
        });
        expect(same).toBe(true);
    });

    it("P75-T6 focus follows the items when the move leaves the button disabled", async function () {
        await fill();
        const onTarget = await browser.execute(async () => {
            const button = document.querySelector("[data-transfer-to]");
            button.addEventListener("click", () => (button.disabled = true));
            button.focus();
            button.click();
            await new Promise((r) => setTimeout(r, 20));
            return (
                document.activeElement ===
                document.querySelector('.transfer-list-target [role="listbox"]')
            );
        });
        expect(onTarget).toBe(true);
    });

    it("follows a button removed in the click handler", async function () {
        await fill();
        const moved = await browser.execute(async () => {
            const button = document.querySelector("[data-transfer-to]");
            button.focus();
            button.addEventListener("click", () => button.remove());
            button.click();
            await new Promise((resolve) => setTimeout(resolve, 20));
            return (
                document.activeElement ===
                document.querySelector('.transfer-list-target [role="listbox"]')
            );
        });
        expect(moved).toBe(true);
    });

    it("preserves focus moved outside the group by the app", async function () {
        await fill();
        const preserved = await browser.execute(async () => {
            const button = document.querySelector("[data-transfer-to]");
            const outside = document.body.appendChild(document.createElement("input"));
            button.focus();
            button.addEventListener("click", () => {
                button.disabled = true;
                outside.focus();
            });
            button.click();
            await new Promise((resolve) => setTimeout(resolve, 20));
            return document.activeElement === outside;
        });
        expect(preserved).toBe(true);
    });
});
