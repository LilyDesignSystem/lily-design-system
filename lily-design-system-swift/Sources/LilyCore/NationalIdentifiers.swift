// National identifier validation, ported from shared/national-identifiers.ts and proved equal by
// shared/vectors/national-identifiers.json (tasks.md P43-T3, P44-T4, P63). Pure functions: separators (space, dot, dash, slash)
// are ignored and nothing else is trimmed, padded, re-cased or defaulted. A bad value is reported with its reason, never repaired.
// Ported so far: the NHS number, and the Luhn, weighted-sum and Verhoeff families. The rest follow one family at a time.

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

// MARK: - Check-digit primitives

/// True when `digits` (the whole number, check digit last) passes the Luhn check (ISO/IEC 7812-1).
public func luhnValid(_ digits: String) -> Bool {
    guard let d = asciiDigits(digits) else { return false }
    var sum = 0
    for (i, digit) in d.reversed().enumerated() {
        var v = digit
        if i % 2 == 1 {
            v *= 2
            if v > 9 { v -= 9 }
        }
        sum += v
    }
    return sum % 10 == 0
}

/// The sum of each digit times its weight, over as many digits as there are weights.
func weightedSum(_ digits: [Int], _ weights: [Int]) -> Int {
    zip(digits, weights).reduce(0) { $0 + $1.0 * $1.1 }
}

private let verhoeffD: [[Int]] = [
    [0, 1, 2, 3, 4, 5, 6, 7, 8, 9], [1, 2, 3, 4, 0, 6, 7, 8, 9, 5], [2, 3, 4, 0, 1, 7, 8, 9, 5, 6], [3, 4, 0, 1, 2, 8, 9, 5, 6, 7],
    [4, 0, 1, 2, 3, 9, 5, 6, 7, 8], [5, 9, 8, 7, 6, 0, 4, 3, 2, 1], [6, 5, 9, 8, 7, 1, 0, 4, 3, 2], [7, 6, 5, 9, 8, 2, 1, 0, 4, 3],
    [8, 7, 6, 5, 9, 3, 2, 1, 0, 4], [9, 8, 7, 6, 5, 4, 3, 2, 1, 0],
]
private let verhoeffP: [[Int]] = [
    [0, 1, 2, 3, 4, 5, 6, 7, 8, 9], [1, 5, 7, 6, 2, 8, 3, 0, 9, 4], [5, 8, 0, 3, 7, 9, 6, 1, 4, 2], [8, 9, 1, 6, 0, 4, 3, 5, 2, 7],
    [9, 4, 5, 3, 1, 2, 6, 8, 7, 0], [4, 2, 8, 6, 5, 7, 3, 9, 0, 1], [2, 7, 9, 3, 8, 0, 6, 4, 1, 5], [7, 0, 4, 6, 9, 1, 3, 2, 5, 8],
]

/// True when `digits` (check digit last) passes the Verhoeff check.
public func verhoeffValid(_ digits: String) -> Bool {
    guard let d = asciiDigits(digits) else { return false }
    var c = 0
    for (i, digit) in d.reversed().enumerated() { c = verhoeffD[c][verhoeffP[i % 8][digit]] }
    return c == 0
}

// MARK: - Identifiers

/// Digits of a fixed length, or the reason they are not.
private enum FixedDigits {
    case success([Int])
    case failure(IdentifierReason)
}

private func fixedDigits(_ value: String, count: Int) -> FixedDigits {
    guard let d = asciiDigits(stripSeparators(value)) else { return .failure(.characters) }
    guard d.count == count else { return .failure(.length) }
    return .success(d)
}

/// The Canadian Social Insurance Number: nine digits passing the Luhn check.
public func validateCanadaSocialInsuranceNumber(_ value: String) -> IdentifierResult {
    switch fixedDigits(value, count: 9) {
    case .failure(let reason): return .invalid(reason)
    case .success: return luhnValid(stripSeparators(value)) ? .valid : .invalid(.checksum)
    }
}

/// The Dutch citizen service number (BSN): nine digits satisfying the 11-proof, weights 9 to 2 and then -1, and not all zeros.
public func validateNederlandBurgerservicenummer(_ value: String) -> IdentifierResult {
    switch fixedDigits(value, count: 9) {
    case .failure(let reason): return .invalid(reason)
    case .success(let d):
        let sum = weightedSum(d, [9, 8, 7, 6, 5, 4, 3, 2, -1])
        return sum % 11 == 0 && sum != 0 ? .valid : .invalid(.checksum)
    }
}

/// The Australian Tax File Number: nine digits whose weighted sum (1, 4, 3, 7, 5, 8, 6, 9, 10) is a multiple of 11.
public func validateAustraliaTaxFileNumber(_ value: String) -> IdentifierResult {
    switch fixedDigits(value, count: 9) {
    case .failure(let reason): return .invalid(reason)
    case .success(let d): return weightedSum(d, [1, 4, 3, 7, 5, 8, 6, 9, 10]) % 11 == 0 ? .valid : .invalid(.checksum)
    }
}

/// The Indian Aadhaar number: twelve digits, the first 2 to 9, the last a Verhoeff check.
public func validateBharatAadhaar(_ value: String) -> IdentifierResult {
    switch fixedDigits(value, count: 12) {
    case .failure(let reason): return .invalid(reason)
    case .success(let d):
        if d[0] < 2 { return .invalid(.structure) }
        return verhoeffValid(stripSeparators(value)) ? .valid : .invalid(.checksum)
    }
}
