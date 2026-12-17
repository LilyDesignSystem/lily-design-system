// modal-stack.test.js
// The shared modal stack in the drawer, sheet and slide-out-drawer snippets (tasks.md P96-T43, the port of P96-T31):
// the same Symbol.for globals as the other Lily catalogs, the modals beneath the top one inert, and, where showModal()
// is missing, the page behind the open modal inert and aria-hidden="true" until it closes, with each element's own
// values given back.

const path = require("path");

for (const slug of ["drawer", "sheet", "slide-out-drawer"]) {
    const SEL = "dialog." + slug;
    const load = () => browser.url("file://" + path.resolve(__dirname, slug + ".html"));
    const setOpen = (value) =>
        browser.execute(
            (s, v) => document.querySelector(s).setAttribute("data-open", v),
            SEL,
            value,
        );
    const isOpen = () => browser.execute((s) => document.querySelector(s).open, SEL);

    describe(slug + " on the shared modal stack", function () {
        it("without showModal(), hides the page behind it and gives each element its own values back", async function () {
            await load();
            await browser.execute((s) => {
                document.body.insertAdjacentHTML(
                    "afterbegin",
                    '<main><button>Behind</button></main><aside aria-hidden="false"></aside><nav inert></nav>',
                );
                // An own property shadows the prototype's: this dialog takes the fallback.
                document.querySelector(s).showModal = undefined;
            }, SEL);
            const state = () =>
                browser.execute(() =>
                    ["main", "aside", "nav"].map((t) => {
                        const el = document.querySelector(t);
                        return [el.hasAttribute("inert"), el.getAttribute("aria-hidden")];
                    }),
                );
            await setOpen("true");
            await browser.waitUntil(async () => await isOpen());
            expect(await state()).toEqual([
                [true, "true"],
                [true, "true"],
                [true, "true"],
            ]);
            expect(
                await browser.execute(
                    (s) => [
                        document.querySelector(s).hasAttribute("inert"),
                        document.querySelector(s).hasAttribute("aria-hidden"),
                        document.querySelector(s).matches(":modal"),
                    ],
                    SEL,
                ),
            ).toEqual([false, false, false]);
            await setOpen("false");
            await browser.waitUntil(async () => !(await isOpen()));
            expect(await state()).toEqual([
                [false, null],
                [false, "false"],
                [true, null],
            ]);
        });

        it("goes on the Symbol.for('lily.openModals') stack, and a modal beneath it is inert until it closes", async function () {
            await load();
            await browser.execute(() => {
                const lower = document.createElement("dialog");
                lower.id = "lower";
                lower.innerHTML = "<button>Lower</button>";
                document.body.append(lower);
                lower.showModal();
                // Another catalog's modal, already open on the shared stack.
                globalThis[Symbol.for("lily.openModals")].push(lower);
            });
            await setOpen("true");
            await browser.waitUntil(async () => await isOpen());
            const open = await browser.execute((s) => {
                const stack = globalThis[Symbol.for("lily.openModals")];
                return {
                    top: stack[stack.length - 1] === document.querySelector(s),
                    lowerInert: document.getElementById("lower").hasAttribute("inert"),
                    topInert: document.querySelector(s).hasAttribute("inert"),
                };
            }, SEL);
            expect(open).toEqual({ top: true, lowerInert: true, topInert: false });
            await setOpen("false");
            await browser.waitUntil(async () => !(await isOpen()));
            const closed = await browser.execute((s) => {
                const stack = globalThis[Symbol.for("lily.openModals")];
                return {
                    onStack: stack.includes(document.querySelector(s)),
                    lowerInert: document.getElementById("lower").hasAttribute("inert"),
                };
            }, SEL);
            expect(closed).toEqual({ onStack: false, lowerInert: false });
        });
    });
}
