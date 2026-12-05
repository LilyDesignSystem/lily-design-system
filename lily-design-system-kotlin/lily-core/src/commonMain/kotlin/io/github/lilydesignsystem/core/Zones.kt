// The Kotlin port of the locale-independent half of shared/zones.ts, proved equal by shared/vectors/zones.json (tasks.md
// P43-T3). Zones are IANA ids; their names come from the platform, in the caller's locale.
package io.github.lilydesignsystem.core

/** Minutes east of UTC for `zone` at the instant; null when the platform does not know the zone. */
public fun offsetMinutes(zone: String, epochMilliseconds: Long): Int? =
    zoneOffsetSeconds(zone, epochMilliseconds)?.let { (it + 30).floorDiv(60) }

/**
 * Is daylight saving time in force in `zone` at the instant? True when its offset is above the lowest it has in that year
 * (compared at 1 January and 1 July, as the TypeScript does, not by the platform's own flag), so a zone with no daylight
 * time is never true.
 */
public fun isDaylightTime(zone: String, epochMilliseconds: Long): Boolean {
    val now = offsetMinutes(zone, epochMilliseconds) ?: return false
    val (january, july) = januaryAndJulyNoons(epochMilliseconds)
    val first = offsetMinutes(zone, january) ?: return false
    val second = offsetMinutes(zone, july) ?: return false
    return now > minOf(first, second)
}

/** `330` gives `UTC+05:30`, `-210` gives `UTC-03:30`, `0` gives `UTC+00:00`. */
public fun formatOffset(minutes: Int): String {
    val sign = if (minutes < 0) "-" else "+"
    val total = kotlin.math.abs(minutes.toLong())
    return "UTC$sign${(total / 60).toString().padStart(2, '0')}:${(total % 60).toString().padStart(2, '0')}"
}
