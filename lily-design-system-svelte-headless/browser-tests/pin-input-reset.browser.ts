import { flushSync, mount, unmount } from "svelte";
import { expect, test } from "vitest";
import PinInputDiv from "../components/PinInputDiv/PinInputDiv.svelte";

test("a PIN paste and Backspace in the reset task both start with the original slots", async () => {
    const form = document.body.appendChild(document.createElement("form"));
    const app = mount(PinInputDiv, { target: form, props: { label: "Code", value: "123" } });
    try {
        flushSync();
        const boxes = Array.from(form.querySelectorAll("input"));
        const read = () => boxes.map((box) => box.value);
        const paste = (index: number, text: string) => {
            const event = new Event("paste", { bubbles: true, cancelable: true });
            Object.defineProperty(event, "clipboardData", { value: { getData: () => text } });
            expect(boxes[index].dispatchEvent(event)).toBe(false);
            flushSync();
        };
        paste(0, "9876");
        form.reset();
        paste(1, "45");
        expect(read()).toEqual(["1", "4", "5", ""]);
        expect(document.activeElement).toBe(boxes[3]);
        paste(3, "7");
        form.reset();
        const backspace = new KeyboardEvent("keydown", {
            key: "Backspace",
            bubbles: true,
            cancelable: true,
        });
        expect(boxes[3].dispatchEvent(backspace)).toBe(false);
        flushSync();
        expect(read()).toEqual(["1", "2", "", ""]);
        expect(document.activeElement).toBe(boxes[2]);
        await new Promise((resolve) => setTimeout(resolve, 0));
        expect(read()).toEqual(["1", "2", "", ""]);
    } finally {
        await unmount(app);
        form.remove();
    }
});
