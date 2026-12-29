// DateTimePicker — code-behind. See spec/index.md for the contract.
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
using System.Threading;
using System.Threading.Tasks;
using LilyBlazorHeadless.Components;
using Microsoft.AspNetCore.Components;
using Microsoft.AspNetCore.Components.Web;
using Microsoft.JSInterop;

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

/// <summary>One quick-pick button in the dialog. See <c>spec/index.md §4.1</c>.</summary>
public sealed class DateTimeShortcut
{
    /// <summary>Stable identifier, passed back to <c>OnShortcut</c>.</summary>
    public required string Id { get; init; }

    /// <summary>Visible button text. Consumer-supplied, so it localises.</summary>
    public required string Label { get; init; }

    /// <summary>Days from today. Mutually exclusive with <see cref="Months"/> and <see cref="Date"/>.</summary>
    public int? Days { get; init; }

    /// <summary>Calendar months from today.</summary>
    public int? Months { get; init; }

    /// <summary>An absolute ISO date, for shortcuts that are not relative.</summary>
    public string? Date { get; init; }
}

/// <summary>
/// Every user-facing string the dialog needs. See <c>spec/index.md §4.2</c>.
/// </summary>
/// <remarks>
/// Grouped into one object rather than spread across ten flat parameters —
/// the same reasoning as the canonical Svelte <c>DateTimePickerLabels</c>
/// type. The four navigation labels and the two footer labels are required
/// because they name buttons that always render; the rest gate optional UI.
/// </remarks>
public sealed record DateTimePickerLabels
{
    /// <summary>Accessible name for the previous-year button.</summary>
    public required string PreviousYear { get; init; }

    /// <summary>Accessible name for the previous-month button.</summary>
    public required string PreviousMonth { get; init; }

    /// <summary>Accessible name for the previous-week button.</summary>
    public required string PreviousWeek { get; init; }

    /// <summary>Accessible name for the previous-day button.</summary>
    public required string PreviousDay { get; init; }

    /// <summary>Accessible name for the next-day button.</summary>
    public required string NextDay { get; init; }

    /// <summary>Accessible name for the next-week button.</summary>
    public required string NextWeek { get; init; }

    /// <summary>Accessible name for the next-month button.</summary>
    public required string NextMonth { get; init; }

    /// <summary>Accessible name for the next-year button.</summary>
    public required string NextYear { get; init; }

    /// <summary>Visible text of the commit button.</summary>
    public required string Confirm { get; init; }

    /// <summary>Visible text of the dismiss button.</summary>
    public required string Cancel { get; init; }

    /// <summary>Label for the hour select. Required when <c>Mode</c> includes a time.</summary>
    public string? Hour { get; init; }

    /// <summary>Label for the minute select. Required when <c>Mode</c> includes a time.</summary>
    public string? Minute { get; init; }

    /// <summary>Label for the AM/PM select, when <c>Hour12</c> resolves true.</summary>
    public string? Meridiem { get; init; }

    /// <summary>Column heading for week numbers. Required when <c>ShowWeekNumbers</c>.</summary>
    public string? Week { get; init; }

    /// <summary>Accessible name of one week cell, such as "Week 12". Without it a screen reader says the bare number.</summary>
    public Func<int, string>? WeekNumber { get; init; }

    /// <summary>
    /// What to say when a move reaches <c>Min</c> or <c>Max</c>: given "min" or "max" and that ISO date, the text shown in
    /// the dialog and announced. The line renders only when set.
    /// </summary>
    public Func<string, string, string>? RangeLimit { get; init; }

    /// <summary>Label for the month select above the grid. The select renders only when set.</summary>
    public string? Month { get; init; }

    /// <summary>Label for the year select above the grid. The select renders only when set.</summary>
    public string? Year { get; init; }

    /// <summary>Visible text of the clear button. The button renders only when set.</summary>
    public string? Clear { get; init; }

    /// <summary>
    /// Label for the time-zone select. The select renders only when set,
    /// for the same reason <see cref="Clear"/> gates its button: a zone
    /// list is an opt-in part of the form, and we will not name it in
    /// English.
    /// </summary>
    public string? TimeZone { get; init; }

    /// <summary>
    /// Message announced when typed text will not parse or is out of range.
    /// When set, a <c>role="status"</c> live region renders after the field
    /// and is wired to it via <c>aria-errormessage</c> — without it,
    /// <c>aria-invalid</c> flips silently and a screen-reader user who has
    /// already left the field never hears that their date was refused.
    /// </summary>
    public string? Invalid { get; init; }

    /// <summary>
    /// Keyboard help for the dialog, e.g. "Use the arrow keys to choose a
    /// date". When set, it renders inside the dialog and becomes the
    /// dialog's <c>aria-describedby</c>, so a screen reader speaks it once
    /// on open — the APG date-picker dialog ships exactly this affordance.
    /// </summary>
    public string? Instructions { get; init; }
}

/// <summary>
/// Context passed to a custom <c>ChildContent</c> render fragment (the
/// button glyph). See <c>spec/index.md §4.1</c>.
/// </summary>
public sealed class DateTimePickerContext
{
    /// <summary>The committed value, in ISO form.</summary>
    public required string Value { get; init; }

    /// <summary>Is the dialog open?</summary>
    public required bool Open { get; init; }

    /// <summary>The value as the user sees it in the field.</summary>
    public required string Display { get; init; }
}

public partial class DateTimePicker : ComponentBase, IAsyncDisposable
{
    /// <summary>
    /// Default button glyph: U+1F4C5 CALENDAR, followed by U+FE0E VARIATION
    /// SELECTOR-15 to request text (monochrome) presentation.
    /// </summary>
    /// <remarks>
    /// Same construction as LocalePicker's globe: written as an escape,
    /// never a bare character, because a variation selector has no visual
    /// form at all and a bare one is invisible in an editor and trivially
    /// lost to a careless edit.
    /// </remarks>
    public const string Calendar = "📅︎";

    /// <summary>Monotonic instance counter; SSR-safe (no randomness, no clock).</summary>
    private static int _uid;

    /// <summary>
    /// Seam for a deterministic "today" in tests. Production code never
    /// touches this; the test project (via <c>InternalsVisibleTo</c>) swaps
    /// it out for a fixed instant, the same role <c>vi.useFakeTimers()</c>
    /// plays in the canonical Svelte suite.
    /// </summary>
    internal static Func<DateTime> NowProvider = () => DateTime.Now;

    // -------------------------------------------------------------------
    // Parameters — see spec/index.md §4.1.
    // -------------------------------------------------------------------

    /// <summary>Accessible name for the trigger button and the dialog. Required.</summary>
    [Parameter, EditorRequired] public string Label { get; set; } = "";

    /// <summary>Every other user-facing string. Required.</summary>
    [Parameter, EditorRequired] public DateTimePickerLabels Labels { get; set; } = default!;

    /// <summary>What to collect: a date, a time, or both.</summary>
    [Parameter] public DateTimeMode Mode { get; set; } = DateTimeMode.Date;

    /// <summary>ISO value: <c>YYYY-MM-DD</c>, <c>HH:MM</c>, or <c>YYYY-MM-DDTHH:MM</c>.</summary>
    [Parameter] public string Value { get; set; } = "";

    /// <summary>Fires whenever <see cref="Value"/> changes, for <c>@bind-Value</c>.</summary>
    [Parameter] public EventCallback<string> ValueChanged { get; set; }

    /// <summary>BCP 47 tag driving month names, weekday names and first weekday.</summary>
    [Parameter] public string? Locale { get; set; }

    /// <summary>CLDR calendar for the day grid, such as <c>persian</c>. Named CalendarId because Calendar is the glyph constant. Default <c>gregory</c>. The value stays ISO.</summary>
    [Parameter] public string CalendarId { get; set; } = "gregory";

    /// <summary>Earliest selectable date, ISO. Inclusive.</summary>
    [Parameter] public string? Min { get; set; }

    /// <summary>Latest selectable date, ISO. Inclusive.</summary>
    [Parameter] public string? Max { get; set; }

    /// <summary>Veto individual dates — true means "cannot be picked".</summary>
    [Parameter] public Func<string, bool>? IsDateDisabled { get; set; }

    /// <summary>
    /// Today's ISO date, when the service's own can differ from the device's: the marked day, the month an empty picker
    /// opens on and the base of the shortcuts. Defaults to the device's date.
    /// </summary>
    [Parameter] public string? Today { get; set; }

    /// <summary>0 or 7 = Sunday, 1 = Monday … 6 = Saturday. Defaults to the locale's convention.</summary>
    [Parameter] public int? FirstDayOfWeek { get; set; }

    /// <summary>Granularity of the minute select.</summary>
    [Parameter] public int MinuteStep { get; set; } = 1;

    /// <summary>12-hour clock. Defaults to the locale's convention.</summary>
    [Parameter] public bool? Hour12 { get; set; }

    /// <summary>Render an ISO-8601 week-number column.</summary>
    [Parameter] public bool ShowWeekNumbers { get; set; }

    /// <summary>Quick-pick buttons.</summary>
    [Parameter] public IReadOnlyList<DateTimeShortcut> Shortcuts { get; set; } = Array.Empty<DateTimeShortcut>();

    /// <summary>Commit and close as soon as a day is chosen. Defaults to date-only.</summary>
    [Parameter] public bool? ConfirmOnSelect { get; set; }

    /// <summary><c>name</c> of the hidden input that carries the value in a form post.</summary>
    [Parameter] public string Name { get; set; } = "date-time";

    /// <summary>
    /// Selected IANA time zone (e.g. <c>Europe/London</c>), or <c>""</c>
    /// for none. Rides its own hidden input <c>{Name}-time-zone</c> and is
    /// reflected as <c>data-time-zone</c> on the root. It is metadata about
    /// WHERE the civil value applies, not part of the value — converting
    /// to an instant stays the consumer's job. Never guessed from the
    /// runtime: the component no more picks a zone than LocalePicker
    /// picks a locale.
    /// </summary>
    [Parameter] public string TimeZone { get; set; } = "";

    /// <summary>Fires after a time-zone change is applied.</summary>
    [Parameter] public EventCallback<string> TimeZoneChanged { get; set; }

    /// <summary>
    /// Zones offered by the select. Defaults to every zone the runtime
    /// knows via <c>TimeZoneInfo.GetSystemTimeZones()</c> (converted to
    /// IANA ids on Windows) — never a bundled table, the rule month and
    /// weekday names already follow.
    /// </summary>
    [Parameter] public IReadOnlyList<string>? TimeZones { get; set; }

    /// <summary>Display text per zone id; a zone without an entry shows its id.</summary>
    [Parameter] public IReadOnlyDictionary<string, string>? TimeZoneLabels { get; set; }

    /// <summary><c>id</c> of the text field, so a consumer <c>&lt;label for&gt;</c> can name it.</summary>
    [Parameter] public string? InputId { get; set; }

    /// <summary>Forwarded to the text field as <c>aria-describedby</c>.</summary>
    [Parameter] public string? DescribedBy { get; set; }

    /// <summary>Placeholder for the text field.</summary>
    [Parameter] public string? Placeholder { get; set; }

    /// <summary>Disable the whole control.</summary>
    [Parameter] public bool Disabled { get; set; }

    /// <summary>Show the value but refuse edits.</summary>
    [Parameter] public bool ReadOnly { get; set; }

    /// <summary>Mark the field required.</summary>
    [Parameter] public bool Required { get; set; }

    /// <summary>Override how a committed value is rendered into the text field.</summary>
    [Parameter] public Func<string, string>? FormatValue { get; set; }

    /// <summary>Override how typed text is turned back into an ISO value.</summary>
    [Parameter] public Func<string, string?>? ParseInput { get; set; }

    /// <summary>Replaces the default calendar glyph inside the trigger button.</summary>
    [Parameter] public RenderFragment<DateTimePickerContext>? ChildContent { get; set; }

    /// <summary>Fires after a new value is committed.</summary>
    [Parameter] public EventCallback<string> OnChange { get; set; }

    /// <summary>Fires when a shortcut is used, before the value settles.</summary>
    [Parameter] public EventCallback<(string Id, string IsoDate)> OnShortcut { get; set; }

    /// <summary>Fires when typed text cannot be parsed.</summary>
    [Parameter] public EventCallback<string> OnInvalidInput { get; set; }

    /// <summary>Extra CSS class merged onto the root <c>&lt;div&gt;</c>.</summary>
    [Parameter] public string CssClass { get; set; } = "";

    /// <summary>Captures all unmatched attributes; spread onto the root.</summary>
    [Parameter(CaptureUnmatchedValues = true)]
    public Dictionary<string, object>? AdditionalAttributes { get; set; }

    [Inject] private IJSRuntime JS { get; set; } = default!;

    // -------------------------------------------------------------------
    // Instance state — mirrors the Svelte $state fields one for one.
    // -------------------------------------------------------------------

    private readonly string _baseId = NextDateTimePickerId();

    private bool _open;
    private bool _invalid;

    /// <summary>
    /// Text the user has typed but not yet resolved. <c>null</c> means "no
    /// pending edit, show the formatted value"; an empty string is a real
    /// state (the user cleared the field) and must not collapse into null.
    /// </summary>
    private string? _typed;

    /// <summary><c>_typed</c> as an ISO value, read at each keystroke; null when it is refused.</summary>
    private string? _draft = "";

    /// <summary>
    /// The pending selection, live only while the dialog is open. Kept
    /// separate from <see cref="Value"/> so Cancel and Escape can genuinely
    /// revert — see spec/index.md §3.
    /// </summary>
    private string _pendingDate = "";
    private string _pendingTime = "";

    // The month shown, named by the ISO date of its first day in CalendarId.
    private string _viewStart = "1970-01-01";

    /// <summary>The day the grid's roving tabindex sits on.</summary>
    private string _cursor = "";

    /// <summary>
    /// Today, sampled once the client is live and refreshed on every open.
    /// Left empty during prerender so SSR markup never depends on a clock
    /// read that could differ between the server and the client.
    /// </summary>
    private string _today = "";

    private bool _todaySeeded;
    private bool _trapInstalled;

    /// <summary>The limit last reached, in the consumer's words; emptied by the next move that stays inside.</summary>
    private string _limitMessage = "";

    private bool _focusCursorAfterRender;
    private bool _focusFirstControlAfterRender;
    private bool _focusOpenerAfterRender;

    /// <summary>
    /// Did the text field open the dialog (Alt+ArrowDown)? Close returns
    /// focus to whichever element opened it — the APG rule is "focus
    /// returns to the element that invoked the dialog", which is the
    /// trigger button on a click but the *text field* after
    /// Alt+ArrowDown. Always refocusing the button strands a keyboard
    /// user one Tab stop past where they were. The canonical Svelte
    /// implementation records <c>document.activeElement</c> at open;
    /// Blazor cannot read the active element without interop, so the two
    /// open paths record which one ran instead — same outcome, see §9.
    /// </summary>
    private bool _openerIsField;

    private IconButton? _buttonComponent;
    private ElementReference _fieldElement;
    private ElementReference _hourElement;

    /// <summary>
    /// Day-button element references, keyed by grid cell index
    /// (row × 7 + column) — by POSITION, not by date. Blazor invokes an
    /// element-reference capture only when the element is first created,
    /// and the grid reuses its 42 buttons across month paging, so a
    /// date-keyed map goes stale the first time the view pages and the
    /// cursor-focus call silently targets nothing. The button at a given
    /// position is the same DOM element for the life of the dialog, so a
    /// position-keyed reference stays correct whatever date the cell
    /// currently shows.
    /// </summary>
    private readonly Dictionary<int, ElementReference> _dayElements = new();

    /// <summary>The grid cell index currently showing <paramref name="isoDate"/>, or -1.</summary>
    private int CellIndexOf(string isoDate)
    {
        if (string.IsNullOrEmpty(isoDate)) return -1;
        var weeks = Weeks;
        for (var row = 0; row < weeks.Length; row++)
        {
            var col = Array.IndexOf(weeks[row], isoDate);
            if (col >= 0) return row * 7 + col;
        }
        return -1;
    }

    // -------------------------------------------------------------------
    // Test seams (InternalsVisibleTo). bUnit has no live focus model, so
    // the suite asserts which element a FocusAsync interop call targeted
    // by comparing ElementReference ids — these expose the ids the
    // component holds, playing the role document.activeElement plays in
    // the canonical Svelte suite.
    // -------------------------------------------------------------------

    /// <summary>The text field's ElementReference id, once rendered.</summary>
    internal string? FieldReferenceId => _fieldElement.Id;

    /// <summary>The trigger button's ElementReference id, once rendered.</summary>
    internal string? TriggerReferenceId => _buttonComponent?.Element.Id;

    /// <summary>The ElementReference id of the day button currently showing
    /// <paramref name="isoDate"/>, or null when it is not on screen.</summary>
    internal string? DayReferenceId(string isoDate)
        => _dayElements.TryGetValue(CellIndexOf(isoDate), out var dayRef) ? dayRef.Id : null;

    // -------------------------------------------------------------------
    // Ids.
    // -------------------------------------------------------------------

    private string RootId => $"{_baseId}-root";
    private string DialogId => $"{_baseId}-dialog";
    private string PeriodId => $"{_baseId}-period";
    private string HourId => $"{_baseId}-hour";
    private string MinuteId => $"{_baseId}-minute";
    private string MonthId => $"{_baseId}-month";
    private string YearId => $"{_baseId}-year";
    private string MeridiemId => $"{_baseId}-meridiem";
    private string StatusId => $"{_baseId}-status";
    private string InstructionsId => $"{_baseId}-instructions";
    private string FieldId => InputId ?? $"{_baseId}-input";

    // -------------------------------------------------------------------
    // Computed view state.
    // -------------------------------------------------------------------

    private string SafeValue => Value ?? "";

    private (string Date, string Time) Committed => SplitValue(SafeValue, Mode);

    /// <summary>0 to 6: a consumer's 7 (ISO 8601's Sunday) is the same day as 0.</summary>
    private int WeekStart => (FirstDayOfWeek ?? FirstDayOfWeekFor(Locale)) % 7;

    private bool CommitOnDay => ConfirmOnSelect ?? Mode == DateTimeMode.Date;

    private bool UsesDate => Mode != DateTimeMode.Time;

    private bool UsesTime => Mode != DateTimeMode.Date;

    private bool Clock12 => Hour12 ?? LocaleUsesHour12(Locale);

    private string RootClass => $"date-time-picker {CssClass}".Trim();

    private string ModeAttribute => Mode switch
    {
        DateTimeMode.Date => "date",
        DateTimeMode.Time => "time",
        _ => "datetime",
    };

    private string Display => _typed ?? (FormatValue ?? DefaultFormatValue)(SafeValue);

    private bool HasInvalidLabel => !string.IsNullOrEmpty(Labels.Invalid);

    private bool HasInstructionsLabel => !string.IsNullOrEmpty(Labels.Instructions);

    private bool HasTimeZoneLabel => !string.IsNullOrEmpty(Labels.TimeZone);

    private string SafeTimeZone => TimeZone ?? "";

    private string TimeZoneId => $"{_baseId}-time-zone";

    /// <summary>
    /// The runtime's own zone list, never a bundled table. Windows'
    /// <c>TimeZoneInfo</c> ids are not IANA ids, so each is converted;
    /// any that fails to convert is skipped rather than surfaced as a
    /// wrong id.
    /// </summary>
    private IReadOnlyList<string> ZoneOptions
    {
        get
        {
            if (TimeZones is { Count: > 0 } supplied) return supplied;
            var result = new List<string>();
            foreach (var tz in System.TimeZoneInfo.GetSystemTimeZones())
            {
                if (System.TimeZoneInfo.TryConvertWindowsIdToIanaId(tz.Id, out var iana))
                {
                    result.Add(iana);
                }
                else if (tz.Id.Contains('/'))
                {
                    // Already IANA-shaped (Linux/macOS system zones).
                    result.Add(tz.Id);
                }
            }
            return result;
        }
    }

    private string ZoneLabel(string zone) =>
        TimeZoneLabels is { } labels && labels.TryGetValue(zone, out var text) ? text : zone;

    /// <summary>
    /// <c>aria-describedby</c> for the field: the consumer's hint, plus —
    /// while invalid, with <c>Labels.Invalid</c> supplied — the status
    /// region, for the assistive technologies that read
    /// <c>aria-describedby</c> but not the newer <c>aria-errormessage</c>.
    /// The consumer's id comes first, so the hint is spoken before the
    /// error.
    /// </summary>
    private string? FieldDescribedBy
    {
        get
        {
            var status = _invalid && HasInvalidLabel ? StatusId : null;
            var joined = string.Join(
                " ",
                new[] { DescribedBy, status }.Where(s => !string.IsNullOrEmpty(s)));
            return joined.Length > 0 ? joined : null;
        }
    }

    private string[][] Weeks => CalendarSystem.MonthMatrix(_viewStart, WeekStart, CalendarId);

    private string PeriodText
    {
        get
        {
            if (CalendarId != "gregory") return CalendarSystem.Heading(_viewStart, Locale, CalendarId);
            var culture = ResolveCulture(Locale);
            var start = ParseIsoDate(_viewStart)!.Value;
            var anchor = new DateOnly(start.Year, start.Month, 1);
            try
            {
                return anchor.ToString("MMMM yyyy", culture);
            }
            catch (ArgumentOutOfRangeException)
            {
                return _viewStart[..7];
            }
        }
    }

    /// <summary>The row's Thursday decides its number: a row that starts on Sunday starts in the week before.</summary>
    private static int RowWeek(string[] week)
        => IsoWeek(week.FirstOrDefault(day => WeekdayOf(day) == 4) ?? week[0]);

    // -------------------------------------------------------------------
    // The month and year selects, in the picker's own calendar.
    // -------------------------------------------------------------------

    /// <summary>How far the year select goes either side of the year shown, where <c>Min</c> or <c>Max</c> does not say.</summary>
    private const int YearsEachWay = 100;

    private sealed record JumpOption(string Value, string Text, bool Disabled = false);

    private bool HasMonthLabel => !string.IsNullOrEmpty(Labels.Month);

    private bool HasYearLabel => !string.IsNullOrEmpty(Labels.Year);

    private CultureInfo? ViewCulture
        => CalendarId == "gregory" ? ResolveCulture(Locale) : CalendarSystem.CultureFor(Locale, CalendarId);

    private string ViewYear => CalendarSystem.YearStart(_viewStart, CalendarId);

    private IEnumerable<JumpOption> MonthOptions
        => _open
            ? CalendarSystem.YearMonths(ViewYear, CalendarId).Select(start => new JumpOption(
                start,
                CalendarSystem.MonthName(start, ViewCulture, CalendarId),
                IsAfter(start, Max) || (!string.IsNullOrEmpty(Min) && !IsAfter(CalendarSystem.AddMonths(start, 1, CalendarId), Min))))
            : Array.Empty<JumpOption>();

    private IReadOnlyList<JumpOption> _yearOptions = Array.Empty<JumpOption>();
    private (string Year, string? Min, string? Max, string Calendar, string? Locale)? _yearOptionsFor;

    /// <summary>Kept until something they depend on changes: two hundred years are not worked out on every key press.</summary>
    private IReadOnlyList<JumpOption> YearOptions
    {
        get
        {
            if (!_open) return Array.Empty<JumpOption>();
            var key = (ViewYear, Min, Max, CalendarId, Locale);
            if (_yearOptionsFor == key) return _yearOptions;
            var years = new LinkedList<string>(new[] { ViewYear });
            for (var i = 0; i < YearsEachWay || !string.IsNullOrEmpty(Min); i++)
            {
                if (!string.IsNullOrEmpty(Min) && !IsAfter(years.First!.Value, Min)) break;
                if (CalendarSystem.AddYears(years.First!.Value, -1, CalendarId) is not { } before) break;
                years.AddFirst(before);
            }
            for (var i = 0; i < YearsEachWay || !string.IsNullOrEmpty(Max); i++)
            {
                if (CalendarSystem.AddYears(years.Last!.Value, 1, CalendarId) is not { } next || IsAfter(next, Max)) break;
                years.AddLast(next);
            }
            _yearOptionsFor = key;
            _yearOptions = years
                .Select(start => new JumpOption(start, CalendarSystem.YearName(start, ViewCulture, CalendarId)))
                .ToArray();
            return _yearOptions;
        }
    }

    private void OnMonthChange(string? start)
    {
        if (!string.IsNullOrEmpty(start)) ShowMonth(start, refocusCursor: false);
    }

    private void OnYearChange(string? start)
    {
        if (!string.IsNullOrEmpty(start))
            ShowMonth(CalendarSystem.SameMonth(_viewStart, start, CalendarId), refocusCursor: false);
    }

    private sealed record WeekdayName(string Short, string Long);

    private IReadOnlyList<WeekdayName> Weekdays
    {
        get
        {
            var culture = ResolveCulture(Locale);
            var list = new List<WeekdayName>(7);
            for (var i = 0; i < 7; i++)
            {
                var dow = (DayOfWeek)((WeekStart + i) % 7);
                list.Add(new WeekdayName(
                    culture.DateTimeFormat.GetAbbreviatedDayName(dow),
                    culture.DateTimeFormat.GetDayName(dow)));
            }
            return list;
        }
    }

    private sealed record HourOption(int Value, string Label);

    private CivilTime PendingTimeParsed => ParseIsoTime(_pendingTime) ?? new CivilTime(0, 0);

    private int PendingHour => PendingTimeParsed.Hour;

    private int PendingMinute => PendingTimeParsed.Minute;

    /// <summary>
    /// The hours offered. On a 12-hour clock this lists only the half of
    /// the day the meridiem select is currently on, so the two controls
    /// together name exactly one hour — see spec/index.md §5.
    /// </summary>
    private IReadOnlyList<HourOption> HourOptions
    {
        get
        {
            var list = new List<HourOption>();
            for (var h = 0; h < 24; h++)
            {
                if (Clock12 && h < 12 != PendingHour < 12) continue;
                var label = Clock12
                    ? (((h + 11) % 12) + 1).ToString(CultureInfo.InvariantCulture)
                    : Pad(h);
                list.Add(new HourOption(h, label));
            }
            return list;
        }
    }

    private IReadOnlyList<int> MinuteOptions
    {
        get
        {
            var list = new List<int>();
            var step = Math.Max(1, MinuteStep);
            for (var m = 0; m < 60; m += step) list.Add(m);
            return list;
        }
    }

    private DateTimePickerContext BuildContext() => new()
    {
        Value = SafeValue,
        Open = _open,
        Display = Display,
    };

    // -------------------------------------------------------------------
    // Lifecycle.
    // -------------------------------------------------------------------

    /// <summary>
    /// Seed the view synchronously from <see cref="Value"/>, mirroring the
    /// Svelte canonical's synchronous <c>initialAnchor</c>. Today is
    /// deliberately NOT read here: a clock read during prerender could
    /// differ from the client's render and produce a hydration mismatch.
    /// That waits for <see cref="OnAfterRenderAsync"/>.
    /// </summary>
    protected override void OnInitialized()
    {
        var anchor = ParseIsoDate(Committed.Date);
        if (anchor is { } a)
        {
            _viewStart = CalendarSystem.MonthStart(FormatIsoDate(a), CalendarId);
            _cursor = FormatIsoDate(a);
        }
    }

    // A live limit, parser or veto can change while the field still holds an edit.
    // Keep a single result for both hidden controls and native validation.
    protected override void OnParametersSet()
    {
        if (Disabled || ReadOnly)
        {
            _typed = null;
            _invalid = false;
            _focusCursorAfterRender = _focusFirstControlAfterRender = false;
            _focusOpenerAfterRender = _open && !Disabled;
            _openerIsField = true;
            CloseDialog(refocus: false);
            return;
        }
        if (_typed is null) return;
        _draft = ReadTyped(_typed);
        if (_draft is not null) _invalid = false;
    }

    protected override async Task OnAfterRenderAsync(bool firstRender)
    {
        if (firstRender)
        {
            await InstallFocusTrapAsync();

            if (!_todaySeeded)
            {
                _todaySeeded = true;
                _today = TodayIso();
                var anchor = ParseIsoDate(Committed.Date) ?? ParseIsoDate(_today);
                if (anchor is { } a)
                {
                    _viewStart = CalendarSystem.MonthStart(FormatIsoDate(a), CalendarId);
                    _cursor = FormatIsoDate(a);
                }
                StateHasChanged();
            }
        }

        await SyncValidityAsync();

        if (_focusCursorAfterRender)
        {
            _focusCursorAfterRender = false;
            if (_dayElements.TryGetValue(CellIndexOf(_cursor), out var dayRef))
            {
                await TryFocusAsync(dayRef);
            }
        }

        if (_focusFirstControlAfterRender)
        {
            _focusFirstControlAfterRender = false;
            await TryFocusAsync(_hourElement);
        }

        if (_focusOpenerAfterRender)
        {
            _focusOpenerAfterRender = false;
            if (_openerIsField)
            {
                await TryFocusAsync(_fieldElement);
            }
            else if (_buttonComponent is not null)
            {
                await TryFocusAsync(_buttonComponent.Element);
            }
        }
    }

    /// <summary>What the form submits: the committed value, or the text being typed as it reads now. Null when that text
    /// is refused: nothing is submitted then, so a form that skips native validation cannot send the last committed date
    /// behind it (tasks.md P98-T2).</summary>
    private string? Submitted => _typed is null ? SafeValue : _draft;

    /// <summary>The field's native validity message: a refused typed edit fails constraint validation, so the form will
    /// not submit without it (tasks.md P72-T1). Labels.Invalid, else the refused text; empty while valid. Sent only when
    /// it changes.</summary>
    internal string ValidityMessage => Submitted is not null ? "" : HasInvalidLabel ? Labels.Invalid! : _typed!;

    private string _sentValidity = "";

    private async Task SyncValidityAsync()
    {
        var message = ValidityMessage;
        if (message == _sentValidity) return;
        _sentValidity = message;
        try
        {
            await JS.InvokeVoidAsync("eval", BuildSetValidityScript(FieldId, message));
        }
        catch
        {
            // Prerender, or JS interop unavailable: aria-invalid still marks the field.
        }
    }

    internal static string BuildSetValidityScript(string fieldId, string message)
        => $"document.getElementById({JsonString(fieldId)})?.setCustomValidity({JsonString(message)})";

    private async Task InstallFocusTrapAsync()
    {
        if (_trapInstalled) return;
        _trapInstalled = true;
        try
        {
            await JS.InvokeVoidAsync("eval", BuildInstallFocusTrapScript(DialogId));
        }
        catch
        {
            // Prerender, or JS interop unavailable. The dialog still works
            // by keyboard; only the Tab wraparound is unavailable.
        }
    }

    private static async Task TryFocusAsync(ElementReference element)
    {
        try
        {
            await element.FocusAsync();
        }
        catch
        {
            // Prerender / interop unavailable, or the element no longer
            // exists in this render (e.g. paged out of the grid).
        }
    }

    /// <summary>No persistent interop to release; the Tab-trap listener is
    /// scoped to the dialog element and is garbage-collected with it.</summary>
    public ValueTask DisposeAsync() => ValueTask.CompletedTask;

    // -------------------------------------------------------------------
    // Today / default time — routed through NowProvider for testability.
    // -------------------------------------------------------------------

    private string TodayIso()
    {
        if (!string.IsNullOrEmpty(Today)) return Today;
        var now = NowProvider();
        return FormatIsoDate(new CivilDate(now.Year, now.Month, now.Day));
    }

    /// <summary>Where an unset time starts: now, snapped down to the step.</summary>
    private string DefaultTime()
    {
        if (!UsesTime) return "";
        var now = NowProvider();
        var step = Math.Max(1, MinuteStep);
        return FormatIsoTime(new CivilTime(now.Hour, now.Minute / step * step));
    }

    // -------------------------------------------------------------------
    // Selectability.
    // -------------------------------------------------------------------

    private bool DayDisabled(string isoDate)
    {
        if (!WithinRange(isoDate, Min, Max)) return true;
        return IsDateDisabled?.Invoke(isoDate) == true;
    }

    /// <summary><paramref name="isoDate"/>, or the limit it is past.</summary>
    private string ClampDay(string isoDate)
    {
        var limit = !string.IsNullOrEmpty(Min) && string.CompareOrdinal(isoDate, Min) < 0 ? Min
            : !string.IsNullOrEmpty(Max) && string.CompareOrdinal(isoDate, Max) > 0 ? Max
            : isoDate;
        return ParseIsoDate(limit) is null ? isoDate : limit;
    }

    /// <summary>The selectable day nearest to <paramref name="isoDate"/>, or "" when there is none within a year of it. No
    /// day is offered then: Confirm must never commit one the calendar refuses (tasks.md P98-T3).</summary>
    private string NearestSelectable(string isoDate)
    {
        var from = ClampDay(isoDate);
        // Bounded: an unbounded search would hang on a predicate that disables everything.
        for (var delta = 0; delta <= 366; delta++)
        {
            var after = AddDays(from, delta);
            if (!DayDisabled(after)) return after;
            var before = AddDays(from, -delta);
            if (!DayDisabled(before)) return before;
        }
        return "";
    }

    // -------------------------------------------------------------------
    // Open / close / commit.
    // -------------------------------------------------------------------

    private void OnTriggerClick()
    {
        TipOnClick();
        if (_open) CloseDialog();
        else OpenDialog(openedFromField: false);
    }

    private void OpenDialog(bool openedFromField)
    {
        if (Disabled || ReadOnly) return;
        _openerIsField = openedFromField;
        _today = TodayIso();
        _limitMessage = "";
        var committed = Committed;
        _pendingDate = !string.IsNullOrEmpty(committed.Date) ? committed.Date : NearestSelectable(_today);
        _pendingTime = !string.IsNullOrEmpty(committed.Time) ? committed.Time : DefaultTime();
        _cursor = _pendingDate != "" ? _pendingDate : ClampDay(_today);
        var anchor = ParseIsoDate(_cursor);
        if (anchor is { } a)
        {
            _viewStart = CalendarSystem.MonthStart(FormatIsoDate(a), CalendarId);
        }
        _open = true;
        if (UsesDate) _focusCursorAfterRender = true;
        else _focusFirstControlAfterRender = true;
    }

    private void CloseDialog(bool refocus = true)
    {
        if (!_open) return;
        _open = false;
        if (refocus)
        {
            // Focus returns to whichever element opened the dialog — the
            // trigger button after a click, the text field after
            // Alt+ArrowDown — per the APG dialog pattern. Click-outside
            // passes refocus: false, since the user has already put focus
            // somewhere.
            _focusOpenerAfterRender = true;
        }
    }

    /// <summary>The value the pending day and time make, or "" when Confirm must not commit them. An incomplete datetime is
    /// not committed: half a timestamp is not a smaller truth, it is a different one. Nor is a day that the limits or
    /// IsDateDisabled refuse now, which may be since it was chosen (tasks.md P98-T3). The value already committed stays.
    /// </summary>
    private string Confirmable()
    {
        var next = JoinValue(_pendingDate, _pendingTime, Mode);
        if (string.IsNullOrEmpty(next)) return "";
        return next != SafeValue && UsesDate && DayDisabled(_pendingDate) ? "" : next;
    }

    /// <summary>Commit the pending selection to <see cref="Value"/> and notify.</summary>
    private async Task CommitAsync()
    {
        if (Disabled || ReadOnly) return;
        var next = Confirmable();
        if (next == "") return;
        _typed = null;
        _invalid = false;
        if (next != SafeValue)
        {
            Value = next;
            await ValueChanged.InvokeAsync(next);
            await OnChange.InvokeAsync(next);
        }
        CloseDialog();
    }

    private async Task ClearAsync()
    {
        if (Disabled || ReadOnly) return;
        _typed = null;
        _invalid = false;
        if (SafeValue != "")
        {
            Value = "";
            await ValueChanged.InvokeAsync("");
            await OnChange.InvokeAsync("");
        }
        CloseDialog();
    }

    // -------------------------------------------------------------------
    // Grid navigation.
    // -------------------------------------------------------------------

    private static bool IsAfter(string isoDate, string? limit)
        => !string.IsNullOrEmpty(limit) && string.CompareOrdinal(isoDate, limit) > 0;

    /// <summary>
    /// Whether the week and day buttons, or with <paramref name="month"/> the month and year buttons, can go no further
    /// towards the "min" or "max" limit. They are then <c>aria-disabled</c>, never <c>disabled</c>, so they keep focus.
    /// </summary>
    private bool AtLimit(string limit, bool month)
    {
        if (limit == "min")
        {
            var from = month ? _viewStart : _cursor;
            return !string.IsNullOrEmpty(Min) && from.Length > 0 && !IsAfter(from, Min);
        }
        if (string.IsNullOrEmpty(Max)) return false;
        return month
            ? IsAfter(CalendarSystem.AddMonths(_viewStart, 1, CalendarId), Max)
            : _cursor.Length > 0 && string.CompareOrdinal(_cursor, Max) >= 0;
    }

    private void AnnounceLimit(string limit)
    {
        var date = limit == "min" ? Min : Max;
        _limitMessage = string.IsNullOrEmpty(date) ? "" : Labels.RangeLimit?.Invoke(limit, date) ?? "";
    }

    /// <summary><paramref name="isoDate"/>, or the limit it is past, announcing that limit.</summary>
    private string LandOn(string isoDate)
    {
        _limitMessage = "";
        if (!string.IsNullOrEmpty(Min) && string.CompareOrdinal(isoDate, Min) < 0)
        {
            AnnounceLimit("min");
            return Min;
        }
        if (IsAfter(isoDate, Max))
        {
            AnnounceLimit("max");
            return Max!;
        }
        return isoDate;
    }

    /// <summary>
    /// Move the cursor, paging the view when the target is off-screen.
    /// Vetoed days are still reachable: the cursor lands on them with
    /// real focus, because the button is <c>aria-disabled</c> rather than
    /// <c>disabled</c>, so arrowing across a blocked range works and the
    /// day is announced. A move past <c>Min</c> or <c>Max</c> lands on the
    /// limit and says so. Refusing it instead stranded the keyboard once the
    /// cursor was outside the window, because every move was refused.
    /// </summary>
    private void MoveCursor(string requested) => PlaceCursor(LandOn(requested), refocusCursor: true);

    /// <summary>Put the cursor on <paramref name="isoDate"/> and show its month.</summary>
    private void PlaceCursor(string isoDate, bool refocusCursor)
    {
        _cursor = isoDate;
        if (ParseIsoDate(isoDate) is not null) _viewStart = CalendarSystem.MonthStart(isoDate, CalendarId);
        if (refocusCursor) _focusCursorAfterRender = true;
    }

    private async Task SelectDayAsync(string isoDate)
    {
        if (Disabled || ReadOnly) return;
        if (DayDisabled(isoDate)) return;
        _pendingDate = isoDate;
        _cursor = isoDate;
        if (CommitOnDay) await CommitAsync();
        else _focusCursorAfterRender = true;
    }

    /// <summary>
    /// Page the view by whole months, carrying the cursor (clamped into
    /// the new month) so the roving tabindex never sits on an unrendered
    /// cell.
    /// </summary>
    /// <param name="delta">Whole months to move the view by.</param>
    /// <param name="refocusCursor">
    /// True only for grid-originated paging (<c>PageUp</c>/<c>PageDown</c>),
    /// where focus is in the grid and must follow the cursor or die with
    /// the unrendered cell. The header buttons pass false: their user must
    /// stay on "next month" and be able to page repeatedly, not be yanked
    /// into the grid after one activation. The canonical Svelte
    /// implementation decides this by asking whether
    /// <c>document.activeElement</c> is inside the grid; Blazor cannot
    /// read the active element without interop, so the decision rides on
    /// which code path is paging instead — see spec §9.
    /// </param>
    private void ShiftMonth(int delta, bool refocusCursor)
    {
        // A button whose limit is already on screen stops there. A page key
        // in the grid goes on to the limit itself.
        var limit = delta < 0 ? "min" : "max";
        if (!refocusCursor && AtLimit(limit, month: true))
        {
            AnnounceLimit(limit);
            return;
        }
        ShowMonth(CalendarSystem.AddMonths(_viewStart, delta, CalendarId), refocusCursor);
    }

    /// <summary>
    /// Show the month starting on <paramref name="start"/>, carrying the cursor into it, so the roving tabindex is never
    /// on a cell that is no longer rendered, and never past <c>Min</c> or <c>Max</c>.
    /// </summary>
    private void ShowMonth(string start, bool refocusCursor)
    {
        var day = ParseIsoDate(_cursor) is null
            ? 1
            : Math.Min(CalendarSystem.Day(_cursor, CalendarId), CalendarSystem.MonthLength(start, CalendarId));
        PlaceCursor(LandOn(AddDays(start, day - 1)), refocusCursor);
    }

    private void ShiftYear(int delta, bool refocusCursor) => ShiftMonth(delta * 12, refocusCursor);

    /// <summary>
    /// Week/day steps are the fine end of the header: unlike month/year,
    /// which move the GRID and merely carry the cursor, these move the
    /// pending day itself by ±7 / ±1 civil days and page the grid only
    /// when the new day leaves the shown month. A step past min or max
    /// lands on the limit, as an arrow key does; a step onto a vetoed day moves the
    /// cursor — vetoed days are reachable, as with the arrow keys — but
    /// leaves the pending selection where it was. No commit even under
    /// <see cref="ConfirmOnSelect"/>. Header-button-only (no keyboard
    /// path calls this), so it never needs to move focus.
    /// </summary>
    private void ShiftDays(int delta)
    {
        var from = ParseIsoDate(_cursor) is not null ? _cursor : _pendingDate;
        if (string.IsNullOrEmpty(from)) return;
        var limit = delta < 0 ? "min" : "max";
        if (AtLimit(limit, month: false))
        {
            AnnounceLimit(limit);
            return;
        }
        var next = LandOn(AddDays(from, delta));
        PlaceCursor(next, refocusCursor: false);
        if (!DayDisabled(next)) _pendingDate = next;
    }

    private async Task OnTimeZoneChangeAsync(ChangeEventArgs args)
    {
        if (Disabled || ReadOnly) return;
        var next = args.Value?.ToString() ?? "";
        if (next == SafeTimeZone) return;
        TimeZone = next;
        await TimeZoneChanged.InvokeAsync(next);
    }

    /// <summary>
    /// Whether the grid runs right to left (P17-T3). Blazor has no JS interop here to read the computed direction, so the
    /// choice is documented: a <c>dir</c> attribute passed to the component (it lands on the root element) wins, else the
    /// locale's own script direction (<c>TextInfo.IsRightToLeft</c>). A <c>dir</c> on an ancestor is not seen.
    /// </summary>
    private bool IsRightToLeft
    {
        get
        {
            if (AdditionalAttributes is not null
                && AdditionalAttributes.TryGetValue("dir", out var dir)
                && dir is string text)
            {
                if (text.Equals("rtl", StringComparison.OrdinalIgnoreCase)) return true;
                if (text.Equals("ltr", StringComparison.OrdinalIgnoreCase)) return false;
            }
            return ResolveCulture(Locale).TextInfo.IsRightToLeft;
        }
    }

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

    private async Task OnGridKeyDownAsync(KeyboardEventArgs args)
    {
        if (!PickerKeyAvailable(args)) return;
        // ArrowLeft and ArrowRight are visual: in a right-to-left layout the next day is on the left.
        switch (LogicalKey(args.Key, IsRightToLeft))
        {
            case "ArrowLeft":
                MoveCursor(AddDays(_cursor, -1));
                break;
            case "ArrowRight":
                MoveCursor(AddDays(_cursor, 1));
                break;
            case "ArrowUp":
                MoveCursor(AddDays(_cursor, -7));
                break;
            case "ArrowDown":
                MoveCursor(AddDays(_cursor, 7));
                break;
            case "Home":
                {
                    var offset = ((WeekdayOf(_cursor) - WeekStart) % 7 + 7) % 7;
                    MoveCursor(AddDays(_cursor, -offset));
                    break;
                }
            case "End":
                {
                    var offset = ((WeekdayOf(_cursor) - WeekStart) % 7 + 7) % 7;
                    MoveCursor(AddDays(_cursor, 6 - offset));
                    break;
                }
            case "PageUp":
                if (args.ShiftKey) ShiftYear(-1, refocusCursor: true);
                else ShiftMonth(-1, refocusCursor: true);
                break;
            case "PageDown":
                if (args.ShiftKey) ShiftYear(1, refocusCursor: true);
                else ShiftMonth(1, refocusCursor: true);
                break;
            case "Enter":
            case " ":
                await SelectDayAsync(_cursor);
                break;
        }
    }

    // -------------------------------------------------------------------
    // Dialog keys. Tab-trapping is real, but lives in JS — see
    // BuildInstallFocusTrapScript — because Blazor cannot conditionally
    // preventDefault a key from a server round trip. Escape needs no
    // preventDefault (a plain <div role="dialog"> has no native action to
    // cancel), so it stays a normal Razor handler.
    // -------------------------------------------------------------------

    private void OnDialogKeyDown(KeyboardEventArgs args)
    {
        if (args.Key == "Escape" && PickerKeyAvailable(args)) CloseDialog();
    }

    /// <summary>
    /// Closes the dialog when focus has left the picker, and only then. <c>focusout</c> also fires when focus moves from
    /// one control to another inside, and Blazor's event does not say where focus went, so the browser is asked once the
    /// move is over. Closing on every <c>focusout</c> shut the dialog on Tab and on a press on the hour select.
    /// </summary>
    private async Task OnRootFocusOutAsync()
    {
        if (!_open) return;
        bool left;
        try
        {
            left = await JS.InvokeAsync<bool>("eval", BuildFocusLeftScript(RootId));
        }
        catch
        {
            // JS interop has gone (the circuit is closing): nothing to dismiss.
            left = false;
        }
        if (left) CloseDialog(false);
    }

    internal static string BuildFocusLeftScript(string rootId)
        => "new Promise(function(done){setTimeout(function(){"
            + $"var root=document.getElementById({JsonString(rootId)});"
            + "done(!!root&&!root.contains(document.activeElement));"
            + "},0);})";

    // -------------------------------------------------------------------
    // Text field.
    // -------------------------------------------------------------------

    private void OnFieldInput(ChangeEventArgs args)
    {
        if (Disabled || ReadOnly) return;
        _typed = args.Value?.ToString() ?? "";
        _draft = ReadTyped(_typed);
        _invalid = false;
    }

    /// <summary>Default text parsing, per mode.</summary>
    private string? ParseTypedForMode(string text)
    {
        if (Mode == DateTimeMode.Time) return ParseTimeInput(text, Locale);
        if (Mode == DateTimeMode.Date) return ParseDateInput(text, Locale);
        return ParseDateTimeInput(text, Locale);
    }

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

    /// <summary>Resolve typed text on blur or Enter.</summary>
    /// <summary>Typed text as an ISO value: "" when blank, null when it is not a date and time this picker takes.</summary>
    private string? ReadTyped(string text)
    {
        if (string.IsNullOrWhiteSpace(text)) return "";
        var parsed = ParseInput is not null ? ParseInput(text) : ParseTypedForMode(text);
        if (parsed is null) return null;
        // Parseable but out of bounds has the same outcome as unparseable: the text stays put and the field is marked
        // invalid, rather than silently snapping to some nearby legal date the user never typed.
        var (date, _) = SplitValue(parsed, Mode);
        return UsesDate && !string.IsNullOrEmpty(date) && DayDisabled(date) ? null : parsed;
    }

    private async Task ResolveTypedAsync()
    {
        if (Disabled || ReadOnly) return;
        if (_typed is null) return;
        var next = ReadTyped(_typed);
        _draft = next;
        if (next is null)
        {
            _invalid = true;
            await OnInvalidInput.InvokeAsync(_typed);
            return;
        }
        _typed = null;
        _invalid = false;
        if (next != SafeValue)
        {
            Value = next;
            await ValueChanged.InvokeAsync(next);
            await OnChange.InvokeAsync(next);
        }
    }

    private async Task OnFieldKeyDownAsync(KeyboardEventArgs args)
    {
        // While an input method composes, its keys are its own: Enter confirms the characters, Escape drops them (P98-T12).
        if (!PickerKeyAvailable(args, field: true)) return;
        if (args.Key == "Enter")
        {
            await ResolveTypedAsync();
        }
        else if (args.Key == "ArrowDown" && args.AltKey)
        {
            // The platform convention for "open the picker" from a field,
            // matching <input type="date"> in every major browser. Close
            // will return focus to the field, not the trigger button.
            OpenDialog(openedFromField: true);
        }
        else if (args.Key == "Escape" && _typed is not null)
        {
            // Discard the pending edit and show the committed value again —
            // the same contract Escape has inside the dialog. When no edit
            // is pending the key is left alone. The canonical Svelte
            // implementation also stops propagation so a surrounding dialog
            // does not close on a text-editing keystroke; Blazor cannot
            // stop propagation conditionally per key — see spec §9.
            _typed = null;
            _invalid = false;
        }
    }

    /// <summary>
    /// A click on the text field while the dialog is open closes it —
    /// without committing, and without moving focus (the click has already
    /// put focus in the field). The dialog claims <c>aria-modal="true"</c>,
    /// and a modal that stays open while the user edits the field behind it
    /// is telling assistive technology one thing and doing another. The
    /// trigger button needs no such handler: its own click handler toggles.
    /// </summary>
    private void OnFieldClick()
    {
        if (_open) CloseDialog(refocus: false);
    }

    // -------------------------------------------------------------------
    // Formatting — every visible string comes from CultureInfo or a parameter.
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

    /// <summary>The locale's own AM / PM strings, so neither is hardcoded.</summary>
    private string DayPeriodName(bool pm)
    {
        var dtfi = ResolveCulture(Locale).DateTimeFormat;
        return pm ? dtfi.PMDesignator : dtfi.AMDesignator;
    }

    private string FormatTimeForDisplay(string isoTime)
    {
        var parsed = ParseIsoTime(isoTime);
        if (parsed is null) return isoTime;
        var culture = ResolveCulture(Locale);
        var time = new TimeOnly(parsed.Value.Hour, parsed.Value.Minute);
        try
        {
            return time.ToString(Clock12 ? "h:mm tt" : "HH:mm", culture);
        }
        catch
        {
            return isoTime;
        }
    }

    /// <summary>Render an ISO value the way this locale writes it.</summary>
    private string DefaultFormatValue(string isoValue)
    {
        if (string.IsNullOrEmpty(isoValue)) return "";
        var (date, time) = SplitValue(isoValue, Mode);
        var culture = ResolveCulture(Locale);
        var chunks = new List<string>();
        var parsed = !string.IsNullOrEmpty(date) ? ParseIsoDate(date) : null;
        if (parsed is { } p)
        {
            try
            {
                chunks.Add(p.ToDateOnly().ToString("dd MMM yyyy", culture));
            }
            catch
            {
                chunks.Add(date);
            }
        }
        if (!string.IsNullOrEmpty(time)) chunks.Add(FormatTimeForDisplay(time));
        return string.Join(" ", chunks);
    }

    /// <summary>Accessible name for one day cell, e.g. "Sunday 1 March 2026".</summary>
    private string DayLabel(string isoDate)
    {
        var parsed = ParseIsoDate(isoDate);
        if (parsed is null) return isoDate;
        var culture = CalendarSystem.CultureFor(Locale, CalendarId) ?? ResolveCulture(Locale);
        try
        {
            return parsed.Value.ToDateOnly().ToString("dddd d MMMM yyyy", culture);
        }
        catch
        {
            return isoDate;
        }
    }

    // -------------------------------------------------------------------
    // Time selects.
    // -------------------------------------------------------------------

    private void SetHour(int hour) => _pendingTime = FormatIsoTime(new CivilTime(hour, PendingMinute));

    private void SetMinute(int minute) => _pendingTime = FormatIsoTime(new CivilTime(PendingHour, minute));

    /// <summary>Cross between AM and PM without changing the minute of the hour.</summary>
    private void SetMeridiem(bool pm) => SetHour(PendingHour % 12 + (pm ? 12 : 0));

    private void OnHourChange(ChangeEventArgs args)
    {
        if (int.TryParse(args.Value?.ToString(), NumberStyles.Integer, CultureInfo.InvariantCulture, out var hour))
        {
            SetHour(hour);
        }
    }

    private void OnMinuteChange(ChangeEventArgs args)
    {
        if (int.TryParse(args.Value?.ToString(), NumberStyles.Integer, CultureInfo.InvariantCulture, out var minute))
        {
            SetMinute(minute);
        }
    }

    private void OnMeridiemChange(ChangeEventArgs args)
        => SetMeridiem(string.Equals(args.Value?.ToString(), "pm", StringComparison.Ordinal));

    // -------------------------------------------------------------------
    // Shortcuts.
    // -------------------------------------------------------------------

    private async Task ApplyShortcutAsync(DateTimeShortcut shortcut)
    {
        if (Disabled || ReadOnly) return;
        var baseDate = TodayIso();
        var target = shortcut.Date ?? baseDate;
        if (shortcut.Days is { } days) target = AddDays(baseDate, days);
        else if (shortcut.Months is { } months) target = AddMonths(baseDate, months);

        // A shortcut to a blocked date does nothing rather than landing
        // somewhere near it: "+4 weeks" that quietly means "+27 days" is a
        // booking error waiting to happen.
        if (DayDisabled(target)) return;

        _pendingDate = target;
        _cursor = target;
        var parsed = ParseIsoDate(target);
        if (parsed is { } p)
        {
            _viewStart = CalendarSystem.MonthStart(FormatIsoDate(p), CalendarId);
        }
        await OnShortcut.InvokeAsync((shortcut.Id, target));
        if (CommitOnDay)
        {
            await CommitAsync();
        }
        else
        {
            _focusCursorAfterRender = true;
        }
    }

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

    /// <summary>Mint a stable per-instance id prefix; SSR-safe.</summary>
    public static string NextDateTimePickerId() => $"date-time-picker-{Interlocked.Increment(ref _uid)}";

    // -------------------------------------------------------------------
    // JS interop scripts. Exposed to the test project for direct assertion.
    // -------------------------------------------------------------------

    /// <summary>
    /// Build the script that installs a real Tab focus trap on the dialog.
    /// This is the one piece of behaviour Blazor's declarative
    /// <c>@onkeydown</c> genuinely cannot provide: whether Tab's default
    /// action should be prevented depends on <c>document.activeElement</c>
    /// at the moment of the keypress, which is only knowable synchronously
    /// in the browser. Idempotent per dialog element (guarded by a marker
    /// property), and needs no callback into .NET: it only ever moves focus.
    /// It moves every Tab, not only those at the two ends, as the canonical
    /// Svelte <c>onDialogKeydown</c> does: Safari's Tab skips buttons, so it
    /// passed the last button without stopping there and left the dialog. A
    /// control hidden with CSS takes no focus, so the next one is tried.
    /// </summary>
    internal static string BuildInstallFocusTrapScript(string dialogId)
        => "(function(){"
            + $"var dialog=document.getElementById({JsonString(dialogId)});"
            + "if(!dialog||dialog.__lilyDateTimePickerTrap)return;"
            + "dialog.__lilyDateTimePickerTrap=true;"
            + "dialog.addEventListener('keydown',function(e){"
            + "if(e.key!=='Tab'||e.defaultPrevented||e.isComposing||e.keyCode===229||e.altKey||e.ctrlKey||e.metaKey)return;"
            + "var focusable=dialog.querySelectorAll('button:not([disabled]):not([tabindex=\"-1\"]), select:not([disabled])');"
            + "if(focusable.length===0)return;"
            + "e.preventDefault();"
            + "var n=focusable.length,step=e.shiftKey?-1:1,index=Array.prototype.indexOf.call(focusable,document.activeElement);"
            + "if(index<0&&e.shiftKey)index=0;"
            + "for(var i=0;i<n;i++){index=(index+step+n)%n;focusable[index].focus();if(document.activeElement===focusable[index])return;}"
            + "});"
            + "})()";

    private static string JsonString(string s)
    {
        var sb = new StringBuilder(s.Length + 2);
        sb.Append('"');
        foreach (var c in s)
        {
            switch (c)
            {
                case '"': sb.Append("\\\""); break;
                case '\\': sb.Append("\\\\"); break;
                case '\n': sb.Append("\\n"); break;
                case '\r': sb.Append("\\r"); break;
                case '\t': sb.Append("\\t"); break;
                default:
                    if (c < 0x20) sb.Append($"\\u{(int)c:X4}");
                    else sb.Append(c);
                    break;
            }
        }
        sb.Append('"');
        return sb.ToString();
    }

    // -------------------------------------------------------------------
    // Tooltip — spec/index.md §4.2 "Tooltip". Purely visual; the text is
    // the button's Label, so it is NOT linked with aria-describedby.
    // Blazor deviation (spec §9): no JS interop, so keyboard focus cannot
    // be told apart with matches(':focus-visible'). A mousedown on the
    // button immediately before its focus event marks the focus as
    // pointer-induced (no tooltip); any other focus counts as keyboard.
    // -------------------------------------------------------------------

    private bool _tipHoverButton;
    private bool _tipHoverTooltip;
    private bool _tipFocusButton;
    private bool _tipDismissed;
    private bool _tipPointerDown;

    private string TooltipId => $"{_baseId}-tooltip";

    private bool TooltipVisible
        => !_open && !_tipDismissed && (_tipHoverButton || _tipHoverTooltip || _tipFocusButton);

    private void OnTipButtonEnter() { _tipHoverButton = true; _tipDismissed = false; }

    private void OnTipButtonLeave() => _tipHoverButton = false;

    private void OnTipButtonMouseDown() => _tipPointerDown = true;

    private void OnTipButtonFocus()
    {
        _tipFocusButton = !_tipPointerDown;
        _tipPointerDown = false;
    }

    private void OnTipButtonBlur()
    {
        _tipFocusButton = false;
        _tipDismissed = false;
        _tipPointerDown = false;
    }

    private void OnTipTooltipEnter() => _tipHoverTooltip = true;

    private void OnTipTooltipLeave() => _tipHoverTooltip = false;

    /// <summary>Clicking the button clears hover (the popup toggle follows).</summary>
    private void TipOnClick() => _tipHoverButton = false;

    /// <summary>Escape pressed anywhere inside the root (focus on any child while the
    /// tooltip is visible by hover) dismisses it. Blazor deviation: no document-level
    /// listener without JS interop, so Escape with focus outside the root is not
    /// handled. Never moves focus, never prevents default.</summary>
    private void OnTipRootKeyDown(KeyboardEventArgs args)
    {
        if (args.Key == "Escape" && PickerKeyAvailable(args) && TooltipVisible) _tipDismissed = true;
    }

    /// <summary>Escape dismisses a visible tooltip without moving focus.</summary>
    private void TipOnKeyDown(KeyboardEventArgs args)
    {
        _tipPointerDown = false;
        if (args.Key == "Escape" && PickerKeyAvailable(args) && TooltipVisible) _tipDismissed = true;
    }
}
