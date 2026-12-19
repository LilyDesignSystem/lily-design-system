// dialog-options.test.js
// Closing by the backdrop, where focus goes on opening and closing, and a mandatory alert dialog (tasks.md P85-T16), with
// real presses in a real browser.

const path = require("path");

for (const name of ["dialog", "alert-dialog", "drawer"])
    describe(`${name} choices`, function () {
        const sel = `dialog.${name}`;
        async function open(attributes) {
            await browser.url("file://" + path.resolve(__dirname, `${name}.html`));
            await browser.execute(
                (s, attrs, drawer) => {
                    const d = document.querySelector(s);
                    for (const [k, v] of Object.entries(attrs)) d.setAttribute(k, v);
                    d.insertAdjacentHTML(
                        "beforeend",
                        '<p id="text">Some words to select</p><button id="delete">Delete</button><button id="cancel" autofocus>Cancel</button>',
                    );
                    document.body.insertAdjacentHTML(
                        "afterbegin",
                        '<button id="opener">Open</button><button id="other">Other</button>',
                    );
                    document.getElementById("opener").focus();
                    if (drawer) d.setAttribute("data-open", "true");
                    else d.showModal();
                },
                sel,
                attributes,
                name === "drawer",
            );
            await browser.waitUntil(isOpen);
        }
        const isOpen = () => browser.execute((s) => document.querySelector(s).open, sel);
        const active = () => browser.execute(() => document.activeElement.id);
        // A press and a release at two points, each "outside" (the backdrop's corner) or "text" (inside the dialog).
        async function press(from, to) {
            const points = await browser.execute(() => {
                const r = document.getElementById("text").getBoundingClientRect();
                return {
                    outside: { x: innerWidth - 3, y: innerHeight - 3 },
                    text: { x: Math.round(r.left + 5), y: Math.round(r.top + r.height / 2) },
                };
            });
            await browser
                .action("pointer")
                .move(points[from])
                .down()
                .move(points[to])
                .up()
                .perform();
        }

        it("autofocus takes focus on opening, and data-return-focus on closing", async function () {
            await open({ "data-return-focus": "other" });
            expect(await active()).toBe("cancel");
            await browser.keys("Escape");
            await browser.waitUntil(async () => (await active()) === "other");
            expect(await isOpen()).toBe(false);
        });

        if (name === "alert-dialog")
            it('data-dismissible="false" keeps it open on Escape', async function () {
                await open({ "data-dismissible": "false" });
                await browser.keys("Escape");
                await browser.keys("Escape");
                expect(await isOpen()).toBe(true);
            });
        else {
            it("data-close-on-backdrop: a drag out of it leaves it open, a click outside closes it", async function () {
                await open({ "data-close-on-backdrop": "" });
                await press("text", "outside");
                expect(await isOpen()).toBe(true);
                await press("text", "text");
                expect(await isOpen()).toBe(true);
                await press("outside", "outside");
                await browser.waitUntil(async () => !(await isOpen()));
                await browser.waitUntil(async () => (await active()) === "opener");
            });

            it("without it a click on the backdrop does nothing", async function () {
                await open({});
                await press("outside", "outside");
                expect(await isOpen()).toBe(true);
            });
        }
    });
