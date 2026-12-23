// @vitest-environment jsdom
import { describe, expect, it, vi } from "vitest";
import { isTagEnter, offerTags, pasteTags, tagsIn } from "./tag-entry.js";

const commas = (text: string) => text.split(",");
const refuse =
    (...names: string[]) =>
    (tag: string) =>
        !names.includes(tag);

describe("tagsIn", () => {
    it("is the trimmed text without parse, and nothing for blank text", () => {
        expect(tagsIn(" ward 4 ")).toEqual(["ward 4"]);
        expect(tagsIn("  ")).toEqual([]);
    });
    it("trims what parse returns and drops blanks", () => {
        expect(tagsIn("a, b ,,c", commas)).toEqual(["a", "b", "c"]);
    });
});

describe("offerTags", () => {
    it("offers every tag in order and keeps nothing when all are accepted", () => {
        const add = vi.fn();
        expect(offerTags("a,b", ["a", "b"], add)).toBe("");
        expect(add.mock.calls).toEqual([["a"], ["b"]]);
        expect(offerTags("a", ["a"], undefined)).toBe("");
    });
    it("keeps the text as typed when all are rejected", () => {
        expect(offerTags(" a, b ", ["a", "b"], refuse("a", "b"))).toBe(" a, b ");
    });
    it("keeps each rejected tag with the separator that followed it", () => {
        expect(offerTags("a, b ,c,d", ["a", "b", "c", "d"], refuse("b", "d"))).toBe("b ,d");
    });
    it("finds a repeated tag at its own place", () => {
        expect(offerTags("a;a,b", ["a", "a", "b"], refuse("b"))).toBe("b");
    });
    it("keeps the original separator after each refused occurrence of a repeated tag", () => {
        const add = vi
            .fn()
            .mockReturnValueOnce(true)
            .mockReturnValueOnce(false)
            .mockReturnValueOnce(true)
            .mockReturnValueOnce(false);
        expect(offerTags("甲;甲,  乙 / 甲", ["甲", "甲", "乙", "甲"], add)).toBe("甲,  甲");
        expect(add).toHaveBeenCalledTimes(4);
    });
    it("joins with a space when parse changed the tags", () => {
        expect(offerTags("a,b,c", ["A", "B", "C"], refuse("B", "C"))).toBe("B C");
    });
});

describe("tag input actions", () => {
    it("leaves composing, cancelled and non-editable keystrokes to the browser", () => {
        const group = document.createElement("fieldset");
        const field = group.appendChild(document.createElement("input"));
        const key = (init: KeyboardEventInit = {}) =>
            new KeyboardEvent("keydown", { key: "Enter", cancelable: true, ...init });
        const cancelled = key();
        cancelled.preventDefault();
        for (const event of [
            cancelled,
            key({ key: "Tab" }),
            key({ keyCode: 229 }),
            key({ isComposing: true }),
        ])
            expect(isTagEnter(event, field)).toBe(false);
        field.readOnly = true;
        expect(isTagEnter(key(), field)).toBe(false);
        field.readOnly = false;
        group.disabled = true;
        expect(isTagEnter(key(), field)).toBe(false);
        group.disabled = false;
        expect(isTagEnter(key(), field)).toBe(true);
    });
});

describe("pasteTags", () => {
    const paste = (text: string | null) => ({
        clipboardData: text === null ? null : { getData: () => text },
        preventDefault: vi.fn(),
    });
    const run = (
        event: ReturnType<typeof paste>,
        parse: typeof commas | undefined,
        add = refuse(),
    ) => {
        const field = document.createElement("input");
        field.value = "xyz";
        field.setSelectionRange(1, 2);
        const put = vi.spyOn(field, "setRangeText");
        const taken = pasteTags(event as unknown as ClipboardEvent, field, parse, add);
        return { taken, put: put.mock.calls };
    };
    it.each(["defaultPrevented", "disabled", "readOnly"])(
        "ignores a paste when %s is set",
        (flag) => {
            const event = { ...paste("a,b"), defaultPrevented: flag === "defaultPrevented" };
            const field = document.createElement("input");
            field.disabled = flag === "disabled";
            field.readOnly = flag === "readOnly";
            const parse = vi.fn(commas);
            const add = vi.fn();
            expect(pasteTags(event as unknown as ClipboardEvent, field, parse, add)).toBe(false);
            expect(parse).not.toHaveBeenCalled();
            expect(add).not.toHaveBeenCalled();
            expect(event.preventDefault).not.toHaveBeenCalled();
        },
    );
    it("does not parse a disabled fieldset or overwrite a callback's new draft", () => {
        const group = document.createElement("fieldset");
        const field = group.appendChild(document.createElement("input"));
        field.value = "xyz";
        field.setSelectionRange(1, 2);
        const add = vi.fn((tag: string) => {
            field.value = "次";
            return tag !== "b";
        });
        const event = paste("a,b") as unknown as ClipboardEvent;
        group.disabled = true;
        expect(pasteTags(event, field, commas, add)).toBe(false);
        expect(add).not.toHaveBeenCalled();
        group.disabled = false;
        expect(pasteTags(event, field, commas, add)).toBe(false);
        expect(event.preventDefault).toHaveBeenCalledOnce();
        expect(field.value).toBe("次");
    });
    it("adds two tags or more in place of the text", () => {
        const event = paste("a,b");
        expect(run(event, commas)).toEqual({ taken: true, put: [] });
        expect(event.preventDefault).toHaveBeenCalledOnce();
    });
    it("puts refused text where the paste would have gone, caret after it", () => {
        expect(run(paste("a,b"), commas, refuse("b"))).toEqual({
            taken: true,
            put: [["b", 1, 2, "end"]],
        });
    });
    it("leaves a paste of one tag, of no text, or with no parse to the browser", () => {
        for (const [text, parse] of [
            ["a", commas],
            [null, commas],
            ["a,b", undefined],
        ] as const) {
            const event = paste(text);
            expect(run(event, parse)).toEqual({ taken: false, put: [] });
            expect(event.preventDefault).not.toHaveBeenCalled();
        }
    });
});
