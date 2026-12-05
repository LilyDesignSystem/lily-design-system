package io.github.lilydesignsystem.core

/** Canonical decomposition (NFD). Common Kotlin has no normaliser, so each target supplies one. */
internal expect fun canonicalDecomposition(text: String): String

/** True for a Unicode combining mark (general category Mn, Mc or Me). */
internal expect fun isCombiningMark(codePoint: Int): Boolean

/** User-perceived characters (extended grapheme clusters). */
internal expect fun graphemeClusters(text: String): List<String>

/** Canonical composition (NFC). */
internal expect fun canonicalComposition(text: String): String

/** True for a control (Cc), format (Cf) or surrogate (Cs) code point. */
internal expect fun isControlFormatOrSurrogate(codePoint: Int): Boolean

/** The offset from UTC, in seconds, of an IANA zone at an instant; null for an id the platform does not know. */
internal expect fun zoneOffsetSeconds(zone: String, epochMilliseconds: Long): Int?

/** Noon UTC on 1 January and on 1 July of the instant's UTC year. */
internal expect fun januaryAndJulyNoons(epochMilliseconds: Long): Pair<Long, Long>
