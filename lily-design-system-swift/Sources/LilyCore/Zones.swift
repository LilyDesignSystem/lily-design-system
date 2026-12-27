// The Swift port of the locale-independent half of shared/zones.ts, proved equal by shared/vectors/zones.json (tasks.md P43-T3).
// Zones are IANA ids; their names come from the platform, in the caller's locale.

import Foundation

/// Minutes east of UTC for `zone` at `date`; nil when the platform does not know the zone.
public func offsetMinutes(_ zone: String, at date: Date) -> Int? {
    TimeZone(identifier: zone).map { minutesEast($0, at: date) }
}

private func minutesEast(_ timeZone: TimeZone, at date: Date) -> Int {
    Int((Double(timeZone.secondsFromGMT(for: date)) / 60 + 0.5).rounded(.down))
}

/// Is daylight saving time in force in `zone` at `date`? True when its offset is above the lowest it has in that year
/// (compared at 1 January and 1 July, as the TypeScript does, not by the platform's own flag), so a zone with no daylight
/// time is never true.
public func isDaylightTime(_ zone: String, at date: Date) -> Bool {
    guard let timeZone = TimeZone(identifier: zone) else { return false }
    var utc = Calendar(identifier: .gregorian)
    utc.timeZone = TimeZone(secondsFromGMT: 0)!
    let year = utc.component(.year, from: date)
    // A date the calendar cannot make leaves nothing to compare with, so no daylight time.
    let noons = [1, 7].compactMap { utc.date(from: DateComponents(year: year, month: $0, day: 1, hour: 12)) }
    let lowest = noons.map { minutesEast(timeZone, at: $0) }.min()
    return lowest.map { minutesEast(timeZone, at: date) > $0 } == true
}

/// `330` gives `UTC+05:30`, `-210` gives `UTC-03:30`, `0` gives `UTC+00:00`.
public func formatOffset(_ minutes: Int) -> String {
    let sign = minutes < 0 ? "-" : "+"
    let total = minutes.magnitude
    let (hours, rest) = (total / 60, total % 60)
    return "UTC\(sign)\(hours < 10 ? "0" : "")\(hours):\(rest < 10 ? "0" : "")\(rest)"
}
