import { describe, expect, it } from "vitest";
import {
    EMPTY_HISTORY,
    HISTORY_LIMIT,
    handOverEdit,
    historyKey,
    recordEdit,
    redoEdit,
    sameValue,
    undoEdit,
    type EditRecord,
} from "./edit-history";

const rec = (n: number): EditRecord => ({
    ownerId: "t1",
    fieldId: "cost",
    value: n + 1,
    previous: n,
});

describe("edit history", () => {
    it("starts empty and undoes nothing", () => {
        expect(undoEdit(EMPTY_HISTORY).record).toBeUndefined();
        expect(redoEdit(EMPTY_HISTORY).record).toBeUndefined();
    });
    it("undo returns the latest edit and moves it to redo", () => {
        let h = recordEdit(recordEdit(EMPTY_HISTORY, rec(1)), rec(2));
        const first = undoEdit(h);
        expect(first.record).toEqual(rec(2));
        h = first.history;
        expect(h.undo).toEqual([rec(1)]);
        expect(h.redo).toEqual([rec(2)]);
    });
    it("redo re-applies what undo took back", () => {
        const undone = undoEdit(recordEdit(EMPTY_HISTORY, rec(1))).history;
        const redone = redoEdit(undone);
        expect(redone.record).toEqual(rec(1));
        expect(redone.history).toEqual({ undo: [rec(1)], redo: [] });
    });
    it("a new edit ends the redo chain", () => {
        const undone = undoEdit(recordEdit(EMPTY_HISTORY, rec(1))).history;
        expect(recordEdit(undone, rec(5)).redo).toEqual([]);
    });
    it("keeps at most the limit, dropping the oldest", () => {
        let h = EMPTY_HISTORY;
        for (let i = 0; i < HISTORY_LIMIT + 5; i++) h = recordEdit(h, rec(i));
        expect(h.undo).toHaveLength(HISTORY_LIMIT);
        expect(h.undo[0]).toEqual(rec(5));
        expect(recordEdit(EMPTY_HISTORY, rec(1), 2).undo).toHaveLength(1);
    });
    it("is not mutated: earlier values stay intact", () => {
        const h = recordEdit(EMPTY_HISTORY, rec(1));
        undoEdit(h);
        expect(h.undo).toEqual([rec(1)]);
    });
    it("reads the keys", () => {
        expect(historyKey({ key: "z", ctrlKey: true })).toBe("undo");
        expect(historyKey({ key: "Z", metaKey: true })).toBe("undo");
        expect(historyKey({ key: "z", ctrlKey: true, shiftKey: true })).toBe("redo");
        expect(historyKey({ key: "y", ctrlKey: true })).toBe("redo");
        expect(historyKey({ key: "y", ctrlKey: true, shiftKey: true })).toBeNull();
        expect(historyKey({ key: "z" })).toBeNull();
        expect(historyKey({ key: "z", ctrlKey: true, altKey: true })).toBeNull();
    });
});

describe("undo never overwrites a later change (P80-T2)", () => {
    it("edit, the row changes from outside, undo does nothing and drops the step", () => {
        const h = recordEdit(EMPTY_HISTORY, rec(1)); // the cell went 1 -> 2
        const step = undoEdit(h, { current: 7 }); // someone else made it 7
        expect(step.record).toBeUndefined();
        expect(step.skipped).toEqual(rec(1));
        expect(step.history).toEqual({ undo: [], redo: [] });
    });
    it("undoes as before while the cell still holds the value the edit left", () => {
        const step = undoEdit(recordEdit(EMPTY_HISTORY, rec(1)), { current: 2 });
        expect(step.record).toEqual(rec(1));
        expect(step.skipped).toBeUndefined();
        expect(step.history.redo).toEqual([rec(1)]);
    });
    it("redo is dropped when the cell no longer holds what the undo left", () => {
        const undone = undoEdit(recordEdit(EMPTY_HISTORY, rec(1)), { current: 2 }).history;
        expect(redoEdit(undone, { current: 1 }).record).toEqual(rec(1));
        const step = redoEdit(undone, { current: 9 });
        expect(step.record).toBeUndefined();
        expect(step.skipped).toEqual(rec(1));
        expect(step.history).toEqual({ undo: [], redo: [] });
    });
    it("skips undo and redo across replacements of opaque fields", () => {
        const value = new Set(["a"]);
        const previous = new Map([["b", 1]]);
        const edit = { ...rec(1), previous, value };
        const history = recordEdit(EMPTY_HISTORY, edit);
        expect(undoEdit(history, { current: new Set(value) }).skipped).toBe(edit);
        const undone = undoEdit(history, { current: value });
        expect(undone.record).toBe(edit);
        expect(redoEdit(undone.history, { current: new Map(previous) }).skipped).toBe(edit);
        expect(redoEdit(undone.history, { current: previous }).record).toBe(edit);
    });
    it("checks nested bigints without serializing them", () => {
        const value = { count: BigInt(3) };
        const edit = { ...rec(1), value };
        const history = recordEdit(EMPTY_HISTORY, edit);
        expect(undoEdit(history, { current: { ...value } }).record).toBe(edit);
        expect(undoEdit(history, { current: { count: BigInt(4) } }).skipped).toBe(edit);
    });
    it("takes the consumer's equality", () => {
        const loose = (a: unknown, b: unknown) => String(a) === String(b);
        expect(
            undoEdit(recordEdit(EMPTY_HISTORY, rec(1)), { current: "2", equals: loose }).record,
        ).toEqual(rec(1));
    });
    it("compares dates by instant and arrays by content", () => {
        expect(sameValue(new Date(0), new Date(0))).toBe(true);
        expect(sameValue(["a", "b"], ["a", "b"])).toBe(true);
        expect(sameValue(["a"], ["b"])).toBe(false);
        expect(sameValue(Number.NaN, Number.NaN)).toBe(true);
        expect(sameValue(null, undefined)).toBe(false);
    });
});

describe("handOverEdit (tasks.md P89-T1b)", () => {
    /** Runs a hand-over and logs what the component is told, in order. */
    const run = (call: () => unknown, gone = false) => {
        const log: string[] = [];
        let error: unknown;
        let certain: boolean | undefined;
        try {
            certain = handOverEdit(
                () => {
                    log.push("call");
                    return call();
                },
                {
                    busy: (on) => log.push(on ? "busy" : "free"),
                    waiting: () => log.push("waiting"),
                    settle: (finish) => (gone ? log.push("gone") : finish()),
                    saved: () => log.push("saved"),
                    refused: (reason) => log.push(`refused ${reason}`),
                },
            );
        } catch (thrown) {
            error = thrown;
        }
        return { log, certain, error };
    };

    it("without a promise the edit is certain at once", () => {
        expect(run(() => undefined)).toMatchObject({
            log: ["busy", "call", "free", "saved"],
            certain: true,
        });
    });

    it("a promise is waited for, and its rejection refuses the edit", async () => {
        const good = run(() => Promise.resolve());
        expect(good).toMatchObject({ log: ["busy", "call", "waiting"], certain: false });
        const bad = run(() => Promise.reject("Taken"));
        await new Promise((r) => setTimeout(r));
        expect(good.log.slice(3)).toEqual(["free", "saved"]);
        expect(bad.log.slice(3)).toEqual(["free", "refused Taken"]);
    });

    it("a component that is gone hears no more", async () => {
        const { log } = run(() => Promise.resolve(), true);
        await new Promise((r) => setTimeout(r));
        expect(log).toEqual(["busy", "call", "waiting", "gone"]);
    });

    it("an exception of the callback itself is passed on, and nothing is left busy", () => {
        const bug = new Error("a bug");
        const { log, error } = run(() => {
            throw bug;
        });
        expect(error).toBe(bug);
        expect(log).toEqual(["busy", "call", "free"]);
    });
});
