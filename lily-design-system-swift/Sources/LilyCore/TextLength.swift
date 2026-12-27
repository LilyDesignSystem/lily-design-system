// The Swift port of shared/text-length.ts, proved equal by shared/vectors/text-length.json (tasks.md P85-T31): one count for
// a field's validator and the count shown beside it, so trimming and Unicode counting rules are written once. By default it
// counts grapheme clusters, what a person sees as one character: an emoji with a skin tone, a flag, or a Welsh w with a
// combining circumflex is one. Which characters join into one follows the platform's Unicode version.

/// What one character is: a grapheme cluster, a Unicode code point, as many databases count, or a UTF-16 code unit.
public enum TextLengthUnit: String, Sendable {
    case grapheme, codepoint, utf16
}

public enum TextLengthError: String, LilyRangeError {
    case max
}

/// A measured length against its limit. Show `count` and `max`, and validate with `over`.
public struct TextLength: Equatable, Sendable {
    public let count: Int
    public let max: Int?
    /// `max` minus `count`, negative when over; nil without a limit.
    public var remaining: Int? { max.map { $0 - count } }
    public var over: Bool { max.map { count > $0 } ?? false }
}

/// The length of `value` in `unit`s; with `trim`, without its leading and trailing white space, as most saves store it.
public func textLength(_ value: String, unit: TextLengthUnit = .grapheme, trim: Bool = false) -> Int {
    let text = trim ? trimmed(value) : value
    switch unit {
    case .grapheme: return text.count
    case .codepoint: return text.unicodeScalars.count
    case .utf16: return text.utf16.count
    }
}

/// `value` measured against an optional limit. A limit below 0 is an error, not a default.
public func measureText(
    _ value: String, max: Int? = nil, unit: TextLengthUnit = .grapheme, trim: Bool = false
) throws -> TextLength {
    if let max, max < 0 { throw TextLengthError.max }
    return TextLength(count: textLength(value, unit: unit, trim: trim), max: max)
}

/// The white space JavaScript's `trim()` removes, so a saved value measures the same on every platform.
private func isTrimmed(_ scalar: Unicode.Scalar) -> Bool {
    switch scalar.value {
    case 0x09...0x0D, 0x20, 0xA0, 0x1680, 0x2000...0x200A, 0x2028, 0x2029, 0x202F, 0x205F, 0x3000, 0xFEFF: true
    default: false
    }
}

// By scalar, not by Character: a combining mark after a space stays when the space goes, as in JavaScript.
private func trimmed(_ value: String) -> String {
    var scalars = Substring(value).unicodeScalars
    while let first = scalars.first, isTrimmed(first) { scalars.removeFirst() }
    while let last = scalars.last, isTrimmed(last) { scalars.removeLast() }
    return String(scalars)
}
