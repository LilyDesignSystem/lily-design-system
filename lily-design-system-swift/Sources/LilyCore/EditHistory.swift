// The Swift port of shared/edit-history.ts, proved equal by shared/vectors/edit-history.json (tasks.md P43-T3). Undo and redo for
// typed-field edits, pure: the component owns nothing but the stacks, and the consumer owns the data, so an undo is reported the
// same way an edit is, with the earlier value.

/// One accepted edit: which record and field, the value it took and the value it replaced.
public struct EditRecord<Value: Sendable & Equatable>: Sendable, Equatable {
    public let ownerId: String
    public let fieldId: String
    public let value: Value
    public let previous: Value

    public init(ownerId: String, fieldId: String, value: Value, previous: Value) {
        self.ownerId = ownerId
        self.fieldId = fieldId
        self.value = value
        self.previous = previous
    }
}

/// The undo and redo stacks, oldest first.
public struct EditHistory<Value: Sendable & Equatable>: Sendable, Equatable {
    public let undo: [EditRecord<Value>]
    public let redo: [EditRecord<Value>]

    public init(undo: [EditRecord<Value>] = [], redo: [EditRecord<Value>] = []) {
        self.undo = undo
        self.redo = redo
    }
}

/// Most steps kept; the oldest fall off.
public let historyLimit = 100

/// A new edit goes on the undo stack and ends any redo chain.
public func recordEdit<Value>(_ history: EditHistory<Value>, _ record: EditRecord<Value>, limit: Int = historyLimit) -> EditHistory<Value> {
    let undo = history.undo + [record]
    return EditHistory(undo: undo.count > limit ? Array(undo.suffix(max(0, limit))) : undo, redo: [])
}

/// Step back: the record to reverse (apply `previous`), and the history with it moved to the redo stack; nil when there is none.
public func undoEdit<Value>(_ history: EditHistory<Value>) -> (history: EditHistory<Value>, record: EditRecord<Value>?) {
    guard let record = history.undo.last else { return (history, nil) }
    return (EditHistory(undo: Array(history.undo.dropLast()), redo: history.redo + [record]), record)
}

/// Step forward: the record to re-apply (apply `value`), and the history with it moved back to the undo stack.
public func redoEdit<Value>(_ history: EditHistory<Value>) -> (history: EditHistory<Value>, record: EditRecord<Value>?) {
    guard let record = history.redo.last else { return (history, nil) }
    return (EditHistory(undo: history.undo + [record], redo: Array(history.redo.dropLast())), record)
}

/// Step back, unless the field changed since (tasks.md P80-T2). `current` is the value the record's field holds now: when it is
/// not the value the step left (`record.value`), nothing is applied, the step is dropped (from undo, and not put on redo) and
/// returned as `skipped`, so a later change is never overwritten.
public func undoEdit<Value>(_ history: EditHistory<Value>, current: Value)
    -> (history: EditHistory<Value>, record: EditRecord<Value>?, skipped: EditRecord<Value>?)
{
    guard let record = history.undo.last else { return (history, nil, nil) }
    if current != record.value {
        return (EditHistory(undo: Array(history.undo.dropLast()), redo: history.redo), nil, record)
    }
    return (EditHistory(undo: Array(history.undo.dropLast()), redo: history.redo + [record]), record, nil)
}

/// Step forward, unless the field no longer holds what the undo left (`record.previous`); then the step is dropped and skipped.
public func redoEdit<Value>(_ history: EditHistory<Value>, current: Value)
    -> (history: EditHistory<Value>, record: EditRecord<Value>?, skipped: EditRecord<Value>?)
{
    guard let record = history.redo.last else { return (history, nil, nil) }
    if current != record.previous {
        return (EditHistory(undo: history.undo, redo: Array(history.redo.dropLast())), nil, record)
    }
    return (EditHistory(undo: history.undo + [record], redo: Array(history.redo.dropLast())), record, nil)
}

/// Undo or redo, from a key press.
public enum HistoryKey: String, Sendable {
    case undo, redo
}

/// Whether a key press is Undo (Command or Control and Z) or Redo (with Shift, or Control and Y), or neither.
public func historyKey(key: String, control: Bool = false, command: Bool = false, shift: Bool = false, option: Bool = false) -> HistoryKey? {
    if option || !(control || command) { return nil }
    let lower = key.lowercased()
    if lower == "z" { return shift ? .redo : .undo }
    if lower == "y" && !shift { return .redo }
    return nil
}
