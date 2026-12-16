import { describe, expect, test } from "vitest";

import { measureText, textLength } from "./text-length";

const cp = (...points: number[]) => String.fromCodePoint(...points);
const thumb = cp(0x1f44d, 0x1f3fd); // thumbs up with a skin tone: two code points, four UTF-16 units
const walesFlag = cp(0x1f3f4, 0xe0067, 0xe0062, 0xe0077, 0xe006c, 0xe0073, 0xe007f); // a tag sequence
const wCircumflex = "w" + cp(0x302); // w plus a combining circumflex
const party = cp(0x1f389);
const hospital = cp(0x1f3e5);

describe("textLength", () => {
    test("counts what a person sees as one character by default", () => {
        expect(textLength("Ward 7")).toBe(6);
        expect(textLength(thumb)).toBe(1);
        expect(textLength(walesFlag)).toBe(1);
        expect(textLength(wCircumflex)).toBe(1);
    });

    test("code points and UTF-16 units, for a database limit or a native maxlength", () => {
        expect(textLength(thumb, { unit: "codepoint" })).toBe(2);
        expect(textLength(thumb, { unit: "utf16" })).toBe(4);
    });

    test("trims only when asked", () => {
        expect(textLength(`  Cymraeg ${party}  `)).toBe(13);
        expect(textLength(`  Cymraeg ${party}  `, { trim: true })).toBe(9);
    });

    test("an unknown unit is an error", () => {
        expect(() => textLength("a", { unit: "byte" as never })).toThrow(RangeError);
    });
});

describe("measureText", () => {
    test("a pasted value with emoji and trailing spaces, as the Roadmaps check asks", () => {
        expect(measureText(`Ysbyty ${hospital} newydd   `, 15, { trim: true })).toEqual({
            count: 15,
            max: 15,
            remaining: 0,
            over: false,
        });
        expect(measureText(`Ysbyty ${hospital} newydd!`, 15)).toEqual({
            count: 16,
            max: 15,
            remaining: -1,
            over: true,
        });
    });

    test("without a limit there is nothing remaining and nothing over", () => {
        expect(measureText("abc")).toEqual({ count: 3, over: false });
    });

    test("a limit that is not a whole number of 0 or more is an error", () => {
        for (const max of [-1, 1.5, Number.NaN, Number.POSITIVE_INFINITY])
            expect(() => measureText("a", max)).toThrow(RangeError);
        expect(measureText("", 0)).toEqual({ count: 0, max: 0, remaining: 0, over: false });
    });
});
