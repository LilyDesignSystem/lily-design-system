import { describe, expect, test } from "vitest";
import { type HeldOrder, holdEntries, NOTHING_PENDING } from "./data-grid-hold";

const list = (ids: string, value = 0) => [...ids].map((id) => ({ id, row: { value } }));
const ids = (entries: { id: string }[]) => entries.map((entry) => entry.id).join("");
const from = (held: string, live: string, all = live, key = "k") =>
    holdEntries({
        hold: true,
        key,
        held: { key: "k", ids: [...held] } as HeldOrder,
        live: list(live, 1),
        all: list(all, 1),
    });

describe("holdEntries (P100-T4)", () => {
    test("with no hold, the live order is shown and nothing is held", () => {
        expect(
            holdEntries({
                hold: false,
                key: "k",
                held: { key: "k", ids: ["b", "a"] },
                live: list("ab"),
                all: list("ab"),
            }),
        ).toEqual({ entries: list("ab"), held: null, pending: NOTHING_PENDING });
    });
    test("the hold starts from the order on screen", () => {
        const start = holdEntries({
            hold: true,
            key: "k",
            held: null,
            live: list("ab"),
            all: list("ab"),
        });
        expect(ids(start.entries)).toBe("ab");
        expect(start.held).toEqual({ key: "k", ids: ["a", "b"] });
        expect(start.pending).toEqual(NOTHING_PENDING);
    });
    test("rows keep their place and show their new values", () => {
        const { entries, pending } = from("abc", "cab");
        expect(ids(entries)).toBe("abc");
        expect(entries.every((entry) => entry.row.value === 1)).toBe(true);
        expect(pending).toEqual({ added: 0, moved: 1, leaving: 0 });
    });
    test("a new row waits, and a row the filter no longer passes stays until the hold ends", () => {
        const { entries, pending } = from("abc", "adc", "abcd");
        expect(ids(entries)).toBe("abc");
        expect(pending).toEqual({ added: 1, moved: 0, leaving: 1 });
    });
    test("a row taken out of the data leaves at once, and is new if it comes back", () => {
        const first = from("abc", "ac");
        expect(ids(first.entries)).toBe("ac");
        expect(first.pending).toEqual(NOTHING_PENDING);
        expect(first.held!.ids).toEqual(["a", "c"]);
        expect(from("ac", "abc").pending.added).toBe(1);
    });
    test("moved is the fewest rows that change place", () => {
        expect(from("abcde", "edcba").pending.moved).toBe(4);
        expect(from("abcde", "abced").pending.moved).toBe(1);
        expect(from("abcde", "bcdea").pending.moved).toBe(1);
    });
    test("a sort or search the person makes applies at once and is held from then on", () => {
        const { entries, held, pending } = from("abc", "cba", "abc", "other");
        expect(ids(entries)).toBe("cba");
        expect(held).toEqual({ key: "other", ids: ["c", "b", "a"] });
        expect(pending).toEqual(NOTHING_PENDING);
    });
    test("with no held row left, the live order is taken", () => {
        expect(ids(from("", "ab").entries)).toBe("ab");
        expect(ids(from("xy", "ab").entries)).toBe("ab");
    });
});
