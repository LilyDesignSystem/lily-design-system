// National identifier validation, ported from shared/national-identifiers.ts and proved equal by
// shared/vectors/national-identifiers.json (tasks.md P43-T3, P44-T4, P63). Pure functions: separators (space, dot, dash, slash)
// are ignored and nothing else is trimmed, padded, re-cased or defaulted. A bad value is reported with its reason, never repaired.
// Ported so far: the NHS number, the Luhn, weighted-sum and Verhoeff families, and the Swedish, Polish, Norwegian, Estonian,
// Finnish, Czech and Slovak, Hungarian, Russian, Belgian, Swiss, French, Turkish, Bulgarian, Portuguese, Chilean, Uruguayan,
// Ecuadorian, Argentine, Mexican, South African, Singaporean, Taiwanese and Japanese identifiers. The rest follow one family at a time.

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

/// The Norwegian national identity number (fodselsnummer): eleven digits, DDMMYY, a three-digit individual number and two
/// Modulus-11 check digits (weights 3 7 6 1 8 9 4 5 2, then 5 4 3 2 7 6 5 4 3 2); a check that would be 10 is never issued. A
/// D-number adds 4 to the first digit of the day, an H-number adds 4 to the first digit of the month.
public func validateNorgeFodselsnummer(_ value: String) -> IdentifierResult {
    switch fixedDigits(value, count: 11) {
    case .failure(let reason): return .invalid(reason)
    case .success(let d):
        var day = pair(d, 0)
        var month = pair(d, 2)
        if day > 40 { day -= 40 }
        if month > 40 { month -= 40 }
        let yy = pair(d, 4)
        let serial = d[6] * 100 + d[7] * 10 + d[8]
        let century: Int
        if serial < 500 { century = 1900 }
        else if serial < 750 && yy >= 54 { century = 1800 }
        else if serial >= 900 && yy >= 40 { century = 1900 }
        else if yy < 40 { century = 2000 }
        else { century = 0 }
        guard century != 0, isCalendarDate(century + yy, month, day) else { return .invalid(.date) }
        let first = 11 - weightedSum(d, [3, 7, 6, 1, 8, 9, 4, 5, 2]) % 11
        let k1 = first == 11 ? 0 : first
        let second = 11 - weightedSum(d, [5, 4, 3, 2, 7, 6, 5, 4, 3, 2]) % 11
        let k2 = second == 11 ? 0 : second
        return k1 == d[9] && k2 == d[10] && k1 != 10 && k2 != 10 ? .valid : .invalid(.checksum)
    }
}

/// The Estonian personal identification code (isikukood): eleven digits, a century-and-sex digit (1 to 8), YYMMDD, a serial and a
/// check digit from weights 1 2 3 4 5 6 7 8 9 1 modulo 11, or, when that is 10, weights 3 4 5 6 7 8 9 1 2 3 (and 0 if that is 10
/// too).
public func validateEestiIsikukood(_ value: String) -> IdentifierResult {
    switch fixedDigits(value, count: 11) {
    case .failure(let reason): return .invalid(reason)
    case .success(let d):
        guard (1...8).contains(d[0]) else { return .invalid(.structure) }
        let century = 1800 + (d[0] - 1) / 2 * 100
        guard isCalendarDate(century + pair(d, 1), pair(d, 3), pair(d, 5)) else { return .invalid(.date) }
        var check = weightedSum(d, [1, 2, 3, 4, 5, 6, 7, 8, 9, 1]) % 11
        if check == 10 {
            check = weightedSum(d, [3, 4, 5, 6, 7, 8, 9, 1, 2, 3]) % 11
            if check == 10 { check = 0 }
        }
        return check == d[10] ? .valid : .invalid(.checksum)
    }
}

private let finnishCheck = Array("0123456789ABCDEFHJKLMNPRSTUVWXY")

/// The Finnish personal identity code (henkilotunnus): DDMMYY, a century sign (+ for the 1800s; - and U to Y for the 1900s; A to F
/// for the 2000s), a three-digit individual number (002 to 899) and a check character, the nine digits as a number modulo 31
/// looked up in 0123456789ABCDEFHJKLMNPRSTUVWXY. Only spaces are separators here (the sign is a dash), and nothing is re-cased.
public func validateSuomiHenkilotunnus(_ value: String) -> IdentifierResult {
    let s = value.replacingOccurrences(of: " ", with: "")
    let c = Array(s.unicodeScalars)
    let isDigit = { (u: Unicode.Scalar) in u.value >= 48 && u.value <= 57 }
    let isUpper = { (u: Unicode.Scalar) in u.value >= 65 && u.value <= 90 }
    let signOK = { (u: Unicode.Scalar) in u == "+" || u == "-" || ("A"..."F").contains(u) || ("U"..."Y").contains(u) }
    let shaped = c.count == 11 && c[0..<6].allSatisfy(isDigit) && signOK(c[6]) && c[7..<10].allSatisfy(isDigit)
        && (isDigit(c[10]) || isUpper(c[10]))
    // Lengths are counted as UTF-16 code units, as the TypeScript counts them.
    guard shaped else { return s.utf16.count != 11 ? .invalid(.length) : .invalid(.characters) }
    let n = c.map { Int($0.value) - 48 }
    let sign = c[6]
    let century = sign == "+" ? 1800 : ("A"..."F").contains(sign) ? 2000 : 1900
    guard isCalendarDate(century + n[4] * 10 + n[5], n[2] * 10 + n[3], n[0] * 10 + n[1]) else { return .invalid(.date) }
    let serial = n[7] * 100 + n[8] * 10 + n[9]
    guard (2...899).contains(serial) else { return .invalid(.structure) }
    let number = (0..<6).reduce(0) { $0 * 10 + n[$1] } * 1000 + serial
    return finnishCheck[number % 31] == Character(c[10]) ? .valid : .invalid(.checksum)
}

/// The Czech and Slovak birth number (rodne cislo), YYMMDD/SSSC: nine digits for someone born before 1954 (no check), or ten with
/// the whole number divisible by 11 (a check of 0 stands for a remainder of 10 in the first nine, used up to 1985). The month
/// carries the sex (+50 for women) and, from 2004, +20 when the serials of a day ran out.
public func validateRodneCislo(_ value: String) -> IdentifierResult {
    guard let d = asciiDigits(stripSeparators(value)) else { return .invalid(.characters) }
    guard d.count == 9 || d.count == 10 else { return .invalid(.length) }
    let yy = pair(d, 0)
    var month = pair(d, 2)
    if d.count == 9 && yy >= 54 { return .invalid(.structure) }
    if month > 50 { month -= 50 }
    if month > 20 { month -= 20 }
    let year = d.count == 9 ? 1900 + yy : yy < 54 ? 2000 + yy : 1900 + yy
    guard isCalendarDate(year, month, pair(d, 4)) else { return .invalid(.date) }
    if d.count == 9 { return .valid }
    let first9 = d.prefix(9).reduce(0) { $0 * 10 + $1 }
    let whole = first9 * 10 + d[9]
    return whole % 11 == 0 || (first9 % 11 == 10 && d[9] == 0) ? .valid : .invalid(.checksum)
}

/// The Hungarian social security (TAJ) number: nine digits, the ninth the sum of the first eight times 3 and 7 alternately,
/// modulo 10.
public func validateMagyarorszagTajSzam(_ value: String) -> IdentifierResult {
    switch fixedDigits(value, count: 9) {
    case .failure(let reason): return .invalid(reason)
    case .success(let d): return weightedSum(d, [3, 7, 3, 7, 3, 7, 3, 7]) % 10 == d[8] ? .valid : .invalid(.checksum)
    }
}

/// The Russian insurance number of individual ledger account (SNILS): eleven digits, the last two a check of the first nine times
/// 9 down to 1: the sum itself under 100, 0 for 100 or 101, otherwise the sum modulo 101 (with 100 again giving 0).
public func validateRossiyaSnils(_ value: String) -> IdentifierResult {
    switch fixedDigits(value, count: 11) {
    case .failure(let reason): return .invalid(reason)
    case .success(let d):
        let sum = weightedSum(d, [9, 8, 7, 6, 5, 4, 3, 2, 1])
        let check = sum < 100 ? sum : sum % 101 == 100 ? 0 : sum % 101
        return check == pair(d, 9) ? .valid : .invalid(.checksum)
    }
}

/// The Belgian National Register Number: eleven digits, YYMMDD, a three-digit serial, and a two-digit check equal to 97 minus the
/// first nine digits modulo 97, computed with a leading 2 for someone born in 2000 or later. The century is not written, so both
/// are tried. A month or day of 00 is allowed for an unknown birth date; a month with 20 or 40 added is a bis number.
public func validateBelgiqueRegistreNational(_ value: String) -> IdentifierResult {
    switch fixedDigits(value, count: 11) {
    case .failure(let reason): return .invalid(reason)
    case .success(let d):
        let month = pair(d, 2)
        if month > 12 && !(20...32).contains(month) && !(40...52).contains(month) { return .invalid(.date) }
        if pair(d, 4) > 31 { return .invalid(.date) }
        if d[6] == 0 && d[7] == 0 && d[8] == 0 { return .invalid(.structure) }
        let check = pair(d, 9)
        let base = d.prefix(9).reduce(0) { $0 * 10 + $1 }
        let expected = { (n: Int) in 97 - n % 97 }
        return check == expected(base) || check == expected(2_000_000_000 + base) ? .valid : .invalid(.checksum)
    }
}

/// The Swiss AHV (social security) number: thirteen digits starting 756, the last an EAN-13 check.
public func validateSchweizAhvNummer(_ value: String) -> IdentifierResult {
    switch fixedDigits(value, count: 13) {
    case .failure(let reason): return .invalid(reason)
    case .success(let d):
        guard d[0] == 7, d[1] == 5, d[2] == 6 else { return .invalid(.structure) }
        let sum = d.prefix(12).enumerated().reduce(0) { $0 + $1.element * ($1.offset % 2 == 0 ? 1 : 3) }
        return (10 - sum % 10) % 10 == d[12] ? .valid : .invalid(.checksum)
    }
}

/// The French NIR (social security number): 15 characters, a 13-character body (sex, birth year and month, department, commune,
/// order; Corsica's department is 2A or 2B) and a two-digit key equal to 97 minus the body modulo 97, with 2A read as 19 and 2B as
/// 18. Letters are upper-cased first, as the TypeScript does.
public func validateFranceNir(_ value: String) -> IdentifierResult {
    let c = Array(stripSeparators(value).uppercased().unicodeScalars)
    let digit = { (u: Unicode.Scalar) in u.value >= 48 && u.value <= 57 }
    guard !c.isEmpty, c.allSatisfy({ digit($0) || $0 == "A" || $0 == "B" }) else { return .invalid(.characters) }
    guard c.count == 15 else { return .invalid(.length) }
    let corsica = c[5] == "2" && (c[6] == "A" || c[6] == "B")
    let shaped = c[0..<5].allSatisfy(digit) && (corsica || (digit(c[5]) && digit(c[6]))) && c[7..<15].allSatisfy(digit)
    guard shaped else { return .invalid(.structure) }
    // The body modulo 97, digit by digit, with 2A as 19 and 2B as 18.
    var r = 0
    for (i, u) in c.prefix(13).enumerated() {
        let v: Int
        if i == 6 && corsica { v = c[6] == "A" ? 9 : 8 }
        else if i == 5 && corsica { v = 1 }
        else { v = Int(u.value) - 48 }
        r = (r * 10 + v) % 97
    }
    let key = (Int(c[13].value) - 48) * 10 + Int(c[14].value) - 48
    return 97 - r == key ? .valid : .invalid(.checksum)
}

/// The Turkish citizen number (TC Kimlik): eleven digits, the first not 0, and two check digits.
public func validateTurkiyeTcKimlikNumarasi(_ value: String) -> IdentifierResult {
    switch fixedDigits(value, count: 11) {
    case .failure(let reason): return .invalid(reason)
    case .success(let d):
        guard d[0] != 0 else { return .invalid(.structure) }
        let odd = d[0] + d[2] + d[4] + d[6] + d[8]
        let even = d[1] + d[3] + d[5] + d[7]
        let tenth = ((odd * 7 - even) % 10 + 10) % 10
        guard tenth == d[9] else { return .invalid(.checksum) }
        return d.prefix(10).reduce(0, +) % 10 == d[10] ? .valid : .invalid(.checksum)
    }
}

/// The Bulgarian Uniform Civil Number (EGN): ten digits, YYMMDD with the century in the month (+20 for the 1800s, +40 for the
/// 2000s), a three-digit serial and a check digit, the weighted sum 2 4 8 5 10 9 7 3 6 modulo 11 (a remainder of 10 gives 0).
public func validateBulgariaEdinenGrazhdanskiNomer(_ value: String) -> IdentifierResult {
    switch fixedDigits(value, count: 10) {
    case .failure(let reason): return .invalid(reason)
    case .success(let d):
        let monthField = pair(d, 2)
        let century = monthField > 40 ? 2000 : monthField > 20 ? 1800 : 1900
        let month = monthField - (century == 2000 ? 40 : century == 1800 ? 20 : 0)
        let day = pair(d, 4)
        guard (1...12).contains(month), day >= 1, isCalendarDate(century + pair(d, 0), month, day) else { return .invalid(.date) }
        return weightedSum(d, [2, 4, 8, 5, 10, 9, 7, 3, 6]) % 11 % 10 == d[9] ? .valid : .invalid(.checksum)
    }
}

/// The Portuguese tax number (NIF): nine digits, the ninth 11 minus the first eight (weights 9 to 2) modulo 11, 0 when that is 10
/// or 11.
public func validatePortugalNumeroDeIdentificacaoFiscal(_ value: String) -> IdentifierResult {
    switch fixedDigits(value, count: 9) {
    case .failure(let reason): return .invalid(reason)
    case .success(let d):
        let check = 11 - weightedSum(d, [9, 8, 7, 6, 5, 4, 3, 2]) % 11
        return (check >= 10 ? 0 : check) == d[8] ? .valid : .invalid(.checksum)
    }
}

/// The Chilean RUT (rol unico nacional): one to eight digits and a check digit or K, weights 2 to 7 from the right, 11 minus the
/// sum modulo 11 (11 is 0, 10 is K). A lower-case k is not re-cased.
public func validateChileRolUnicoNacional(_ value: String) -> IdentifierResult {
    let c = Array(stripSeparators(value).unicodeScalars)
    let digit = { (u: Unicode.Scalar) in u.value >= 48 && u.value <= 57 }
    guard let last = c.last, c.dropLast().allSatisfy(digit), digit(last) || last == "K" else { return .invalid(.characters) }
    guard (2...9).contains(c.count) else { return .invalid(.length) }
    let body = c.dropLast().map { Int($0.value) - 48 }.reversed()
    let sum = body.enumerated().reduce(0) { $0 + $1.element * (2 + $1.offset % 6) }
    let check = 11 - sum % 11
    let expected: Unicode.Scalar = check == 11 ? "0" : check == 10 ? "K" : Unicode.Scalar(UInt8(48 + check))
    return expected == last ? .valid : .invalid(.checksum)
}

/// The Uruguayan cedula de identidad: six or seven digits and a check digit, the digits (left-padded to seven) times
/// 2 9 8 7 6 3 4, 10 minus the sum modulo 10.
public func validateUruguayCedulaDeIdentidad(_ value: String) -> IdentifierResult {
    guard let d = asciiDigits(stripSeparators(value)) else { return .invalid(.characters) }
    guard d.count == 7 || d.count == 8 else { return .invalid(.length) }
    let body = Array(repeating: 0, count: 8 - d.count) + d.dropLast()
    let check = (10 - weightedSum(body, [2, 9, 8, 7, 6, 3, 4]) % 10) % 10
    return check == d[d.count - 1] ? .valid : .invalid(.checksum)
}

/// The Ecuadorian cedula de identidad: ten digits, a province 01 to 24 or 30, a third digit under 6, and a check from weights
/// 2 1 2 1 2 1 2 1 2 (a product over 9 loses 9).
public func validateEcuadorCedulaDeIdentidad(_ value: String) -> IdentifierResult {
    switch fixedDigits(value, count: 10) {
    case .failure(let reason): return .invalid(reason)
    case .success(let d):
        let province = pair(d, 0)
        guard ((1...24).contains(province) || province == 30) && d[2] <= 5 else { return .invalid(.structure) }
        let sum = d.prefix(9).enumerated().reduce(0) { total, item in
            let product = item.element * (item.offset % 2 == 0 ? 2 : 1)
            return total + (product > 9 ? product - 9 : product)
        }
        return (10 - sum % 10) % 10 == d[9] ? .valid : .invalid(.checksum)
    }
}

/// The Argentine CUIL or CUIT: eleven digits, a type prefix (20, 23, 24, 27, 30, 33, 34), weights 5 4 3 2 7 6 5 4 3 2, 11 minus the
/// sum modulo 11 (11 is 0; a 10 is never issued).
public func validateArgentinaCodigoUnicoDeIdentificacionLaboral(_ value: String) -> IdentifierResult {
    switch fixedDigits(value, count: 11) {
    case .failure(let reason): return .invalid(reason)
    case .success(let d):
        guard [20, 23, 24, 27, 30, 33, 34].contains(pair(d, 0)) else { return .invalid(.structure) }
        let check = 11 - weightedSum(d, [5, 4, 3, 2, 7, 6, 5, 4, 3, 2]) % 11
        let expected = check == 11 ? 0 : check
        return expected != 10 && expected == d[10] ? .valid : .invalid(.checksum)
    }
}

/// The largest day any year gives `month`: February is 29, because the century of a two-digit year is not always known.
private func maxDay(_ month: Int) -> Int { month == 2 ? 29 : [4, 6, 9, 11].contains(month) ? 30 : 31 }

private let curpAlphabet = Array("0123456789ABCDEFGHIJKLMNÑOPQRSTUVWXYZ".unicodeScalars)

/// The Mexican CURP: eighteen characters, YYMMDD, a sex letter (H, M or X), a state code, and a check digit from the
/// position-weighted (18 down to 2) alphabet values, 10 minus the sum modulo 10. Nothing is a separator and nothing is re-cased.
public func validateMexicoClaveUnicaDeRegistroDePoblacion(_ value: String) -> IdentifierResult {
    let c = Array(value.unicodeScalars)
    let digit = { (u: Unicode.Scalar) in u.value >= 48 && u.value <= 57 }
    let upper = { (u: Unicode.Scalar) in u.value >= 65 && u.value <= 90 }
    guard !c.isEmpty, c.allSatisfy({ digit($0) || upper($0) || $0 == "Ñ" }) else { return .invalid(.characters) }
    guard value.utf16.count == 18 else { return .invalid(.length) }
    let shaped = c[0..<4].allSatisfy(upper) && c[4..<10].allSatisfy(digit) && ["H", "M", "X"].contains(c[10])
        && c[11..<16].allSatisfy(upper) && (digit(c[16]) || upper(c[16])) && digit(c[17])
    guard shaped else { return .invalid(.structure) }
    let n = { (i: Int) in Int(c[i].value) - 48 }
    let month = n(6) * 10 + n(7)
    let day = n(8) * 10 + n(9)
    guard (1...12).contains(month), day >= 1, day <= maxDay(month) else { return .invalid(.date) }
    let sum = (0..<17).reduce(0) { $0 + curpAlphabet.firstIndex(of: c[$1])! * (18 - $1) }
    return (10 - sum % 10) % 10 == n(17) ? .valid : .invalid(.checksum)
}

/// The South African identity number: thirteen digits, YYMMDD, a sequence, a citizenship digit (0 or 1), and a Luhn check.
public func validateSouthAfricaIdentityNumber(_ value: String) -> IdentifierResult {
    switch fixedDigits(value, count: 13) {
    case .failure(let reason): return .invalid(reason)
    case .success(let d):
        let month = pair(d, 2)
        let day = pair(d, 4)
        guard (1...12).contains(month), day >= 1, day <= maxDay(month) else { return .invalid(.date) }
        guard d[10] <= 1 else { return .invalid(.structure) }
        return luhnValid(stripSeparators(value)) ? .valid : .invalid(.checksum)
    }
}

/// Upper-case ASCII letters and digits only.
private func upperAlphanumeric(_ c: [Unicode.Scalar]) -> Bool {
    !c.isEmpty && c.allSatisfy { ($0.value >= 48 && $0.value <= 57) || ($0.value >= 65 && $0.value <= 90) }
}

/// The Singapore NRIC or FIN: a prefix letter (S or T for citizens and permanent residents, F or G for foreigners), seven digits
/// and a check letter, from the weights 2 7 6 5 4 3 2 (plus 4 for T and G) modulo 11 looked up in JZIHGFEDCBA (S, T) or
/// XWUTRQPNMLK (F, G).
public func validateSingaporeNationalRegistrationIdentityCard(_ value: String) -> IdentifierResult {
    let c = Array(stripSeparators(value).unicodeScalars)
    guard upperAlphanumeric(c) else { return .invalid(.characters) }
    guard c.count == 9 else { return .invalid(.length) }
    let digits = c[1..<8].map { Int($0.value) - 48 }
    guard ["S", "T", "F", "G"].contains(c[0]), digits.allSatisfy({ (0...9).contains($0) }), c[8].value >= 65 else {
        return .invalid(.structure)
    }
    let sum = weightedSum(digits, [2, 7, 6, 5, 4, 3, 2]) + (c[0] == "T" || c[0] == "G" ? 4 : 0)
    let table = Array((c[0] == "S" || c[0] == "T" ? "JZIHGFEDCBA" : "XWUTRQPNMLK").unicodeScalars)
    return table[sum % 11] == c[8] ? .valid : .invalid(.checksum)
}

private let taiwanLetters = Array("ABCDEFGHJKLMNPQRSTUVXYWZIO".unicodeScalars)

/// The Taiwanese national identification number: a letter (the issuing county, A to Z), a digit 1, 2, 8 or 9, eight digits, and a
/// check making the weighted sum divisible by 10.
public func validateTaiwanGuominShenfenzhengTongyiBianhao(_ value: String) -> IdentifierResult {
    let c = Array(stripSeparators(value).unicodeScalars)
    guard upperAlphanumeric(c) else { return .invalid(.characters) }
    guard c.count == 10 else { return .invalid(.length) }
    let d = c[1...].map { Int($0.value) - 48 }
    guard c[0].value >= 65, [1, 2, 8, 9].contains(d[0]), d.allSatisfy({ (0...9).contains($0) }) else {
        return .invalid(.structure)
    }
    let code = taiwanLetters.firstIndex(of: c[0])! + 10
    let sum = code / 10 + code % 10 * 9 + weightedSum(d, [8, 7, 6, 5, 4, 3, 2, 1]) + d[8]
    return sum % 10 == 0 ? .valid : .invalid(.checksum)
}

/// The Japanese Individual Number (My Number): twelve digits, the last a check of the first eleven weighted 2 to 7 then 2 to 6 from
/// the right, 11 minus the sum modulo 11 (0 when the remainder is under 2).
public func validateNihonKojinBango(_ value: String) -> IdentifierResult {
    switch fixedDigits(value, count: 12) {
    case .failure(let reason): return .invalid(reason)
    case .success(let d):
        let sum = d.prefix(11).reversed().enumerated().reduce(0) { $0 + $1.element * ($1.offset < 6 ? $1.offset + 2 : $1.offset - 4) }
        let remainder = sum % 11
        return (remainder <= 1 ? 0 : 11 - remainder) == d[11] ? .valid : .invalid(.checksum)
    }
}
