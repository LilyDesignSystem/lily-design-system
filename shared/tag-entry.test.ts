import { describe, expect, it, vi } from "vitest";
import { offerTags, pasteTags, tagsIn } from "./tag-entry";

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
        const field = { selectionStart: 1, selectionEnd: 2, setRangeText: vi.fn() };
        const taken = pasteTags(
            event as unknown as ClipboardEvent,
            field as unknown as HTMLInputElement,
            parse,
            add,
        );
        return { taken, put: field.setRangeText.mock.calls };
    };
    it.each(["defaultPrevented", "disabled", "readOnly"])(
        "ignores a paste when %s is set",
        (flag) => {
            const event = { ...paste("a,b"), defaultPrevented: flag === "defaultPrevented" };
            const field = { disabled: flag === "disabled", readOnly: flag === "readOnly" };
            const parse = vi.fn(commas);
            const add = vi.fn();
            expect(
                pasteTags(
                    event as unknown as ClipboardEvent,
                    field as HTMLInputElement,
                    parse,
                    add,
                ),
            ).toBe(false);
            expect(parse).not.toHaveBeenCalled();
            expect(add).not.toHaveBeenCalled();
            expect(event.preventDefault).not.toHaveBeenCalled();
        },
    );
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
