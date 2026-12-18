import { describe, expect, it, vi } from "vitest";
import { offerTags, tagsIn } from "./tag-entry";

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
    it("joins with a space when parse changed the tags", () => {
        expect(offerTags("a,b,c", ["A", "B", "C"], refuse("B", "C"))).toBe("B C");
    });
});
