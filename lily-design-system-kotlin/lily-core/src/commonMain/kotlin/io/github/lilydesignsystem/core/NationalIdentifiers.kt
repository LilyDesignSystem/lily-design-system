// National identifier validation, ported from shared/national-identifiers.ts and proved equal by
// shared/vectors/national-identifiers.json (tasks.md P43-T3, P45-T4, P63). Pure functions: separators (space, dot, dash, slash)
// are ignored and nothing else is trimmed, padded, re-cased or defaulted. A bad value is reported with its reason, never repaired.
// Ported so far: the NHS number, and the Luhn, weighted-sum and Verhoeff families. The rest follow one family at a time.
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
