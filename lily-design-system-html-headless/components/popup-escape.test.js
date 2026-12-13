// popup-escape.test.js
// tasks.md P76-T4a, in a real browser: with a popover="auto" open inside a modal, the first Escape closes the popover
// and the modal stays open; the second Escape closes the modal.

const path = require("path");

// dialog, drawer and sheet were added on 2026-12-13: the HTML example app's /popups-in-a-modal found that P76-T4a had
// missed them.
const cases = [
    { name: "dialog", open: (d) => d.showModal(), isOpen: (d) => d.open },
    {
        name: "drawer",
        open: (d) => d.setAttribute("data-open", "true"),
        isOpen: (d) => d.getAttribute("data-open") === "true",
    },
    {
        name: "sheet",
        open: (d) => d.setAttribute("data-open", "true"),
        isOpen: (d) => d.getAttribute("data-open") === "true",
    },
    { name: "file-dialog", open: (d) => d.showModal(), isOpen: (d) => d.open },
    { name: "alert-dialog", open: (d) => d.showModal(), isOpen: (d) => d.open },
    {
        name: "slide-out-drawer",
        open: (d) => d.setAttribute("data-open", "true"),
        isOpen: (d) => d.getAttribute("data-open") === "true",
    },
];

for (const c of cases) {
    describe(`${c.name} with a popup inside`, function () {
        it("the first Escape closes the popup, the second the modal", async function () {
            await browser.url("file://" + path.resolve(__dirname, `${c.name}.html`));
            await browser.execute(
                (name, openSrc) => {
                    const d = document.querySelector("dialog." + name);
                    d.insertAdjacentHTML(
                        "beforeend",
                        '<button id="help" popovertarget="tip">Help</button><div id="tip" popover="auto">Tip</div>',
                    );
                    new Function("d", openSrc)(d);
                },
                c.name,
                `(${c.open.toString()})(d)`,
            );
            await (await $("#help")).click();
            const state = () =>
                browser.execute(
                    (name, isOpenSrc) => {
                        const d = document.querySelector("dialog." + name);
                        return {
                            popup: document.getElementById("tip").matches(":popover-open"),
                            modal: new Function("d", "return " + isOpenSrc)(d),
                        };
                    },
                    c.name,
                    `(${c.isOpen.toString()})(d)`,
                );
            expect(await state()).toEqual({ popup: true, modal: true });
            await browser.keys("Escape");
            await browser.waitUntil(async () => (await state()).popup === false, { timeout: 2000 });
            expect(await state()).toEqual({ popup: false, modal: true });
            await browser.keys("Escape");
            await browser.waitUntil(async () => (await state()).modal === false, { timeout: 2000 });
        });
    });
}
