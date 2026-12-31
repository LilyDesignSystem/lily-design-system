// DateTimePicker — dates, typed text and cultures: pure functions with no component state.
//
// Civil-date arithmetic (§3, §4.4) is backed by DateOnly / TimeOnly — .NET's
// zone-less civil-date and civil-time types, introduced for exactly the
// local-midnight-Date problem the Svelte canonical works around by going
// through UTC epoch days. DateOnly has no time zone attached at all, so it
// cannot reproduce that bug by construction. The epoch-day helpers
// (ToEpochDay / FromEpochDay) are still exported as pure functions, for
// parity with the other language ports' surface area, but internally they
// are thin wrappers over DateOnly.DayNumber.

using System;
using System.Collections.Generic;
using System.Globalization;
using System.Linq;
using System.Text;
using System.Text.RegularExpressions;
using Microsoft.AspNetCore.Components.Web;

namespace LilyDesignSystem.Blazor.Helpers;

/// <summary>What the control collects. See <c>spec/index.md §4.1</c>.</summary>
public enum DateTimeMode
{
    /// <summary>A civil date only. Value shape: <c>YYYY-MM-DD</c>.</summary>
    Date,

    /// <summary>A wall-clock time only. Value shape: <c>HH:MM</c>.</summary>
    Time,

    /// <summary>Both. Value shape: <c>YYYY-MM-DDTHH:MM</c>.</summary>
    DateTime,
}

/// <summary>
/// A civil date: no time zone, no instant. Backed by <see cref="DateOnly"/>.
/// </summary>
public readonly record struct CivilDate(int Year, int Month, int Day)
{
    /// <summary>Convert to the .NET civil-date type.</summary>
    public DateOnly ToDateOnly() => new(Year, Month, Day);

    /// <summary>Convert from the .NET civil-date type.</summary>
    public static CivilDate FromDateOnly(DateOnly date) => new(date.Year, date.Month, date.Day);
}

/// <summary>A wall-clock time, 24-hour, no seconds.</summary>
public readonly record struct CivilTime(int Hour, int Minute);

public partial class DateTimePicker
{
    // -------------------------------------------------------------------
    // Civil-date arithmetic — pure and total: no throwing, null for "not a
    // date". Exported so consumers wiring min/max/shortcuts/isDateDisabled
    // do their own date maths without reaching for a zoned DateTime.
    // -------------------------------------------------------------------

    // Stored ISO values use ASCII digits. Typed input passes through NormalizeDigits first.
    private static readonly Regex IsoDateRegex = new(@"^([0-9]{4})-([0-9]{2})-([0-9]{2})$", RegexOptions.Compiled);
    private static readonly Regex IsoTimeRegex = new(@"^([0-9]{2}):([0-9]{2})$", RegexOptions.Compiled);
    private static readonly Regex TimeWithMeridiemRegex = new(@"^(\d{1,2})[:.]?(\d{2})\s*([ap])\.?m\.?$", RegexOptions.Compiled);
    private static readonly Regex TimePlainRegex = new(@"^(\d{1,2})[:.]?(\d{2})$", RegexOptions.Compiled);
    private static readonly int UnixEpochDayNumber = new DateOnly(1970, 1, 1).DayNumber;

    /// <summary>Zero-pad to <paramref name="width"/>.</summary>
    private static string Pad(int n, int width = 2)
        => Math.Abs(n).ToString(CultureInfo.InvariantCulture).PadLeft(width, '0');

    /// <summary>Days in a month. <paramref name="month"/> is 1-12.</summary>
    public static int DaysInMonth(int year, int month) => DateTime.DaysInMonth(year, month);

    /// <summary><c>{2026, 3, 1}</c> → <c>"2026-03-01"</c>.</summary>
    public static string FormatIsoDate(CivilDate date) => $"{date.Year:D4}-{Pad(date.Month)}-{Pad(date.Day)}";

    /// <summary>
    /// <c>"2026-03-01"</c> → <c>{2026, 3, 1}</c>, or null. Rejects impossible
    /// components rather than rolling them over, so <c>"2026-02-31"</c> is
    /// null and not the 3rd of March.
    /// </summary>
    public static CivilDate? ParseIsoDate(string text)
    {
        if (string.IsNullOrWhiteSpace(text)) return null;
        var match = IsoDateRegex.Match(text.Trim());
        if (!match.Success) return null;
        var year = int.Parse(match.Groups[1].Value, CultureInfo.InvariantCulture);
        var month = int.Parse(match.Groups[2].Value, CultureInfo.InvariantCulture);
        var day = int.Parse(match.Groups[3].Value, CultureInfo.InvariantCulture);
        if (year < 1 || month is < 1 or > 12) return null;
        if (day < 1 || day > DaysInMonth(year, month)) return null;
        return new CivilDate(year, month, day);
    }

    /// <summary>Days since the Unix epoch. Backed by <see cref="DateOnly.DayNumber"/>.</summary>
    public static long ToEpochDay(CivilDate date) => date.ToDateOnly().DayNumber - UnixEpochDayNumber;

    /// <summary>Inverse of <see cref="ToEpochDay"/>.</summary>
    public static CivilDate FromEpochDay(long epochDay)
        => CivilDate.FromDateOnly(DateOnly.FromDayNumber((int)(epochDay + UnixEpochDayNumber)));

    /// <summary>Shift an ISO date by whole days.</summary>
    public static string AddDays(string isoDate, int days)
    {
        var date = ParseIsoDate(isoDate);
        if (date is null) return isoDate;
        return FormatIsoDate(CivilDate.FromDateOnly(date.Value.ToDateOnly().AddDays(days)));
    }

    /// <summary>
    /// Shift an ISO date by whole months, clamping the day: 31 January + 1
    /// month is 28 February (29 in a leap year), not 3 March. This is
    /// <see cref="DateOnly.AddMonths"/>'s own documented clamping behaviour.
    /// </summary>
    public static string AddMonths(string isoDate, int months)
    {
        var date = ParseIsoDate(isoDate);
        if (date is null) return isoDate;
        return FormatIsoDate(CivilDate.FromDateOnly(date.Value.ToDateOnly().AddMonths(months)));
    }

    /// <summary>Day of week: 0 = Sunday … 6 = Saturday.</summary>
    public static int WeekdayOf(string isoDate)
    {
        var date = ParseIsoDate(isoDate);
        if (date is null) return 0;
        return (int)date.Value.ToDateOnly().DayOfWeek;
    }

    /// <summary>ISO-8601 week number, via <see cref="ISOWeek"/>.</summary>
    public static int IsoWeek(string isoDate)
    {
        var date = ParseIsoDate(isoDate);
        if (date is null) return 0;
        return System.Globalization.ISOWeek.GetWeekOfYear(date.Value.ToDateOnly().ToDateTime(TimeOnly.MinValue));
    }

    /// <summary><c>"09:30"</c> → <c>{9, 30}</c>, or null.</summary>
    public static CivilTime? ParseIsoTime(string text)
    {
        var match = IsoTimeRegex.Match(text.Trim());
        if (!match.Success) return null;
        var hour = int.Parse(match.Groups[1].Value, CultureInfo.InvariantCulture);
        var minute = int.Parse(match.Groups[2].Value, CultureInfo.InvariantCulture);
        if (hour > 23 || minute > 59) return null;
        return new CivilTime(hour, minute);
    }

    /// <summary><c>{9, 30}</c> → <c>"09:30"</c>.</summary>
    public static string FormatIsoTime(CivilTime time) => $"{Pad(time.Hour)}:{Pad(time.Minute)}";

    /// <summary>Pull the date and time halves out of a mode-appropriate ISO value.</summary>
    public static (string Date, string Time) SplitValue(string value, DateTimeMode mode)
    {
        if (string.IsNullOrEmpty(value)) return ("", "");
        if (mode == DateTimeMode.Time)
        {
            return ("", ParseIsoTime(value) is not null ? value : "");
        }
        var parts = value.Split('T', 2);
        var datePart = parts.Length > 0 ? parts[0] : "";
        var timePart = parts.Length > 1 ? parts[1] : "";
        var date = ParseIsoDate(datePart) is not null ? datePart : "";
        var time = mode == DateTimeMode.DateTime && ParseIsoTime(timePart) is not null ? timePart : "";
        return (date, time);
    }

    /// <summary>Recombine the halves. Returns "" when the value is incomplete.</summary>
    public static string JoinValue(string date, string time, DateTimeMode mode)
    {
        if (mode == DateTimeMode.Date) return date;
        if (mode == DateTimeMode.Time) return time;
        return !string.IsNullOrEmpty(date) && !string.IsNullOrEmpty(time) ? $"{date}T{time}" : "";
    }

    /// <summary>Is <paramref name="isoDate"/> inside the inclusive [min, max] window? Empty bounds pass.</summary>
    public static bool WithinRange(string isoDate, string? min, string? max)
    {
        if (!string.IsNullOrEmpty(min) && string.CompareOrdinal(isoDate, min) < 0) return false;
        if (!string.IsNullOrEmpty(max) && string.CompareOrdinal(isoDate, max) > 0) return false;
        return true;
    }

    /// <summary>
    /// First day of the week for a locale: 0 = Sunday … 6 = Saturday.
    /// Sourced from <see cref="DateTimeFormatInfo.FirstDayOfWeek"/>, whose
    /// enum values already agree with this encoding. An unresolvable tag
    /// falls back to Monday — the ISO-8601 rule and the majority convention.
    /// </summary>
    public static int FirstDayOfWeekFor(string? locale)
    {
        if (string.IsNullOrEmpty(locale)) return 1;
        try
        {
            var culture = CultureInfo.GetCultureInfo(locale);
            if (Equals(culture, CultureInfo.InvariantCulture)) return 1;
            return (int)culture.DateTimeFormat.FirstDayOfWeek;
        }
        catch (CultureNotFoundException)
        {
            return 1;
        }
    }

    /// <summary>
    /// The dates of one month's grid, always six rows of seven. See
    /// spec/index.md §3 for why the height is fixed.
    /// </summary>
    public static string[][] MonthMatrix(int year, int month, int firstDayOfWeek)
    {
        var first = FormatIsoDate(new CivilDate(year, month, 1));
        var lead = ((WeekdayOf(first) - firstDayOfWeek) % 7 + 7) % 7;
        var start = AddDays(first, -lead);
        var weeks = new string[6][];
        for (var row = 0; row < 6; row++)
        {
            var week = new string[7];
            for (var col = 0; col < 7; col++)
            {
                week[col] = AddDays(start, row * 7 + col);
            }
            weeks[row] = week;
        }
        return weeks;
    }

    /// <summary>Long and short month names for a locale, index 0 = January.</summary>
    public static (string[] Long, string[] Short) MonthNames(string? locale)
    {
        var dtfi = ResolveCulture(locale).DateTimeFormat;
        var longNames = new string[12];
        var shortNames = new string[12];
        for (var i = 0; i < 12; i++)
        {
            longNames[i] = dtfi.GetMonthName(i + 1);
            shortNames[i] = dtfi.GetAbbreviatedMonthName(i + 1);
        }
        return (longNames, shortNames);
    }

    private static string StripDiacritics(string s)
    {
        var normalized = s.Normalize(NormalizationForm.FormD);
        var sb = new StringBuilder(normalized.Length);
        foreach (var c in normalized)
        {
            if (CharUnicodeInfo.GetUnicodeCategory(c) != UnicodeCategory.NonSpacingMark) sb.Append(c);
        }
        return sb.ToString().Normalize(NormalizationForm.FormC);
    }

    private static string NormalizeToken(string s) => StripDiacritics(s.Trim().TrimEnd('.').ToLowerInvariant());

    /// <summary>Match a token against a locale's month names. Returns 1-12, or 0.</summary>
    private static int MatchMonthName(string token, (string[] Long, string[] Short) names)
    {
        var t = NormalizeToken(token);
        if (t.Length == 0 || t.All(char.IsDigit)) return 0;
        // An exact match first, before diacritics are stripped: in scripts such as Myanmar the non-spacing marks are part
        // of the letters, and stripping them read June (ဇွန်) as January (tasks.md P72-T6).
        static string Exact(string s) => s.Trim().TrimEnd('.').ToLowerInvariant();
        var exact = Exact(token);
        for (var i = 0; i < 12; i++)
        {
            if (Exact(names.Long[i]) == exact || Exact(names.Short[i]) == exact) return i + 1;
        }
        for (var i = 0; i < 12; i++)
        {
            if (NormalizeToken(names.Long[i]) == t) return i + 1;
            if (NormalizeToken(names.Short[i]) == t) return i + 1;
        }
        // Prefix match, so "Sept" finds September. Three characters
        // minimum: "Ma" cannot choose between March and May.
        if (t.Length >= 3)
        {
            for (var i = 0; i < 12; i++)
            {
                var longName = NormalizeToken(names.Long[i]);
                if (longName.Length > 0 && longName.StartsWith(t, StringComparison.Ordinal)) return i + 1;
            }
        }
        return 0;
    }

    /// <summary>
    /// The order a locale writes a numeric date in — <c>["day","month","year"]</c>
    /// for en-GB, <c>["month","day","year"]</c> for en-US. Derived from
    /// <see cref="DateTimeFormatInfo.ShortDatePattern"/>'s letter order.
    /// </summary>
    public static string[] NumericFieldOrder(string? locale)
    {
        var pattern = ResolveCulture(locale).DateTimeFormat.ShortDatePattern;
        var dIndex = pattern.IndexOf('d');
        var mIndex = pattern.IndexOf('M');
        var yIndex = pattern.IndexOf('y');
        if (dIndex < 0 || mIndex < 0 || yIndex < 0) return new[] { "day", "month", "year" };
        return new[] { ("day", dIndex), ("month", mIndex), ("year", yIndex) }
            .OrderBy(x => x.Item2)
            .Select(x => x.Item1)
            .ToArray();
    }

    /// <summary>
    /// Parse typed text into an ISO date. The separated forms come first (ISO, a locale-ordered numeric date, a written
    /// month); then the picker's own display text, so whatever the field shows can be typed back (tasks.md P72-T6).
    /// </summary>
    public static string? ParseDateInput(string text, string? locale)
        => ParseSeparatedDate(text, locale) ?? ParseDisplayDate(text, locale);

    /// <summary>
    /// Read a date written the way the picker displays it (<c>dd MMM yyyy</c> in the locale: <c>07 дек. 2026</c>,
    /// <c>07 de des. 2026</c>, <c>07 thg 12 2026</c>). The month is matched against the culture's own names, the genitive
    /// forms included, longest first and anywhere in the text, so a name holding a space, a dot or a digit still matches;
    /// the rest must be the day and the year, checked as written (tasks.md P72-T6).
    /// </summary>
    public static string? ParseDisplayDate(string text, string? locale)
    {
        static string Clean(string s) => Regex.Replace(NormalizeDigits(s), "[\u200e\u200f\u061c]", "").ToLowerInvariant().Trim();
        var rest = Clean(text);
        if (rest.Length == 0) return null;
        var dtfi = ResolveCulture(locale).DateTimeFormat;
        var months = new List<(string Name, int Month)>();
        for (var m = 1; m <= 12; m++)
        {
            foreach (var name in new[] { dtfi.GetAbbreviatedMonthName(m), dtfi.GetMonthName(m), dtfi.AbbreviatedMonthGenitiveNames[m - 1], dtfi.MonthGenitiveNames[m - 1] })
            {
                var value = Clean(name ?? "");
                if (value.Length > 0 && !value.All(char.IsDigit)) months.Add((value, m));
            }
        }
        var month = 0;
        foreach (var (name, m) in months.OrderByDescending(x => x.Name.Length))
        {
            var at = rest.IndexOf(name, StringComparison.Ordinal);
            if (at < 0) continue;
            month = m;
            rest = rest[..at] + " " + rest[(at + name.Length)..];
            break;
        }
        if (month == 0) return null;
        var tokens = Regex.Split(rest, @"[\s,./-]+").Where(t => t.Length > 0).ToArray();
        if (tokens.Length != 2 || !tokens.All(t => t.All(c => c is >= '0' and <= '9'))) return null;
        // The display writes the day first; a year typed first is the one with more than two digits.
        var (dayText, yearText) = tokens[0].Length > 2 ? (tokens[1], tokens[0]) : (tokens[0], tokens[1]);
        if (dayText.Length > 2 || yearText.Length > 4) return null;
        var year = int.Parse(yearText, CultureInfo.InvariantCulture);
        if (yearText.Length == 2) year += year < 70 ? 2000 : 1900;
        var day = int.Parse(dayText, CultureInfo.InvariantCulture);
        if (year < 1 || day < 1 || day > DaysInMonth(year, month)) return null;
        return FormatIsoDate(new CivilDate(year, month, day));
    }

    /// <summary>
    /// Parse typed text into an ISO date. Accepts, in order: ISO
    /// <c>YYYY-MM-DD</c>; a numeric form whose field order follows the
    /// locale; and a form with a written month matched against the
    /// locale's own long and short month names. Anything else is null.
    /// </summary>
    private static string? ParseSeparatedDate(string text, string? locale)
    {
        var trimmed = NormalizeDigits(text).Trim();
        if (trimmed.Length == 0) return null;

        var iso = ParseIsoDate(trimmed);
        if (iso is { } isoDate) return FormatIsoDate(isoDate);

        var parts = Regex.Split(trimmed, @"[\s./-]+").Where(p => p.Length > 0).ToArray();
        if (parts.Length != 3) return null;

        // Look for a written month first. Whichever field it is, the other
        // two are the day and the year, and their order is then decidable
        // without knowing the locale: the larger number is the year.
        var names = MonthNames(locale);
        var month = 0;
        var monthIndex = -1;
        for (var i = 0; i < parts.Length; i++)
        {
            var found = MatchMonthName(parts[i], names);
            if (found != 0)
            {
                month = found;
                monthIndex = i;
                break;
            }
        }

        int day;
        string yearText;

        // Every number is checked as written before it is converted (tasks.md P72-T5): digits only, a day or month of
        // at most two, a year of at most four. int.TryParse alone took a sign and kept a five-digit year.
        static bool Digits(string s) => s.Length > 0 && s.All(c => c is >= '0' and <= '9');
        if (monthIndex >= 0)
        {
            var rest = parts.Where((_, i) => i != monthIndex).ToArray();
            if (!rest.All(Digits)) return null;
            // The year is the one written with more than two digits, else the larger number.
            var aIsYear = rest[0].Length > 2 || (rest[1].Length <= 2 && int.Parse(rest[0], CultureInfo.InvariantCulture) > int.Parse(rest[1], CultureInfo.InvariantCulture));
            yearText = aIsYear ? rest[0] : rest[1];
            var dayText = aIsYear ? rest[1] : rest[0];
            if (dayText.Length > 2) return null;
            day = int.Parse(dayText, CultureInfo.InvariantCulture);
        }
        else
        {
            if (!parts.All(Digits)) return null;
            var order = NumericFieldOrder(locale);
            yearText = parts[Array.IndexOf(order, "year")];
            var dayText = parts[Array.IndexOf(order, "day")];
            var monthText = parts[Array.IndexOf(order, "month")];
            if (dayText.Length > 2 || monthText.Length > 2) return null;
            day = int.Parse(dayText, CultureInfo.InvariantCulture);
            month = int.Parse(monthText, CultureInfo.InvariantCulture);
        }
        if (yearText.Length > 4) return null;
        var year = int.Parse(yearText, CultureInfo.InvariantCulture);

        // Only a two-digit year pivots at 70 (69 → 2069, 70 → 1970); 0099 is the year 99 as written. C# has no year 0.
        if (yearText.Length == 2) year += year < 70 ? 2000 : 1900;
        if (year < 1) return null;
        if (month is < 1 or > 12) return null;
        if (day < 1 || day > DaysInMonth(year, month)) return null;
        return FormatIsoDate(new CivilDate(year, month, day));
    }

    /// <summary>Accepts <c>9:30</c>, <c>09:30</c>, <c>0930</c>, <c>9.30</c>, and a trailing am/pm.</summary>
    public static string? ParseTimeInput(string text, string? locale = null)
    {
        var t = NormalizeDigits(text).Trim().ToLowerInvariant();
        // The locale's own day-period words ("ص", "م", "pm", "午後") stand in for a/p, which stays accepted in every locale.
        if (DayPeriodWords(locale) is { } words)
        {
            var compact = StripPeriodChars(t);
            if (compact.EndsWith(words.Pm, StringComparison.Ordinal)) t = compact[..^words.Pm.Length] + " pm";
            else if (compact.EndsWith(words.Am, StringComparison.Ordinal)) t = compact[..^words.Am.Length] + " am";
            else if (compact.StartsWith(words.Pm, StringComparison.Ordinal)) t = compact[words.Pm.Length..] + " pm";
            else if (compact.StartsWith(words.Am, StringComparison.Ordinal)) t = compact[words.Am.Length..] + " am";
        }
        int hour, minute;
        string? meridiem = null;

        var withMeridiem = TimeWithMeridiemRegex.Match(t);
        if (withMeridiem.Success)
        {
            hour = int.Parse(withMeridiem.Groups[1].Value, CultureInfo.InvariantCulture);
            minute = int.Parse(withMeridiem.Groups[2].Value, CultureInfo.InvariantCulture);
            meridiem = withMeridiem.Groups[3].Value;
        }
        else
        {
            var plain = TimePlainRegex.Match(t);
            if (!plain.Success) return null;
            hour = int.Parse(plain.Groups[1].Value, CultureInfo.InvariantCulture);
            minute = int.Parse(plain.Groups[2].Value, CultureInfo.InvariantCulture);
        }

        // A 12-hour marker needs a 12-hour hour: "13:00 PM" and "0:30 AM" are malformed, not guessed at (tasks.md P72-T7).
        if (meridiem is not null && (hour < 1 || hour > 12)) return null;
        if (meridiem == "p" && hour < 12) hour += 12;
        if (meridiem == "a" && hour == 12) hour = 0;
        if (hour > 23 || minute > 59) return null;
        return FormatIsoTime(new CivilTime(hour, minute));
    }

    // -------------------------------------------------------------------
    // Date and time typed together.
    // -------------------------------------------------------------------

    private static readonly Regex DateTimeCutRegex = new(@"\s+|(?<=\d)[Tt](?=\d)", RegexOptions.Compiled);

    /// <summary>
    /// Parse typed date-and-time text (tasks.md P72-T7). Each split at a run of spaces, or at a literal <c>T</c> between
    /// digits, is tried from the right, so the time keeps its day period (<c>4:30 PM</c>) and the date keeps its own spaces
    /// (<c>Dec 07, 2026</c>). Both halves must parse; the first split from the right where they do wins.
    /// </summary>
    public static string? ParseDateTimeInput(string text, string? locale)
    {
        var trimmed = NormalizeDigits(text).Trim();
        var cuts = DateTimeCutRegex.Matches(trimmed);
        for (var i = cuts.Count - 1; i >= 0; i--)
        {
            var cut = cuts[i];
            var date = ParseDateInput(trimmed[..cut.Index].TrimEnd(',', ' ', '\t'), locale);
            var time = date is null ? null : ParseTimeInput(trimmed[(cut.Index + cut.Length)..], locale);
            if (date is not null && time is not null) return $"{date}T{time}";
        }
        return null;
    }

    // -------------------------------------------------------------------
    // Cultures: what a locale tag means to the formatting and the parsing.
    // -------------------------------------------------------------------

    private static CultureInfo ResolveCulture(string? locale) => Gregorian(locale);

    /// <summary>
    /// The culture for <paramref name="locale"/> with the Gregorian calendar forced (P17-T1). The day grid is always
    /// Gregorian, so a heading, day label or month name in the culture's own calendar (Buddhist years for th-TH, Hijri
    /// for ar-SA, Persian for fa-IR) would name a different date than the cell the user is on. Mirrors the Svelte
    /// <c>gregorian(locale)</c>; here it is a mutable culture clone, because .NET formats through the culture's calendar.
    /// An unresolvable tag falls back to the invariant culture. A culture that cannot take the Gregorian calendar
    /// keeps its own.
    /// </summary>
    public static CultureInfo Gregorian(string? locale)
    {
        if (string.IsNullOrEmpty(locale)) return CultureInfo.InvariantCulture;
        try
        {
            var culture = new CultureInfo(locale, useUserOverride: false);
            if (culture.DateTimeFormat.Calendar is not GregorianCalendar)
            {
                try
                {
                    culture.DateTimeFormat.Calendar = new GregorianCalendar();
                }
                catch (ArgumentException)
                {
                    // Not one of this culture's optional calendars: leave it as it is.
                }
            }
            return culture;
        }
        catch (CultureNotFoundException)
        {
            return CultureInfo.InvariantCulture;
        }
    }

    /// <summary>
    /// Typed text with native digits (Arabic-Indic, Persian, Devanagari, Bengali, Thai, ...) turned into ASCII digits:
    /// every Unicode decimal digit (category Nd), by its numeric value. Mirrors the Svelte <c>normalizeDigits</c>.
    /// </summary>
    public static string NormalizeDigits(string text)
    {
        var sb = new StringBuilder(text.Length);
        foreach (var rune in text.EnumerateRunes())
        {
            if (Rune.GetUnicodeCategory(rune) == UnicodeCategory.DecimalDigitNumber)
                sb.Append((char)('0' + (int)Rune.GetNumericValue(rune)));
            else
                sb.Append(rune.ToString());
        }
        return sb.ToString();
    }

    /// <summary>The locale's own words for the morning and afternoon, lower-cased, without dots or spaces.</summary>
    private static (string Am, string Pm)? DayPeriodWords(string? locale)
    {
        var dtfi = ResolveCulture(locale).DateTimeFormat;
        var am = StripPeriodChars(dtfi.AMDesignator);
        var pm = StripPeriodChars(dtfi.PMDesignator);
        return am.Length > 0 && pm.Length > 0 && am != pm ? (am, pm) : null;
    }

    private static string StripPeriodChars(string s)
        => Regex.Replace(s.ToLowerInvariant(), @"[.\s\u00a0\u202f]", "");

    /// <summary>Does this locale write times on a 12-hour clock?</summary>
    private static bool LocaleUsesHour12(string? locale)
        => ResolveCulture(locale).DateTimeFormat.ShortTimePattern.Contains('h');

    // -------------------------------------------------------------------
    // Grid rows, limits and keys.
    // -------------------------------------------------------------------

    /// <summary>The row's Thursday decides its number: a row that starts on Sunday starts in the week before.</summary>
    private static int RowWeek(string[] week)
        => IsoWeek(week.FirstOrDefault(day => WeekdayOf(day) == 4) ?? week[0]);

    private static bool IsAfter(string isoDate, string? limit)
        => !string.IsNullOrEmpty(limit) && string.CompareOrdinal(isoDate, limit) > 0;

    /// <summary>The key to act on once reading direction is taken into account: in RTL, ArrowLeft and ArrowRight swap.</summary>
    public static string LogicalKey(string key, bool rtl)
    {
        if (!rtl) return key;
        return key switch
        {
            "ArrowLeft" => "ArrowRight",
            "ArrowRight" => "ArrowLeft",
            _ => key,
        };
    }

    // Matches shared/date-time-keys.ts. Only the field uses Alt+Down.
    private static bool PickerKeyAvailable(KeyboardEventArgs args, bool field = false)
        => !args.IsComposing && !args.CtrlKey && !args.MetaKey
            && (!args.AltKey || (field && args.Key == "ArrowDown"));
}
