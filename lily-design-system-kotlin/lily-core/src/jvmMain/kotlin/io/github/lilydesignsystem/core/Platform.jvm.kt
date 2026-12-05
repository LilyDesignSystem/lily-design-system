package io.github.lilydesignsystem.core

import java.text.BreakIterator
import java.text.Normalizer
import java.time.DateTimeException
import java.time.Instant
import java.time.LocalDateTime
import java.time.ZoneId
import java.time.ZoneOffset

internal actual fun canonicalDecomposition(text: String): String = Normalizer.normalize(text, Normalizer.Form.NFD)

internal actual fun canonicalComposition(text: String): String = Normalizer.normalize(text, Normalizer.Form.NFC)

internal actual fun isControlFormatOrSurrogate(codePoint: Int): Boolean =
    when (Character.getType(codePoint).toByte()) {
        Character.CONTROL, Character.FORMAT, Character.SURROGATE -> true
        else -> false
    }

internal actual fun isCombiningMark(codePoint: Int): Boolean =
    when (Character.getType(codePoint).toByte()) {
        Character.NON_SPACING_MARK, Character.COMBINING_SPACING_MARK, Character.ENCLOSING_MARK -> true
        else -> false
    }

// JDK 20 and later (and Android's ICU-backed BreakIterator) segment extended grapheme clusters, emoji sequences included.
internal actual fun graphemeClusters(text: String): List<String> {
    val iterator = BreakIterator.getCharacterInstance()
    iterator.setText(text)
    val out = mutableListOf<String>()
    var start = iterator.first()
    var end = iterator.next()
    while (end != BreakIterator.DONE) {
        out += text.substring(start, end)
        start = end
        end = iterator.next()
    }
    return out
}

internal actual fun zoneOffsetSeconds(zone: String, epochMilliseconds: Long): Int? =
    try {
        ZoneId.of(zone).rules.getOffset(Instant.ofEpochMilli(epochMilliseconds)).totalSeconds
    } catch (_: DateTimeException) {
        null
    }

internal actual fun januaryAndJulyNoons(epochMilliseconds: Long): Pair<Long, Long> {
    val year = Instant.ofEpochMilli(epochMilliseconds).atOffset(ZoneOffset.UTC).year
    fun noonOnFirst(month: Int) = LocalDateTime.of(year, month, 1, 12, 0).toInstant(ZoneOffset.UTC).toEpochMilli()
    return noonOnFirst(1) to noonOnFirst(7)
}
