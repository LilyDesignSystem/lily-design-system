/**
 * Undo / redo for typed-field edits: pure, so it is unit-tested without a browser. The components own nothing but the stacks:
 * the consumer owns the data, so an undo is reported the same way an edit is — through `onFieldEdit`, with the earlier value.
 */

/** One accepted edit: which record and field, the value it took and the value it replaced. */
export type EditRecord = { ownerId: string; fieldId: string; value: unknown; previous: unknown };

export type EditHistory = { undo: readonly EditRecord[]; redo: readonly EditRecord[] };

export const EMPTY_HISTORY: EditHistory = { undo: [], redo: [] };

/** Most steps kept; the oldest fall off. */
export const HISTORY_LIMIT = 100;

/** A new edit goes on the undo stack and ends any redo chain. */
export function recordEdit(
    history: EditHistory,
    record: EditRecord,
    limit: number = HISTORY_LIMIT,
): EditHistory {
    const undo = [...history.undo, record];
    return { undo: undo.length > limit ? undo.slice(undo.length - limit) : undo, redo: [] };
}

/**
 * What the field holds now, so a step is never applied over a later change (tasks.md P80-T2). Give `current` the value the
 * step's record and field hold at this moment; `equals` compares values (default {@link sameValue}).
 */
export type CurrentValue = { current: unknown; equals?: (a: unknown, b: unknown) => boolean };

/** A step back or forward: the history after it, the record to apply, or the record dropped because its field changed since. */
export type EditStep = {
    history: EditHistory;
    record: EditRecord | undefined;
    skipped?: EditRecord;
};

/** Only plain data and arrays have comparable fields. Custom serializers and class instances use identity. */
export function contentKeys(value: object): (string | symbol)[] | null {
    const prototype = Object.getPrototypeOf(value);
    if (!Array.isArray(value) && prototype !== null && prototype !== Object.prototype) return null;
    if (typeof Reflect.get(value, "toJSON") === "function") return null;
    return Reflect.ownKeys(value).filter((key) =>
        Object.prototype.propertyIsEnumerable.call(value, key),
    );
}

/** Compare dates by instant, plain data by content and opaque fields by identity. No serialization of consumer data. */
export function sameValue(a: unknown, b: unknown): boolean {
    if (Object.is(a, b)) return true;
    const seen = new WeakMap<object, WeakSet<object>>();
    function equal(left: unknown, right: unknown): boolean {
        if (Object.is(left, right)) return true;
        if (left instanceof Date && right instanceof Date)
            return Object.is(left.getTime(), right.getTime());
        if (
            left === null ||
            right === null ||
            typeof left !== "object" ||
            typeof right !== "object"
        )
            return false;
        if (
            Array.isArray(left)
                ? !Array.isArray(right) || left.length !== right.length
                : Array.isArray(right)
        )
            return false;

        // Remember pairs, so cycles terminate and a shared child can still match two equivalent copies.
        const matches = seen.get(left) ?? new WeakSet<object>();
        if (matches.has(right)) return true;
        matches.add(right);
        seen.set(left, matches);

        const keys = contentKeys(left);
        if (!keys || keys.length !== contentKeys(right)?.length) return false;
        return keys.every(
            (key) =>
                Object.prototype.propertyIsEnumerable.call(right, key) &&
                equal(Reflect.get(left, key), Reflect.get(right, key)),
        );
    }
    return equal(a, b);
}

/**
 * Step back: the record to reverse (apply `previous`), and the history with it moved to the redo stack.
 *
 * With `{ current }`, the field's value now: when it is not the value the step left (`record.value`), the field was changed
 * since, by someone else or from outside. Undo then applies nothing: the step is dropped (from undo, and not put on redo) and
 * returned as `skipped`, so a later change is never overwritten. Announce `labels.undoSkipped` only if the consumer gave it.
 */
export function undoEdit(history: EditHistory, now?: CurrentValue): EditStep {
    const record = history.undo[history.undo.length - 1];
    if (!record) return { history, record: undefined };
    if (now && !(now.equals ?? sameValue)(now.current, record.value))
        return {
            history: { undo: history.undo.slice(0, -1), redo: history.redo },
            record: undefined,
            skipped: record,
        };
    return {
        history: { undo: history.undo.slice(0, -1), redo: [...history.redo, record] },
        record,
    };
}

/**
 * Step forward: the record to re-apply (apply `value`), and the history with it moved back to the undo stack.
 *
 * With `{ current }`: when the field no longer holds what the undo left (`record.previous`), the step is dropped and
 * returned as `skipped`, as for {@link undoEdit}.
 */
export function redoEdit(history: EditHistory, now?: CurrentValue): EditStep {
    const record = history.redo[history.redo.length - 1];
    if (!record) return { history, record: undefined };
    if (now && !(now.equals ?? sameValue)(now.current, record.previous))
        return {
            history: { undo: history.undo, redo: history.redo.slice(0, -1) },
            record: undefined,
            skipped: record,
        };
    return {
        history: { undo: [...history.undo, record], redo: history.redo.slice(0, -1) },
        record,
    };
}

/** Whether a key press is Undo (Ctrl/Cmd+Z) or Redo (Ctrl/Cmd+Shift+Z, or Ctrl+Y), or neither. */
export function historyKey(event: {
    key: string;
    ctrlKey?: boolean;
    metaKey?: boolean;
    shiftKey?: boolean;
    altKey?: boolean;
}): "undo" | "redo" | null {
    if (event.altKey || !(event.ctrlKey || event.metaKey)) return null;
    const key = event.key.toLowerCase();
    if (key === "z") return event.shiftKey ? "redo" : "undo";
    if (key === "y" && !event.shiftKey) return "redo";
    return null;
}

/** What an edit callback returned is a save still under way: a promise, or anything with a `then`. */
export function isPendingSave(result: unknown): result is PromiseLike<unknown> {
    return typeof (result as PromiseLike<unknown> | null | undefined)?.then === "function";
}

/**
 * The words for a save that failed: the reason when it is text, meant for the person, else `fallback`. An `Error`'s message is for
 * developers ("Failed to fetch"), in no particular language, so it is never shown.
 */
export function saveErrorText(reason: unknown, fallback: string | undefined): string {
    return typeof reason === "string" && reason.trim() !== "" ? reason : (fallback ?? "");
}

/** What a component does around a save. See {@link handOverEdit}. */
export type SaveHooks = {
    /** The save began (`true`) or ended. Set before the callback runs, so a dialog it opens cannot commit the edit again. */
    busy: (on: boolean) => void;
    /** The callback returned a promise: say that the save is under way. */
    waiting: () => void;
    /** The promise settled: call `finish` unless the component is gone, and see to the focus. */
    settle: (finish: () => void) => void;
    /** The edit is certain. */
    saved: () => void;
    /** The promise rejected. The edit is not made. */
    refused: (reason: unknown) => void;
};

/**
 * Hands an edit to the consumer. `saved` runs once the edit is certain: at once, or when the promise that `call` returned resolves.
 * Returns whether it is certain already. An exception `call` throws itself is a mistake in its code, not a failed save, and is passed on.
 */
export function handOverEdit(call: () => unknown, hooks: SaveHooks): boolean {
    hooks.busy(true);
    let result: unknown;
    try {
        result = call();
    } finally {
        if (!isPendingSave(result)) hooks.busy(false);
    }
    if (!isPendingSave(result)) {
        hooks.saved();
        return true;
    }
    hooks.waiting();
    const settle = (finish: () => void): void =>
        hooks.settle(() => {
            hooks.busy(false);
            finish();
        });
    result.then(
        () => settle(hooks.saved),
        (reason: unknown) => settle(() => hooks.refused(reason)),
    );
    return false;
}
