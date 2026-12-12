// The Kotlin port of shared/edit-history.ts, proved equal by shared/vectors/edit-history.json (tasks.md P43-T3). Undo and redo for
// typed-field edits, pure: the component owns nothing but the stacks, and the consumer owns the data, so an undo is reported the
// same way an edit is, with the earlier value.
package io.github.lilydesignsystem.core

/** One accepted edit: which record and field, the value it took and the value it replaced. */
public data class EditRecord<V>(val ownerId: String, val fieldId: String, val value: V, val previous: V)

/** The undo and redo stacks, oldest first. */
public data class EditHistory<V>(val undo: List<EditRecord<V>> = emptyList(), val redo: List<EditRecord<V>> = emptyList())

/**
 * A step back or forward: the history after it, and the record moved, or null when there was none. `skipped` is the step
 * dropped because its field changed since (tasks.md P80-T2).
 */
public data class EditStep<V>(val history: EditHistory<V>, val record: EditRecord<V>?, val skipped: EditRecord<V>? = null)

/** Most steps kept; the oldest fall off. */
public const val HISTORY_LIMIT: Int = 100

/** A new edit goes on the undo stack and ends any redo chain. */
public fun <V> recordEdit(history: EditHistory<V>, record: EditRecord<V>, limit: Int = HISTORY_LIMIT): EditHistory<V> {
    val undo = history.undo + record
    return EditHistory(undo = if (undo.size > limit) undo.takeLast(maxOf(0, limit)) else undo, redo = emptyList())
}

/** Step back: the record to reverse (apply `previous`), and the history with it moved to the redo stack. */
public fun <V> undoEdit(history: EditHistory<V>): EditStep<V> {
    val record = history.undo.lastOrNull() ?: return EditStep(history, null)
    return EditStep(EditHistory(undo = history.undo.dropLast(1), redo = history.redo + record), record)
}

/** Step forward: the record to re-apply (apply `value`), and the history with it moved back to the undo stack. */
public fun <V> redoEdit(history: EditHistory<V>): EditStep<V> {
    val record = history.redo.lastOrNull() ?: return EditStep(history, null)
    return EditStep(EditHistory(undo = history.undo + record, redo = history.redo.dropLast(1)), record)
}

/**
 * Step back, unless the field changed since (tasks.md P80-T2). `current` is the value the record's field holds now: when it is
 * not the value the step left (`record.value`), nothing is applied, the step is dropped (from undo, and not put on redo) and
 * returned as `skipped`, so a later change is never overwritten.
 */
public fun <V> undoEdit(history: EditHistory<V>, current: V): EditStep<V> {
    val record = history.undo.lastOrNull() ?: return EditStep(history, null)
    if (current != record.value) return EditStep(EditHistory(undo = history.undo.dropLast(1), redo = history.redo), null, record)
    return EditStep(EditHistory(undo = history.undo.dropLast(1), redo = history.redo + record), record)
}

/** Step forward, unless the field no longer holds what the undo left (`record.previous`); then the step is dropped and skipped. */
public fun <V> redoEdit(history: EditHistory<V>, current: V): EditStep<V> {
    val record = history.redo.lastOrNull() ?: return EditStep(history, null)
    if (current != record.previous) return EditStep(EditHistory(undo = history.undo, redo = history.redo.dropLast(1)), null, record)
    return EditStep(EditHistory(undo = history.undo + record, redo = history.redo.dropLast(1)), record)
}

/** Undo or redo, from a key press. */
public enum class HistoryKey(public val key: String) { UNDO("undo"), REDO("redo") }

/** Whether a key press is Undo (Control or Command and Z) or Redo (with Shift, or Control and Y), or neither. */
public fun historyKey(key: String, control: Boolean = false, meta: Boolean = false, shift: Boolean = false, alt: Boolean = false): HistoryKey? {
    if (alt || !(control || meta)) return null
    return when (key.lowercase()) {
        "z" -> if (shift) HistoryKey.REDO else HistoryKey.UNDO
        "y" -> if (shift) null else HistoryKey.REDO
        else -> null
    }
}
