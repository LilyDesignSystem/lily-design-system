// National identifier validation, ported from shared/national-identifiers.ts and proved equal by
// shared/vectors/national-identifiers.json (tasks.md P43-T3, P44-T4, P63). Pure functions: separators (space, dot, dash, slash)
// are ignored and nothing else is trimmed, padded, re-cased or defaulted. A bad value is reported with its reason, never repaired.
// Ported so far: the NHS number. The rest follow the shared module one family at a time.

/// Why a national identifier failed validation.
public enum IdentifierReason: String, Sendable, Equatable {
    /// Characters that cannot appear in this identifier.
    case characters
    /// The wrong number of characters.
    case length
    /// The check digit or check letter does not match.
    case checksum
    /// An embedded date of birth that is not a real calendar date.
    case date
    /// Another structural rule of the scheme.
    case structure
}

/// Valid, or invalid with the reason.
public enum IdentifierResult: Sendable, Equatable {
    case valid
    case invalid(IdentifierReason)

    public var isValid: Bool { self == .valid }
}

/// The identifier with its separators (space, dot, dash, slash) removed; nothing else is touched.
public func stripSeparators(_ value: String) -> String {
    String(value.unicodeScalars.filter { !" .-/".unicodeScalars.contains($0) }.map(Character.init))
}

/// ASCII digits only: a full-width or other script's digit is a character the scheme does not allow.
private func asciiDigits(_ s: String) -> [Int]? {
    guard !s.isEmpty else { return nil }
    var digits: [Int] = []
    for scalar in s.unicodeScalars {
        guard scalar.value >= 48, scalar.value <= 57 else { return nil }
        digits.append(Int(scalar.value - 48))
    }
    return digits
}

/// The NHS number of England, Wales and the Isle of Man: ten digits, Modulus 11 with weights 10 to 2; a check of 10 is never
/// issued.
public func validateNhsNumber(_ value: String) -> IdentifierResult {
    guard let d = asciiDigits(stripSeparators(value)) else { return .invalid(.characters) }
    guard d.count == 10 else { return .invalid(.length) }
    let sum = zip(d.prefix(9), [10, 9, 8, 7, 6, 5, 4, 3, 2]).reduce(0) { $0 + $1.0 * $1.1 }
    let remainder = sum % 11
    let check = remainder == 0 ? 0 : 11 - remainder
    guard check != 10, check == d[9] else { return .invalid(.checksum) }
    return .valid
}
