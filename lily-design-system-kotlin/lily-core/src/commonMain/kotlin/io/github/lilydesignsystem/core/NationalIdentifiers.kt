// National identifier validation, ported from shared/national-identifiers.ts and proved equal by
// shared/vectors/national-identifiers.json (tasks.md P43-T3, P45-T4, P63). Pure functions: separators (space, dot, dash, slash)
// are ignored and nothing else is trimmed, padded, re-cased or defaulted. A bad value is reported with its reason, never repaired.
// Ported so far: the NHS number, the Luhn, weighted-sum and Verhoeff families, and the Swedish, Polish, Norwegian, Estonian,
// Finnish, Czech and Slovak, Hungarian, Russian, Belgian, Swiss, French, Turkish, Bulgarian, Portuguese, Chilean, Uruguayan,
// Ecuadorian and Argentine identifiers. The rest follow one family at a time.
package io.github.lilydesignsystem.core

/** Why a national identifier failed validation. */
public enum class IdentifierReason(public val key: String) {
    /** Characters that cannot appear in this identifier. */
    CHARACTERS("characters"),
    /** The wrong number of characters. */
    LENGTH("length"),
    /** The check digit or check letter does not match. */
    CHECKSUM("checksum"),
    /** An embedded date of birth that is not a real calendar date. */
    DATE("date"),
    /** Another structural rule of the scheme. */
    STRUCTURE("structure"),
}

/** Valid, or invalid with the reason. */
public sealed interface IdentifierResult {
    public data object Valid : IdentifierResult
    public data class Invalid(val reason: IdentifierReason) : IdentifierResult
}

/** The identifier with its separators (space, dot, dash, slash) removed; nothing else is touched. */
public fun stripSeparators(value: String): String = value.filterNot { it == ' ' || it == '.' || it == '-' || it == '/' }

/** ASCII digits only: a full-width or other script's digit is a character the scheme does not allow. */
private fun asciiDigits(s: String): List<Int>? =
    if (s.isEmpty() || s.any { it !in '0'..'9' }) null else s.map { it - '0' }

/** The NHS number of England, Wales and the Isle of Man: ten digits, Modulus 11 with weights 10 to 2; a check of 10 is never issued. */
public fun validateNhsNumber(value: String): IdentifierResult {
    val d = asciiDigits(stripSeparators(value)) ?: return IdentifierResult.Invalid(IdentifierReason.CHARACTERS)
    if (d.size != 10) return IdentifierResult.Invalid(IdentifierReason.LENGTH)
    val sum = (0 until 9).sumOf { d[it] * (10 - it) }
    val remainder = sum % 11
    val check = if (remainder == 0) 0 else 11 - remainder
    if (check == 10 || check != d[9]) return IdentifierResult.Invalid(IdentifierReason.CHECKSUM)
    return IdentifierResult.Valid
}

// Check-digit primitives

/** True when [digits] (the whole number, check digit last) passes the Luhn check (ISO/IEC 7812-1). */
public fun luhnValid(digits: String): Boolean {
    val d = asciiDigits(digits) ?: return false
    var sum = 0
    d.reversed().forEachIndexed { i, digit ->
        var v = digit
        if (i % 2 == 1) {
            v *= 2
            if (v > 9) v -= 9
        }
        sum += v
    }
    return sum % 10 == 0
}

/** The sum of each digit times its weight, over as many digits as there are weights. */
internal fun weightedSum(digits: List<Int>, weights: List<Int>): Int = digits.zip(weights).sumOf { (d, w) -> d * w }

private val VERHOEFF_D = listOf(
    listOf(0, 1, 2, 3, 4, 5, 6, 7, 8, 9), listOf(1, 2, 3, 4, 0, 6, 7, 8, 9, 5), listOf(2, 3, 4, 0, 1, 7, 8, 9, 5, 6),
    listOf(3, 4, 0, 1, 2, 8, 9, 5, 6, 7), listOf(4, 0, 1, 2, 3, 9, 5, 6, 7, 8), listOf(5, 9, 8, 7, 6, 0, 4, 3, 2, 1),
    listOf(6, 5, 9, 8, 7, 1, 0, 4, 3, 2), listOf(7, 6, 5, 9, 8, 2, 1, 0, 4, 3), listOf(8, 7, 6, 5, 9, 3, 2, 1, 0, 4),
    listOf(9, 8, 7, 6, 5, 4, 3, 2, 1, 0),
)
private val VERHOEFF_P = listOf(
    listOf(0, 1, 2, 3, 4, 5, 6, 7, 8, 9), listOf(1, 5, 7, 6, 2, 8, 3, 0, 9, 4), listOf(5, 8, 0, 3, 7, 9, 6, 1, 4, 2),
    listOf(8, 9, 1, 6, 0, 4, 3, 5, 2, 7), listOf(9, 4, 5, 3, 1, 2, 6, 8, 7, 0), listOf(4, 2, 8, 6, 5, 7, 3, 9, 0, 1),
    listOf(2, 7, 9, 3, 8, 0, 6, 4, 1, 5), listOf(7, 0, 4, 6, 9, 1, 3, 2, 5, 8),
)

/** True when [digits] (check digit last) passes the Verhoeff check. */
public fun verhoeffValid(digits: String): Boolean {
    val d = asciiDigits(digits) ?: return false
    var c = 0
    d.reversed().forEachIndexed { i, digit -> c = VERHOEFF_D[c][VERHOEFF_P[i % 8][digit]] }
    return c == 0
}

/** True when [year], [month] and [day] (month 1 to 12) name a real calendar day; the year is a full year (proleptic Gregorian). */
public fun isCalendarDate(year: Int, month: Int, day: Int): Boolean {
    if (month !in 1..12 || day < 1) return false
    // The same 400-year cycle as the TypeScript, so a negative year behaves identically.
    val y = 2000 + year % 400
    val leap = (y % 4 == 0 && y % 100 != 0) || y % 400 == 0
    val days = listOf(31, if (leap) 29 else 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31)[month - 1]
    return day <= days
}

/** A two-digit number from [d] starting at [at]. */
private fun pair(d: List<Int>, at: Int): Int = d[at] * 10 + d[at + 1]

// Identifiers

/** Digits of a fixed length, or the reason they are not. */
private fun fixedDigits(value: String, count: Int): Pair<List<Int>?, IdentifierReason?> {
    val d = asciiDigits(stripSeparators(value)) ?: return null to IdentifierReason.CHARACTERS
    return if (d.size != count) null to IdentifierReason.LENGTH else d to null
}

private fun check(ok: Boolean): IdentifierResult = if (ok) IdentifierResult.Valid else IdentifierResult.Invalid(IdentifierReason.CHECKSUM)

/** The Canadian Social Insurance Number: nine digits passing the Luhn check. */
public fun validateCanadaSocialInsuranceNumber(value: String): IdentifierResult {
    val (d, reason) = fixedDigits(value, 9)
    if (d == null) return IdentifierResult.Invalid(reason!!)
    return check(luhnValid(stripSeparators(value)))
}

/** The Dutch citizen service number (BSN): nine digits satisfying the 11-proof, weights 9 to 2 and then -1, and not all zeros. */
public fun validateNederlandBurgerservicenummer(value: String): IdentifierResult {
    val (d, reason) = fixedDigits(value, 9)
    if (d == null) return IdentifierResult.Invalid(reason!!)
    val sum = weightedSum(d, listOf(9, 8, 7, 6, 5, 4, 3, 2, -1))
    return check(sum % 11 == 0 && sum != 0)
}

/** The Australian Tax File Number: nine digits whose weighted sum (1, 4, 3, 7, 5, 8, 6, 9, 10) is a multiple of 11. */
public fun validateAustraliaTaxFileNumber(value: String): IdentifierResult {
    val (d, reason) = fixedDigits(value, 9)
    if (d == null) return IdentifierResult.Invalid(reason!!)
    return check(weightedSum(d, listOf(1, 4, 3, 7, 5, 8, 6, 9, 10)) % 11 == 0)
}

/** The Indian Aadhaar number: twelve digits, the first 2 to 9, the last a Verhoeff check. */
public fun validateBharatAadhaar(value: String): IdentifierResult {
    val (d, reason) = fixedDigits(value, 12)
    if (d == null) return IdentifierResult.Invalid(reason!!)
    if (d[0] < 2) return IdentifierResult.Invalid(IdentifierReason.STRUCTURE)
    return check(verhoeffValid(stripSeparators(value)))
}

/**
 * The Swedish personal identity number (personnummer): ten digits as YYMMDDNNNC, or twelve as YYYYMMDDNNNC, the last a Luhn
 * check over the ten-digit form, and a real date (a day above 60 is a samordningsnummer, the real day plus 60). A plus sign,
 * written for someone over 100, is a separator.
 */
public fun validateSverigePersonnummer(value: String): IdentifierResult {
    val all = asciiDigits(stripSeparators(value.replace("+", ""))) ?: return IdentifierResult.Invalid(IdentifierReason.CHARACTERS)
    if (all.size != 10 && all.size != 12) return IdentifierResult.Invalid(IdentifierReason.LENGTH)
    val d = if (all.size == 12) all.drop(2) else all
    val mm = pair(d, 2)
    var dd = pair(d, 4)
    if (dd > 60) dd -= 60
    // Without a century only the month and the largest day of any year can be checked.
    val dateOk = if (all.size == 12) isCalendarDate(pair(all, 0) * 100 + pair(all, 2), mm, dd) else mm in 1..12 && dd in 1..31
    if (!dateOk) return IdentifierResult.Invalid(IdentifierReason.DATE)
    return check(luhnValid(d.joinToString("")))
}

/**
 * The Polish PESEL: eleven digits, YYMMDD with the month carrying the century (+80 for 1800s, +20 for 2000s, +40 for 2100s,
 * +60 for 2200s), a serial, and a check digit from weights 1 3 7 9 1 3 7 9 1 3.
 */
public fun validatePolskaPesel(value: String): IdentifierResult {
    val (d, reason) = fixedDigits(value, 11)
    if (d == null) return IdentifierResult.Invalid(reason!!)
    val monthField = pair(d, 2)
    val century = listOf(1900, 2000, 2100, 2200, 1800)[monthField / 20]
    if (!isCalendarDate(century + pair(d, 0), monthField % 20, pair(d, 4))) return IdentifierResult.Invalid(IdentifierReason.DATE)
    val checkDigit = (10 - weightedSum(d, listOf(1, 3, 7, 9, 1, 3, 7, 9, 1, 3)) % 10) % 10
    return check(checkDigit == d[10])
}

/**
 * The Norwegian national identity number (fodselsnummer): eleven digits, DDMMYY, a three-digit individual number and two
 * Modulus-11 check digits (weights 3 7 6 1 8 9 4 5 2, then 5 4 3 2 7 6 5 4 3 2); a check that would be 10 is never issued. A
 * D-number adds 4 to the first digit of the day, an H-number adds 4 to the first digit of the month.
 */
public fun validateNorgeFodselsnummer(value: String): IdentifierResult {
    val (d, reason) = fixedDigits(value, 11)
    if (d == null) return IdentifierResult.Invalid(reason!!)
    var day = pair(d, 0)
    var month = pair(d, 2)
    if (day > 40) day -= 40
    if (month > 40) month -= 40
    val yy = pair(d, 4)
    val serial = d[6] * 100 + d[7] * 10 + d[8]
    val century = when {
        serial < 500 -> 1900
        serial < 750 && yy >= 54 -> 1800
        serial >= 900 && yy >= 40 -> 1900
        yy < 40 -> 2000
        else -> 0
    }
    if (century == 0 || !isCalendarDate(century + yy, month, day)) return IdentifierResult.Invalid(IdentifierReason.DATE)
    val first = 11 - weightedSum(d, listOf(3, 7, 6, 1, 8, 9, 4, 5, 2)) % 11
    val k1 = if (first == 11) 0 else first
    val second = 11 - weightedSum(d, listOf(5, 4, 3, 2, 7, 6, 5, 4, 3, 2)) % 11
    val k2 = if (second == 11) 0 else second
    return check(k1 == d[9] && k2 == d[10] && k1 != 10 && k2 != 10)
}

/**
 * The Estonian personal identification code (isikukood): eleven digits, a century-and-sex digit (1 to 8), YYMMDD, a serial and a
 * check digit from weights 1 2 3 4 5 6 7 8 9 1 modulo 11, or, when that is 10, weights 3 4 5 6 7 8 9 1 2 3 (and 0 if that is 10 too).
 */
public fun validateEestiIsikukood(value: String): IdentifierResult {
    val (d, reason) = fixedDigits(value, 11)
    if (d == null) return IdentifierResult.Invalid(reason!!)
    if (d[0] !in 1..8) return IdentifierResult.Invalid(IdentifierReason.STRUCTURE)
    val century = 1800 + (d[0] - 1) / 2 * 100
    if (!isCalendarDate(century + pair(d, 1), pair(d, 3), pair(d, 5))) return IdentifierResult.Invalid(IdentifierReason.DATE)
    var checkDigit = weightedSum(d, listOf(1, 2, 3, 4, 5, 6, 7, 8, 9, 1)) % 11
    if (checkDigit == 10) {
        checkDigit = weightedSum(d, listOf(3, 4, 5, 6, 7, 8, 9, 1, 2, 3)) % 11
        if (checkDigit == 10) checkDigit = 0
    }
    return check(checkDigit == d[10])
}

private const val FINNISH_CHECK = "0123456789ABCDEFHJKLMNPRSTUVWXY"
private val FINNISH_SHAPE = Regex("^[0-9]{6}[+\\-A-FU-Y][0-9]{3}[0-9A-Z]$")

/**
 * The Finnish personal identity code (henkilotunnus): DDMMYY, a century sign (+ for the 1800s; - and U to Y for the 1900s; A to F
 * for the 2000s), a three-digit individual number (002 to 899) and a check character, the nine digits as a number modulo 31
 * looked up in 0123456789ABCDEFHJKLMNPRSTUVWXY. Only spaces are separators here (the sign is a dash), and nothing is re-cased.
 */
public fun validateSuomiHenkilotunnus(value: String): IdentifierResult {
    val s = value.replace(" ", "")
    if (!FINNISH_SHAPE.matches(s)) {
        return IdentifierResult.Invalid(if (s.length != 11) IdentifierReason.LENGTH else IdentifierReason.CHARACTERS)
    }
    val sign = s[6]
    val century = if (sign == '+') 1800 else if (sign in 'A'..'F') 2000 else 1900
    if (!isCalendarDate(century + s.substring(4, 6).toInt(), s.substring(2, 4).toInt(), s.substring(0, 2).toInt())) {
        return IdentifierResult.Invalid(IdentifierReason.DATE)
    }
    val serial = s.substring(7, 10).toInt()
    if (serial !in 2..899) return IdentifierResult.Invalid(IdentifierReason.STRUCTURE)
    val n = (s.substring(0, 6) + s.substring(7, 10)).toLong()
    return check(FINNISH_CHECK[(n % 31).toInt()] == s[10])
}

/**
 * The Czech and Slovak birth number (rodne cislo), YYMMDD/SSSC: nine digits for someone born before 1954 (no check), or ten with
 * the whole number divisible by 11 (a check of 0 stands for a remainder of 10 in the first nine, used up to 1985). The month
 * carries the sex (+50 for women) and, from 2004, +20 when the serials of a day ran out.
 */
public fun validateRodneCislo(value: String): IdentifierResult {
    val d = asciiDigits(stripSeparators(value)) ?: return IdentifierResult.Invalid(IdentifierReason.CHARACTERS)
    if (d.size != 9 && d.size != 10) return IdentifierResult.Invalid(IdentifierReason.LENGTH)
    val yy = pair(d, 0)
    var month = pair(d, 2)
    if (d.size == 9 && yy >= 54) return IdentifierResult.Invalid(IdentifierReason.STRUCTURE)
    if (month > 50) month -= 50
    if (month > 20) month -= 20
    val year = if (d.size == 9) 1900 + yy else if (yy < 54) 2000 + yy else 1900 + yy
    if (!isCalendarDate(year, month, pair(d, 4))) return IdentifierResult.Invalid(IdentifierReason.DATE)
    if (d.size == 9) return IdentifierResult.Valid
    val first9 = d.take(9).fold(0L) { acc, digit -> acc * 10 + digit }
    val whole = first9 * 10 + d[9]
    return check(whole % 11 == 0L || (first9 % 11 == 10L && d[9] == 0))
}

/** The Hungarian social security (TAJ) number: nine digits, the ninth the sum of the first eight times 3 and 7 alternately, modulo 10. */
public fun validateMagyarorszagTajSzam(value: String): IdentifierResult {
    val (d, reason) = fixedDigits(value, 9)
    if (d == null) return IdentifierResult.Invalid(reason!!)
    return check(weightedSum(d, listOf(3, 7, 3, 7, 3, 7, 3, 7)) % 10 == d[8])
}

/**
 * The Russian insurance number of individual ledger account (SNILS): eleven digits, the last two a check of the first nine times
 * 9 down to 1: the sum itself under 100, 0 for 100 or 101, otherwise the sum modulo 101 (with 100 again giving 0).
 */
public fun validateRossiyaSnils(value: String): IdentifierResult {
    val (d, reason) = fixedDigits(value, 11)
    if (d == null) return IdentifierResult.Invalid(reason!!)
    val sum = weightedSum(d, listOf(9, 8, 7, 6, 5, 4, 3, 2, 1))
    val checkNumber = if (sum < 100) sum else if (sum % 101 == 100) 0 else sum % 101
    return check(checkNumber == pair(d, 9))
}

/**
 * The Belgian National Register Number: eleven digits, YYMMDD, a three-digit serial, and a two-digit check equal to 97 minus the
 * first nine digits modulo 97, computed with a leading 2 for someone born in 2000 or later. The century is not written, so both
 * are tried. A month or day of 00 is allowed for an unknown birth date; a month with 20 or 40 added is a bis number.
 */
public fun validateBelgiqueRegistreNational(value: String): IdentifierResult {
    val (d, reason) = fixedDigits(value, 11)
    if (d == null) return IdentifierResult.Invalid(reason!!)
    val month = pair(d, 2)
    if (month > 12 && month !in 20..32 && month !in 40..52) return IdentifierResult.Invalid(IdentifierReason.DATE)
    if (pair(d, 4) > 31) return IdentifierResult.Invalid(IdentifierReason.DATE)
    if (d[6] == 0 && d[7] == 0 && d[8] == 0) return IdentifierResult.Invalid(IdentifierReason.STRUCTURE)
    val checkNumber = pair(d, 9).toLong()
    val base = d.take(9).fold(0L) { acc, digit -> acc * 10 + digit }
    fun expected(n: Long): Long = 97 - n % 97
    return check(checkNumber == expected(base) || checkNumber == expected(2_000_000_000L + base))
}

/** The Swiss AHV (social security) number: thirteen digits starting 756, the last an EAN-13 check. */
public fun validateSchweizAhvNummer(value: String): IdentifierResult {
    val (d, reason) = fixedDigits(value, 13)
    if (d == null) return IdentifierResult.Invalid(reason!!)
    if (d[0] != 7 || d[1] != 5 || d[2] != 6) return IdentifierResult.Invalid(IdentifierReason.STRUCTURE)
    val sum = (0 until 12).sumOf { d[it] * if (it % 2 == 0) 1 else 3 }
    return check((10 - sum % 10) % 10 == d[12])
}

private val NIR_SHAPE = Regex("^[0-9]{5}(?:[0-9]{2}|2A|2B)[0-9]{8}$")

/**
 * The French NIR (social security number): 15 characters, a 13-character body (sex, birth year and month, department, commune,
 * order; Corsica's department is 2A or 2B) and a two-digit key equal to 97 minus the body modulo 97, with 2A read as 19 and 2B as
 * 18. Letters are upper-cased first, as the TypeScript does.
 */
public fun validateFranceNir(value: String): IdentifierResult {
    val s = stripSeparators(value).uppercase()
    if (s.isEmpty() || s.any { it !in '0'..'9' && it != 'A' && it != 'B' }) return IdentifierResult.Invalid(IdentifierReason.CHARACTERS)
    if (s.length != 15) return IdentifierResult.Invalid(IdentifierReason.LENGTH)
    if (!NIR_SHAPE.matches(s)) return IdentifierResult.Invalid(IdentifierReason.STRUCTURE)
    val body = s.substring(0, 13).replaceFirst("2A", "19").replaceFirst("2B", "18")
    val r = body.fold(0) { acc, c -> (acc * 10 + (c - '0')) % 97 }
    return check(97 - r == s.substring(13).toInt())
}

/** The Turkish citizen number (TC Kimlik): eleven digits, the first not 0, and two check digits. */
public fun validateTurkiyeTcKimlikNumarasi(value: String): IdentifierResult {
    val (d, reason) = fixedDigits(value, 11)
    if (d == null) return IdentifierResult.Invalid(reason!!)
    if (d[0] == 0) return IdentifierResult.Invalid(IdentifierReason.STRUCTURE)
    val odd = d[0] + d[2] + d[4] + d[6] + d[8]
    val even = d[1] + d[3] + d[5] + d[7]
    val tenth = ((odd * 7 - even) % 10 + 10) % 10
    if (tenth != d[9]) return IdentifierResult.Invalid(IdentifierReason.CHECKSUM)
    return check(d.take(10).sum() % 10 == d[10])
}

/**
 * The Bulgarian Uniform Civil Number (EGN): ten digits, YYMMDD with the century in the month (+20 for the 1800s, +40 for the
 * 2000s), a three-digit serial and a check digit, the weighted sum 2 4 8 5 10 9 7 3 6 modulo 11 (a remainder of 10 gives 0).
 */
public fun validateBulgariaEdinenGrazhdanskiNomer(value: String): IdentifierResult {
    val (d, reason) = fixedDigits(value, 10)
    if (d == null) return IdentifierResult.Invalid(reason!!)
    val monthField = pair(d, 2)
    val century = if (monthField > 40) 2000 else if (monthField > 20) 1800 else 1900
    val month = monthField - if (century == 2000) 40 else if (century == 1800) 20 else 0
    val day = pair(d, 4)
    if (month !in 1..12 || day < 1 || !isCalendarDate(century + pair(d, 0), month, day)) {
        return IdentifierResult.Invalid(IdentifierReason.DATE)
    }
    return check(weightedSum(d, listOf(2, 4, 8, 5, 10, 9, 7, 3, 6)) % 11 % 10 == d[9])
}

/** The Portuguese tax number (NIF): nine digits, the ninth 11 minus the first eight (weights 9 to 2) modulo 11, 0 when that is 10 or 11. */
public fun validatePortugalNumeroDeIdentificacaoFiscal(value: String): IdentifierResult {
    val (d, reason) = fixedDigits(value, 9)
    if (d == null) return IdentifierResult.Invalid(reason!!)
    val checkDigit = 11 - weightedSum(d, listOf(9, 8, 7, 6, 5, 4, 3, 2)) % 11
    return check((if (checkDigit >= 10) 0 else checkDigit) == d[8])
}

private val RUT_SHAPE = Regex("^[0-9]*[0-9K]$")

/**
 * The Chilean RUT (rol unico nacional): one to eight digits and a check digit or K, weights 2 to 7 from the right, 11 minus the
 * sum modulo 11 (11 is 0, 10 is K). A lower-case k is not re-cased.
 */
public fun validateChileRolUnicoNacional(value: String): IdentifierResult {
    val s = stripSeparators(value)
    if (!RUT_SHAPE.matches(s)) return IdentifierResult.Invalid(IdentifierReason.CHARACTERS)
    if (s.length !in 2..9) return IdentifierResult.Invalid(IdentifierReason.LENGTH)
    val body = s.dropLast(1).map { it - '0' }.reversed()
    val sum = body.withIndex().sumOf { (i, n) -> n * (2 + i % 6) }
    val checkNumber = 11 - sum % 11
    val expected = when (checkNumber) { 11 -> '0'; 10 -> 'K'; else -> '0' + checkNumber }
    return check(expected == s.last())
}

/**
 * The Uruguayan cedula de identidad: six or seven digits and a check digit, the digits (left-padded to seven) times
 * 2 9 8 7 6 3 4, 10 minus the sum modulo 10.
 */
public fun validateUruguayCedulaDeIdentidad(value: String): IdentifierResult {
    val d = asciiDigits(stripSeparators(value)) ?: return IdentifierResult.Invalid(IdentifierReason.CHARACTERS)
    if (d.size != 7 && d.size != 8) return IdentifierResult.Invalid(IdentifierReason.LENGTH)
    val body = List(8 - d.size) { 0 } + d.dropLast(1)
    val checkDigit = (10 - weightedSum(body, listOf(2, 9, 8, 7, 6, 3, 4)) % 10) % 10
    return check(checkDigit == d.last())
}

/**
 * The Ecuadorian cedula de identidad: ten digits, a province 01 to 24 or 30, a third digit under 6, and a check from weights
 * 2 1 2 1 2 1 2 1 2 (a product over 9 loses 9).
 */
public fun validateEcuadorCedulaDeIdentidad(value: String): IdentifierResult {
    val (d, reason) = fixedDigits(value, 10)
    if (d == null) return IdentifierResult.Invalid(reason!!)
    val province = pair(d, 0)
    if (!(province in 1..24 || province == 30) || d[2] > 5) return IdentifierResult.Invalid(IdentifierReason.STRUCTURE)
    val sum = (0 until 9).sumOf { i ->
        val product = d[i] * if (i % 2 == 0) 2 else 1
        if (product > 9) product - 9 else product
    }
    return check((10 - sum % 10) % 10 == d[9])
}

/**
 * The Argentine CUIL or CUIT: eleven digits, a type prefix (20, 23, 24, 27, 30, 33, 34), weights 5 4 3 2 7 6 5 4 3 2, 11 minus the
 * sum modulo 11 (11 is 0; a 10 is never issued).
 */
public fun validateArgentinaCodigoUnicoDeIdentificacionLaboral(value: String): IdentifierResult {
    val (d, reason) = fixedDigits(value, 11)
    if (d == null) return IdentifierResult.Invalid(reason!!)
    if (pair(d, 0) !in listOf(20, 23, 24, 27, 30, 33, 34)) return IdentifierResult.Invalid(IdentifierReason.STRUCTURE)
    val checkNumber = 11 - weightedSum(d, listOf(5, 4, 3, 2, 7, 6, 5, 4, 3, 2)) % 11
    val expected = if (checkNumber == 11) 0 else checkNumber
    return check(expected != 10 && expected == d[10])
}
