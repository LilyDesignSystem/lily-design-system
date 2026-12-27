// The Kotlin port of shared/text-length.ts, proved equal by shared/vectors/text-length.json (tasks.md P85-T31): one count
// for a field's validator and the count shown beside it, so trimming and Unicode counting rules are written once. By
// default it counts grapheme clusters, what a person sees as one character: an emoji with a skin tone, a flag, or a Welsh w
// with a combining circumflex is one. Which characters join into one follows the platform's Unicode version.
package io.github.lilydesignsystem.core

/** What one character is: a grapheme cluster, a Unicode code point, as many databases count, or a UTF-16 code unit. */
public enum class TextLengthUnit { GRAPHEME, CODEPOINT, UTF16 }

/** A measured length against its limit. Show [count] and [max], and validate with [over]. */
public data class TextLength(val count: Int, val max: Int? = null) {
    /** [max] minus [count], negative when over; null without a limit. */
    public val remaining: Int? get() = max?.minus(count)
    public val over: Boolean get() = max != null && count > max
}

/** The length of [value] in [unit]s; with [trim], without its leading and trailing white space, as most saves store it. */
public fun textLength(value: String, unit: TextLengthUnit = TextLengthUnit.GRAPHEME, trim: Boolean = false): Int {
    val text = if (trim) value.trim { it.isTrimmed() } else value
    return when (unit) {
        TextLengthUnit.GRAPHEME -> splitGraphemes(text).size
        // A surrogate pair is one code point; a lone surrogate counts as one, as in JavaScript.
        TextLengthUnit.CODEPOINT ->
            text.length - (1 until text.length).count { text[it].isLowSurrogate() && text[it - 1].isHighSurrogate() }
        TextLengthUnit.UTF16 -> text.length
    }
}

/** [value] measured against an optional limit. A limit below 0 is an error, not a default. */
public fun measureText(
    value: String,
    max: Int? = null,
    unit: TextLengthUnit = TextLengthUnit.GRAPHEME,
    trim: Boolean = false,
): TextLength {
    if (max != null && max < 0) throw TextLengthException("max", "max must be a whole number of 0 or more, not $max")
    return TextLength(textLength(value, unit, trim), max)
}

// The white space JavaScript's trim() removes, so a saved value measures the same on every platform. Kotlin's own trim()
// keeps U+FEFF and removes U+001C to U+001F.
private fun Char.isTrimmed(): Boolean = when (code) {
    in 0x09..0x0D, 0x20, 0xA0, 0x1680, in 0x2000..0x200A, 0x2028, 0x2029, 0x202F, 0x205F, 0x3000, 0xFEFF -> true
    else -> false
}
