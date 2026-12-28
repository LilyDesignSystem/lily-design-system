// TagInputDiv options.parse (tasks.md P85-T9): several tags at once, from Enter or from a paste.
import { describe, expect, it } from "vitest";
import { mount, snippet, tick } from "../test/mount.js";

describe("TagInputDiv parse (tasks.md P85-T9)", () => {
    const field = () => document.querySelector(".tag-input-div-field");
    const tags = () =>
        [...document.querySelectorAll(".tag-input-div-list-item span")].map((s) => s.textContent);
    const add = async (text) => {
        field().value = text;
        field().dispatchEvent(
            new KeyboardEvent("keydown", { key: "Enter", bubbles: true, cancelable: true }),
        );
        await tick();
    };
    async function setup() {
        const asked = [];
        window.tagOptions = {
            parse: (text) => text.split(","),
            onadd: (tag) => {
                asked.push(tag);
                return tag !== "b";
            },
        };
        await mount(
            "tag-input-div",
            snippet("tag-input-div").replace(
                "lilyTagInputDiv()",
                "lilyTagInputDiv([], window.tagOptions)",
            ),
        );
        return asked;
    }
    const paste = async (text) => {
        const event = new Event("paste", { bubbles: true, cancelable: true });
        Object.defineProperty(event, "clipboardData", { value: { getData: () => text } });
        field().dispatchEvent(event);
        await tick();
        return event.defaultPrevented;
    };

    it("Enter adds every tag and keeps the rejected ones", async () => {
        const asked = await setup();
        await add("a, b ,c");
        expect(asked).toEqual(["a", "b", "c"]);
        expect(tags()).toEqual(["a", "c"]);
        expect(field().value).toBe("b");
    });

    it("a paste of two or more adds them, and a paste of one stays a paste", async () => {
        await setup();
        field().value = "draft";
        expect(await paste("d")).toBe(false);
        expect(await paste("e,f")).toBe(true);
        expect(tags()).toEqual(["e", "f"]);
        expect(field().value).toBe("draft");
    });
});
