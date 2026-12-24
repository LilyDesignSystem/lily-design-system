import { flushSync, mount, unmount } from "svelte";
import { expect, test } from "vitest";
import { userEvent } from "vitest/browser";
import Dial from "../components/Dial/Dial.svelte";

test("a dial follows inherited direction and leaves hidden and inert shortcuts alone", async () => {
    const target = document.body.appendChild(document.createElement("div"));
    target.dir = "rtl";
    const app = mount(Dial, { target, props: { label: "Volume", value: 0.2, step: 0.1 } });
    try {
        flushSync();
        const dial = target.querySelector<HTMLElement>('[role="slider"]')!;
        dial.focus();
        await userEvent.keyboard("{ArrowLeft}");
        expect(dial.getAttribute("aria-valuenow")).toBe("0.3");
        target.dir = "ltr";
        await userEvent.keyboard("{ArrowLeft}");
        expect(dial.getAttribute("aria-valuenow")).toBe("0.2");
        for (const attr of ["inert", "hidden"]) {
            target.setAttribute(attr, "");
            const event = new KeyboardEvent("keydown", {
                key: "End",
                cancelable: true,
                bubbles: true,
            });
            dial.dispatchEvent(event);
            flushSync();
            expect(event.defaultPrevented).toBe(false);
            expect(dial.getAttribute("aria-valuenow")).toBe("0.2");
            target.removeAttribute(attr);
        }
    } finally {
        await unmount(app);
        target.remove();
    }
});
