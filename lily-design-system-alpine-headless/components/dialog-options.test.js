// Closing by the backdrop and where focus goes on closing (tasks.md P85-T16), written as attributes on the dialog.
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { mount, tick } from "../test/mount.js";

const proto = HTMLDialogElement.prototype;
beforeEach(() => {
    proto.showModal = function () {
        this.setAttribute("open", "");
    };
    proto.close = function () {
        this.removeAttribute("open");
        this.dispatchEvent(new Event("close"));
    };
});
afterEach(() => {
    delete proto.showModal;
    delete proto.close;
});

async function setup(name, data, part, attributes) {
    await mount(
        name,
        `<button id="list">List</button><div x-data="${data}"><dialog aria-label="Filters" ${attributes} x-bind="${part}"><button>Inside</button></dialog></div>`,
    );
    await tick();
    await tick();
    const dialog = document.querySelector("dialog");
    dialog.getBoundingClientRect = () => ({ left: 10, top: 10, right: 110, bottom: 110 });
    expect(dialog.open).toBe(true);
    const clickBackdrop = async () => {
        for (const type of ["pointerdown", "click"])
            dialog.dispatchEvent(new MouseEvent(type, { clientX: 5, clientY: 50 }));
        await tick();
    };
    return { dialog, clickBackdrop };
}

describe.each([
    ["dialog", "lilyDialog(true)", "dialog"],
    ["drawer", "lilyModalSurface(true)", "surface"],
])("%s", (name, data, part) => {
    it("data-close-on-backdrop closes it on a click on the backdrop", async () => {
        const { dialog, clickBackdrop } = await setup(name, data, part, "data-close-on-backdrop");
        await clickBackdrop();
        expect(dialog.open).toBe(false);
    });

    it("without it the backdrop does nothing", async () => {
        const { dialog, clickBackdrop } = await setup(name, data, part, "");
        await clickBackdrop();
        expect(dialog.open).toBe(true);
    });

    it("data-return-focus names the element focused on closing", async () => {
        const { dialog, clickBackdrop } = await setup(
            name,
            data,
            part,
            'data-close-on-backdrop data-return-focus="list"',
        );
        await clickBackdrop();
        expect(dialog.open).toBe(false);
        expect(document.activeElement.id).toBe("list");
    });
});

it("lilyDialog(open, false) never closes by its backdrop", async () => {
    const { dialog, clickBackdrop } = await setup(
        "dialog",
        "lilyDialog(true, false)",
        "dialog",
        "data-close-on-backdrop",
    );
    await clickBackdrop();
    expect(dialog.open).toBe(true);
});
