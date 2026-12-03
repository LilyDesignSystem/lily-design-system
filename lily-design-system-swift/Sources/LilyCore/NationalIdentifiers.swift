// National identifier validation, ported from shared/national-identifiers.ts and proved equal by
// shared/vectors/national-identifiers.json (tasks.md P43-T3, P44-T4, P63). Pure functions: separators (space, dot, dash, slash)
// are ignored and nothing else is trimmed, padded, re-cased or defaulted. A bad value is reported with its reason, never repaired.
// Ported so far: the NHS number, the Luhn, weighted-sum and Verhoeff families, and the Swedish and Polish identifiers. The rest follow one family at a time.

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

/// True when year, month and day (month 1 to 12) name a real calendar day; the year is a full year (proleptic Gregorian).
public func isCalendarDate(_ year: Int, _ month: Int, _ day: Int) -> Bool {
    guard (1...12).contains(month), day >= 1 else { return false }
    // The same 400-year cycle as the TypeScript, so a negative year behaves identically.
    let y = 2000 + year % 400
    let leap = (y % 4 == 0 && y % 100 != 0) || y % 400 == 0
    let days = [31, leap ? 29 : 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31][month - 1]
    return day <= days
}

/// A two-digit number from `digits` starting at `at`.
private func pair(_ d: [Int], _ at: Int) -> Int { d[at] * 10 + d[at + 1] }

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

/// The Swedish personal identity number (personnummer): ten digits as YYMMDDNNNC, or twelve as YYYYMMDDNNNC, the last a Luhn
/// check over the ten-digit form, and a real date (a day above 60 is a samordningsnummer, the real day plus 60). A plus sign,
/// written for someone over 100, is a separator.
public func validateSverigePersonnummer(_ value: String) -> IdentifierResult {
    let s = stripSeparators(value.replacingOccurrences(of: "+", with: ""))
    guard let all = asciiDigits(s) else { return .invalid(.characters) }
    guard all.count == 10 || all.count == 12 else { return .invalid(.length) }
    let d = all.count == 12 ? Array(all.dropFirst(2)) : all
    let mm = pair(d, 2)
    var dd = pair(d, 4)
    if dd > 60 { dd -= 60 }
    // Without a century only the month and the largest day of any year can be checked.
    let dateOK = all.count == 12
        ? isCalendarDate(pair(all, 0) * 100 + pair(all, 2), mm, dd)
        : (1...12).contains(mm) && (1...31).contains(dd)
    guard dateOK else { return .invalid(.date) }
    return luhnValid(d.map(String.init).joined()) ? .valid : .invalid(.checksum)
}

/// The Polish PESEL: eleven digits, YYMMDD with the month carrying the century (+80 for 1800s, +20 for 2000s, +40 for 2100s,
/// +60 for 2200s), a serial, and a check digit from weights 1 3 7 9 1 3 7 9 1 3.
public func validatePolskaPesel(_ value: String) -> IdentifierResult {
    switch fixedDigits(value, count: 11) {
    case .failure(let reason): return .invalid(reason)
    case .success(let d):
        let monthField = pair(d, 2)
        let century = [1900, 2000, 2100, 2200, 1800][monthField / 20]
        guard isCalendarDate(century + pair(d, 0), monthField % 20, pair(d, 4)) else { return .invalid(.date) }
        let check = (10 - weightedSum(d, [1, 3, 7, 9, 1, 3, 7, 9, 1, 3]) % 10) % 10
        return check == d[10] ? .valid : .invalid(.checksum)
    }
}
