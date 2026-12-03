// National identifier validation, ported from shared/national-identifiers.ts and proved equal by
// shared/vectors/national-identifiers.json (tasks.md P43-T3, P45-T4, P63). Pure functions: separators (space, dot, dash, slash)
// are ignored and nothing else is trimmed, padded, re-cased or defaulted. A bad value is reported with its reason, never repaired.
// Ported so far: the NHS number. The rest follow the shared module one family at a time.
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
