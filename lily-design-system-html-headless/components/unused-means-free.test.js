// unused-means-free.test.js
// Unused means free (tasks.md P82-T2, spec/headless): a closed popup, a hidden tooltip, a collapsed panel or a paused
// carousel keeps no timers, intervals or document- and window-level listeners.
//
// A page's scripts run before WebdriverIO can watch them, so each snippet is loaded, the watch is put on window and
// document, and the page is then written again from the shipped file with document.open(), which drops the first run's
// listeners and runs the snippet's scripts once more, under the watch. Timers that fire are no longer outstanding.

const fs = require("fs");
const path = require("path");

const slugs = [
    "accordion-checkbox",
    "combobox",
    "tooltip",
    "toast",
    "timeout-dialog",
    "carousel",
    "dropdown-menu",
    "context-menu",
];

describe("unused means free", function () {
    for (const slug of slugs) {
        it(`${slug} at rest keeps no timers and no document or window listeners`, async function () {
            const file = path.resolve(__dirname, `${slug}.html`);
            await browser.url("file://" + file);
            const html = fs.readFileSync(file, "utf8");
            await browser.execute((source) => {
                const pending = new Set();
                const added = [];
                window.__unused = { pending, added };
                const setT = window.setTimeout.bind(window);
                const clearT = window.clearTimeout.bind(window);
                const setI = window.setInterval.bind(window);
                const clearI = window.clearInterval.bind(window);
                window.setTimeout = (fn, ms, ...rest) => {
                    const id = setT(
                        (...a) => {
                            pending.delete(`t${id}`);
                            if (typeof fn === "function") fn(...a);
                        },
                        ms,
                        ...rest,
                    );
                    pending.add(`t${id}`);
                    return id;
                };
                window.clearTimeout = (id) => {
                    pending.delete(`t${id}`);
                    clearT(id);
                };
                window.setInterval = (fn, ms, ...rest) => {
                    const id = setI(fn, ms, ...rest);
                    pending.add(`i${id}`);
                    return id;
                };
                window.clearInterval = (id) => {
                    pending.delete(`i${id}`);
                    clearI(id);
                };
                for (const [target, name] of [
                    [document, "document"],
                    [window, "window"],
                ]) {
                    const add = target.addEventListener.bind(target);
                    const remove = target.removeEventListener.bind(target);
                    const live = new Map();
                    target.addEventListener = (type, listener, options) => {
                        live.set(listener, `${name}:${type}`);
                        added.push(live);
                        add(type, listener, options);
                    };
                    target.removeEventListener = (type, listener, options) => {
                        live.delete(listener);
                        remove(type, listener, options);
                    };
                }
                document.open();
                document.write(source);
                document.close();
            }, html);
            // Let anything a script queued on load run out.
            await browser.pause(300);
            const left = await browser.execute(() => {
                const { pending, added } = window.__unused;
                const listeners = new Set();
                for (const live of added) for (const where of live.values()) listeners.add(where);
                return { timers: [...pending], listeners: [...listeners] };
            });
            expect(left).toEqual({ timers: [], listeners: [] });
        });
    }
});
