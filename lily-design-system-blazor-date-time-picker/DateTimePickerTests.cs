// DateTimePicker tests — one [Fact] (or [Theory]) per spec/index.md §7
// acceptance criterion. Clause numbers match the canonical Svelte suite's,
// so the two files can be read side by side.
//
// Two harness notes:
//
// 1. "Today" is deterministic via DateTimePicker.NowProvider, an internal
//    seam (visible here via InternalsVisibleTo) that plays the same role
//    vi.useFakeTimers() plays in the canonical Svelte suite. It is set in
//    the constructor and restored in Dispose so it never leaks between
//    tests.
//
// 2. Most assertions read rendered markup directly (tabindex, data-*,
//    aria-*) rather than real DOM focus — mirroring how the Svelte suite's
//    own cursorDate() helper works, by reading the tabbable day's
//    data-date rather than document.activeElement. bUnit has no live focus
//    model in the first place; JSInterop.Mode = Loose lets the
//    ElementReference.FocusAsync() calls (and the eval-based focus-trap
//    install) resolve harmlessly with no explicit setup.

using System;
using System.Linq;
using System.Threading.Tasks;
using AngleSharp.Dom;
using AngleSharp.Html.Dom;
using Bunit;
using Bunit.JSInterop;
using LilyDesignSystem.Blazor.Helpers;
using Microsoft.AspNetCore.Components;
using Microsoft.AspNetCore.Components.Web;
using Xunit;

namespace LilyDesignSystem.Blazor.Helpers.Tests;

public class DateTimePickerTests : TestContext, IDisposable
{
    /// <summary>A fixed "today": 2026-03-15, a Sunday.</summary>
    private static readonly DateTime Today = new(2026, 3, 15, 10, 30, 0);

    /// <summary>
    /// The six required strings. Deliberately not English-looking
    /// placeholders: every assertion that reads a label reads it from
    /// here, so a future hardcoded default sneaking back into the
    /// component would fail rather than blend in.
    /// </summary>
    private static readonly DateTimePickerLabels Labels = new()
    {
        PreviousYear = "PrevYear",
        PreviousMonth = "PrevMonth",
        PreviousWeek = "PrevWeek",
        PreviousDay = "PrevDay",
        NextDay = "NextDay",
        NextWeek = "NextWeek",
        NextMonth = "NextMonth",
        NextYear = "NextYear",
        Confirm = "Commit",
        Cancel = "Dismiss",
    };

    private static readonly DateTimePickerLabels TimeLabels = Labels with
    {
        Hour = "Hr",
        Minute = "Min",
        Meridiem = "Half",
    };

    public DateTimePickerTests()
    {
        DateTimePicker.NowProvider = () => Today;
        JSInterop.Mode = JSRuntimeMode.Loose;
    }

    public new void Dispose()
    {
        DateTimePicker.NowProvider = () => DateTime.Now;
        base.Dispose();
    }

    // =================================================================
    // Harness.
    // =================================================================

    private IRenderedComponent<DateTimePicker> Render(
        Action<ComponentParameterCollectionBuilder<DateTimePicker>>? extra = null,
        string locale = "en-GB",
        string label = "Pick a date",
        DateTimePickerLabels? labels = null)
        => RenderComponent<DateTimePicker>(p =>
        {
            p.Add(x => x.Label, label)
             .Add(x => x.Labels, labels ?? Labels)
             .Add(x => x.Locale, locale);
            extra?.Invoke(p);
        });

    private static async Task OpenAsync(IRenderedComponent<DateTimePicker> cut)
    {
        await cut.Find("button.date-time-picker-button").ClickAsync(new MouseEventArgs());
    }

    private static IElement Root(IRenderedComponent<DateTimePicker> cut)
        => cut.Find("div.date-time-picker");

    private static IElement Trigger(IRenderedComponent<DateTimePicker> cut)
        => cut.Find("button.date-time-picker-button");

    private static IElement Dialog(IRenderedComponent<DateTimePicker> cut)
        => cut.Find("div.date-time-picker-dialog");

    private static IElement Field(IRenderedComponent<DateTimePicker> cut)
        => cut.Find("input.date-time-picker-input");

    private static IElement Hidden(IRenderedComponent<DateTimePicker> cut)
        => cut.Find("input[type='hidden']");

    private static System.Collections.Generic.IReadOnlyList<IElement> Days(IRenderedComponent<DateTimePicker> cut)
        => cut.FindAll("button.date-time-picker-day").ToList();

    private static IElement Day(IRenderedComponent<DateTimePicker> cut, string iso)
        => cut.Find($"[data-date='{iso}']");

    private static string CursorDate(IRenderedComponent<DateTimePicker> cut)
        => Days(cut).FirstOrDefault(d => d.GetAttribute("tabindex") == "0")?.GetAttribute("data-date") ?? "";

    /// <summary>The interop identifier ElementReference.FocusAsync() uses.</summary>
    private const string FocusIdentifier = "Blazor._internal.domWrapper.focus";

    /// <summary>
    /// The ElementReference ids the component asked the browser to focus,
    /// oldest first. bUnit has no live focus model, but real focus moves
    /// ARE observable: FocusAsync() goes out over JS interop carrying the
    /// ElementReference of its target — the same technique
    /// SharePickerTests.cs uses. SharePicker maps ids to elements via the
    /// blazor:elementReference GUIDs bUnit stamps into the FIRST render's
    /// markup; this component re-renders immediately (today is seeded in
    /// OnAfterRenderAsync), which strips those GUIDs from the markup — so
    /// the ids are read from the component's own internal seams
    /// (FieldReferenceId / TriggerReferenceId / DayReferenceId, via
    /// InternalsVisibleTo) instead.
    /// </summary>
    private System.Collections.Generic.IReadOnlyList<string> FocusedRefIds()
        => JSInterop.Invocations
            .Where(i => i.Identifier == FocusIdentifier)
            .Select(i => ((ElementReference)i.Arguments[0]!).Id)
            .ToList();

    // =================================================================
    // §7.1–§7.9 — pure arithmetic.
    // =================================================================

    [Fact]
    public void Section_7_1_ParseIsoDate_Rejects_Impossible_Dates_And_Accepts_Real_Ones()
    {
        Assert.Null(DateTimePicker.ParseIsoDate("2026-02-31"));
        Assert.Null(DateTimePicker.ParseIsoDate("2026-13-01"));
        Assert.Null(DateTimePicker.ParseIsoDate("2026-00-10"));
        Assert.Null(DateTimePicker.ParseIsoDate("nonsense"));
        Assert.Equal(new CivilDate(2026, 2, 28), DateTimePicker.ParseIsoDate("2026-02-28"));
    }

    [Fact]
    public void Section_7_1_Rejects_Year_Zero_Before_Calendar_Arithmetic()
    {
        Assert.Null(DateTimePicker.ParseIsoDate("0000-01-01"));
        Assert.Null(DateTimePicker.ParseDateInput("0000-01-01", "en-GB"));
        Assert.Equal(new CivilDate(1, 1, 1), DateTimePicker.ParseIsoDate("0001-01-01"));
    }

    [Theory]
    [InlineData("٢٠٢٦-٠٣-١٥", "٠٩:٣٠")]
    [InlineData("2026-０３-15", "09:３０")]
    public void Section_7_91_Native_Digits_Are_Normalized_For_Typed_Input_Only(string date, string time)
    {
        Assert.Null(DateTimePicker.ParseIsoDate(date));
        Assert.Null(DateTimePicker.ParseIsoTime(time));
        Assert.Equal("2026-03-15", DateTimePicker.ParseDateInput(date, "en-GB"));
        Assert.Equal("09:30", DateTimePicker.ParseTimeInput(time));
    }

    [Fact]
    public void Section_7_1_DaysInMonth_Handles_Leap_Years()
    {
        Assert.Equal(29, DateTimePicker.DaysInMonth(2024, 2));
        Assert.Equal(28, DateTimePicker.DaysInMonth(2026, 2));
        // 2100 is divisible by 100 but not 400, so it is not a leap year.
        Assert.Equal(28, DateTimePicker.DaysInMonth(2100, 2));
        Assert.Equal(29, DateTimePicker.DaysInMonth(2000, 2));
    }

    [Fact]
    public void Section_7_2_AddDays_Crosses_Month_And_Year_Boundaries_Both_Ways()
    {
        Assert.Equal("2026-02-01", DateTimePicker.AddDays("2026-01-31", 1));
        Assert.Equal("2026-02-28", DateTimePicker.AddDays("2026-03-01", -1));
        Assert.Equal("2027-01-01", DateTimePicker.AddDays("2026-12-31", 1));
        Assert.Equal("2025-12-31", DateTimePicker.AddDays("2026-01-01", -1));
        Assert.Equal("2024-02-29", DateTimePicker.AddDays("2024-02-28", 1));
    }

    [Fact]
    public void Section_7_2_AddMonths_Clamps_The_Day_Rather_Than_Rolling_Over()
    {
        Assert.Equal("2026-02-28", DateTimePicker.AddMonths("2026-01-31", 1));
        Assert.Equal("2024-02-29", DateTimePicker.AddMonths("2024-01-31", 1));
        Assert.Equal("2026-02-28", DateTimePicker.AddMonths("2026-03-31", -1));
        Assert.Equal("2026-02-15", DateTimePicker.AddMonths("2026-01-15", 1));
    }

    [Fact]
    public void Section_7_2_AddMonths_With_A_Negative_Delta_Crosses_The_Year_Boundary()
    {
        Assert.Equal("2025-12-15", DateTimePicker.AddMonths("2026-01-15", -1));
        Assert.Equal("2024-12-15", DateTimePicker.AddMonths("2026-01-15", -13));
        Assert.Equal("2027-06-15", DateTimePicker.AddMonths("2026-06-15", 12));
    }

    [Fact]
    public void Section_7_3_WeekdayOf_Returns_0_For_Sunday()
    {
        Assert.Equal(0, DateTimePicker.WeekdayOf("2026-03-15")); // Sunday
        Assert.Equal(1, DateTimePicker.WeekdayOf("2026-03-16")); // Monday
        Assert.Equal(6, DateTimePicker.WeekdayOf("2026-03-21")); // Saturday
    }

    [Fact]
    public void Section_7_3_IsoWeek_Matches_Iso8601_On_The_Hard_Cases()
    {
        // 2026-01-01 is a Thursday, so it is in week 1.
        Assert.Equal(1, DateTimePicker.IsoWeek("2026-01-01"));
        // 2021-01-03 is a Sunday belonging to week 53 of 2020.
        Assert.Equal(53, DateTimePicker.IsoWeek("2021-01-03"));
        // 2024-12-30 is a Monday belonging to week 1 of 2025.
        Assert.Equal(1, DateTimePicker.IsoWeek("2024-12-30"));
    }

    [Fact]
    public void Section_7_4_ToEpochDay_And_FromEpochDay_Round_Trip()
    {
        var date = new CivilDate(2026, 3, 15);
        Assert.Equal(date, DateTimePicker.FromEpochDay(DateTimePicker.ToEpochDay(date)));
        Assert.Equal(0, DateTimePicker.ToEpochDay(new CivilDate(1970, 1, 1)));
    }

    [Fact]
    public void Section_7_5_SplitValue_And_JoinValue_Round_Trip_Per_Mode()
    {
        Assert.Equal(("2026-03-15", ""), DateTimePicker.SplitValue("2026-03-15", DateTimeMode.Date));
        Assert.Equal(("", "09:30"), DateTimePicker.SplitValue("09:30", DateTimeMode.Time));
        Assert.Equal(("2026-03-15", "09:30"), DateTimePicker.SplitValue("2026-03-15T09:30", DateTimeMode.DateTime));
        Assert.Equal("2026-03-15T09:30", DateTimePicker.JoinValue("2026-03-15", "09:30", DateTimeMode.DateTime));
    }

    [Fact]
    public void Section_7_5_JoinValue_Refuses_A_Half_Datetime()
    {
        Assert.Equal("", DateTimePicker.JoinValue("2026-03-15", "", DateTimeMode.DateTime));
        Assert.Equal("", DateTimePicker.JoinValue("", "09:30", DateTimeMode.DateTime));
    }

    [Fact]
    public void Section_7_6_MonthMatrix_Is_Always_6x7_And_Starts_On_FirstDayOfWeek()
    {
        var mondayFirst = DateTimePicker.MonthMatrix(2026, 3, 1);
        Assert.Equal(6, mondayFirst.Length);
        Assert.All(mondayFirst, week => Assert.Equal(7, week.Length));
        Assert.Equal(1, DateTimePicker.WeekdayOf(mondayFirst[0][0]));

        var sundayFirst = DateTimePicker.MonthMatrix(2026, 3, 0);
        Assert.Equal(0, DateTimePicker.WeekdayOf(sundayFirst[0][0]));
        // February 2026 starts on a Sunday and has 28 days — the month that
        // most tempts a variable-height grid into 4 rows.
        Assert.Equal(6, DateTimePicker.MonthMatrix(2026, 2, 0).Length);
    }

    [Fact]
    public void Section_7_7_FirstDayOfWeekFor_Follows_The_Locale_Defaulting_To_Monday()
    {
        Assert.Equal(1, DateTimePicker.FirstDayOfWeekFor("en-GB"));
        Assert.Equal(0, DateTimePicker.FirstDayOfWeekFor("en-US"));
        Assert.Equal(1, DateTimePicker.FirstDayOfWeekFor("cy-GB"));
        // An unknown region falls through to the Monday default.
        Assert.Equal(1, DateTimePicker.FirstDayOfWeekFor("xx-ZZ"));
        Assert.Equal(1, DateTimePicker.FirstDayOfWeekFor(null));
    }

    [Fact]
    public void Section_7_8_ParseDateInput_Reads_Iso_Locale_Numerics_And_Written_Months()
    {
        Assert.Equal("2026-03-15", DateTimePicker.ParseDateInput("2026-03-15", "en-GB"));
        // The same digits mean different days in the two locales, and that
        // is the entire point of deriving the order from the culture.
        Assert.Equal("2026-04-03", DateTimePicker.ParseDateInput("03/04/2026", "en-GB"));
        Assert.Equal("2026-03-04", DateTimePicker.ParseDateInput("03/04/2026", "en-US"));
        // DHCW's own output format has to round-trip.
        Assert.Equal("2025-06-27", DateTimePicker.ParseDateInput("27-Jun-2025", "en-GB"));
        Assert.Equal("2025-06-27", DateTimePicker.ParseDateInput("27 June 2025", "en-GB"));
        Assert.Equal("2025-09-05", DateTimePicker.ParseDateInput("Sept 5 2025", "en-US"));
    }

    [Fact]
    public void Section_7_8_ParseDateInput_Returns_Null_For_Junk_And_Impossible_Dates()
    {
        Assert.Null(DateTimePicker.ParseDateInput("", "en-GB"));
        Assert.Null(DateTimePicker.ParseDateInput("not a date", "en-GB"));
        Assert.Null(DateTimePicker.ParseDateInput("31/02/2026", "en-GB"));
        Assert.Null(DateTimePicker.ParseDateInput("15/13/2026", "en-GB"));
        Assert.Null(DateTimePicker.ParseDateInput("2026", "en-GB"));
    }

    [Fact]
    public void Section_7_9_ParseTimeInput_Reads_The_Common_Forms_And_Rejects_Bad_Ones()
    {
        Assert.Equal("09:30", DateTimePicker.ParseTimeInput("9:30"));
        Assert.Equal("09:30", DateTimePicker.ParseTimeInput("09:30"));
        Assert.Equal("09:30", DateTimePicker.ParseTimeInput("0930"));
        Assert.Equal("09:30", DateTimePicker.ParseTimeInput("9.30"));
        Assert.Equal("13:30", DateTimePicker.ParseTimeInput("1:30pm"));
        Assert.Equal("00:15", DateTimePicker.ParseTimeInput("12:15am"));
        Assert.Null(DateTimePicker.ParseTimeInput("25:00"));
        Assert.Null(DateTimePicker.ParseTimeInput("09:75"));
        Assert.Null(DateTimePicker.ParseTimeInput("half nine"));
    }

    // =================================================================
    // §7.10–§7.17 — markup contract.
    // =================================================================

    [Fact]
    public void Section_7_10_Trigger_Wires_AriaHaspopup_AriaExpanded_And_AriaControls()
    {
        var cut = Render();
        var button = Trigger(cut);
        Assert.Equal("dialog", button.GetAttribute("aria-haspopup"));
        Assert.Equal("false", button.GetAttribute("aria-expanded"));
        var dialog = Dialog(cut);
        Assert.Equal(button.GetAttribute("aria-controls"), dialog.GetAttribute("id"));
        Assert.Equal("dialog", dialog.GetAttribute("role"));
        Assert.Equal("true", dialog.GetAttribute("aria-modal"));
    }

    [Fact]
    public void Section_7_10_The_Glyph_Is_Rendered_And_Hidden_From_Assistive_Technology()
    {
        var cut = Render();
        var icon = cut.Find(".date-time-picker-icon");
        Assert.Equal("true", icon.GetAttribute("aria-hidden"));
        // U+1F4C5 CALENDAR, with the text-presentation selector.
        Assert.Equal("📅︎", icon.TextContent);
        Assert.Equal("📅︎", DateTimePicker.Calendar);
    }

    [Fact]
    public void Section_7_11_AriaLabel_Names_Both_The_Trigger_And_The_Dialog()
    {
        var cut = Render(label: "Appointment date");
        Assert.Equal("Appointment date", Trigger(cut).GetAttribute("aria-label"));
        Assert.Equal("Appointment date", Dialog(cut).GetAttribute("aria-label"));
    }

    [Fact]
    public void Section_7_12_The_Hidden_Input_Carries_The_Iso_Value_The_Field_The_Display()
    {
        var cut = Render(p => p.Add(x => x.Name, "appointment").Add(x => x.Value, "2026-03-15"));
        Assert.Equal("appointment", Hidden(cut).GetAttribute("name"));
        Assert.Equal("2026-03-15", Hidden(cut).GetAttribute("value"));
        // The visible field is localised and, critically, has no `name`:
        // posting a display string next to the ISO value is how a backend
        // ends up guessing.
        Assert.Contains("2026", Field(cut).GetAttribute("value"));
        Assert.False(Field(cut).HasAttribute("name"));
    }

    [Fact]
    public async Task Section_7_13_The_Dialog_Is_Hidden_Until_The_Trigger_Is_Activated()
    {
        var cut = Render();
        Assert.True(Dialog(cut).HasAttribute("hidden"));
        await OpenAsync(cut);
        Assert.False(Dialog(cut).HasAttribute("hidden"));
        Assert.Equal("true", Trigger(cut).GetAttribute("aria-expanded"));
    }

    [Fact]
    public async Task Section_7_14_The_Grid_Is_6x7_With_DataOutside_On_Adjacent_Month_Days()
    {
        var cut = Render(p => p.Add(x => x.Value, "2026-03-15"));
        await OpenAsync(cut);
        Assert.Equal(6, cut.FindAll("tbody tr").Count());
        Assert.Equal(42, Days(cut).Count);
        // March 2026 starts on a Sunday; with a Monday-first grid the six
        // preceding days come from February.
        Assert.True(Day(cut, "2026-02-23").HasAttribute("data-outside"));
        Assert.False(Day(cut, "2026-03-15").HasAttribute("data-outside"));
    }

    [Fact]
    public async Task Section_7_15_Exactly_One_Day_Is_Tabbable()
    {
        var cut = Render(p => p.Add(x => x.Value, "2026-03-15"));
        await OpenAsync(cut);
        var tabbable = Days(cut).Where(d => d.GetAttribute("tabindex") == "0").ToList();
        Assert.Single(tabbable);
        Assert.Equal("2026-03-15", tabbable[0].GetAttribute("data-date"));
    }

    [Fact]
    public void Section_7_16_Rest_Props_Spread_Onto_The_Root_And_DataMode_Reflects_Mode()
    {
        var cut = Render(p => p
            .Add(x => x.Mode, DateTimeMode.DateTime)
            .AddUnmatched("data-testid", "dtp"), labels: TimeLabels);
        Assert.Equal("dtp", Root(cut).GetAttribute("data-testid"));
        Assert.Equal("datetime", Root(cut).GetAttribute("data-mode"));
    }

    [Fact]
    public async Task Section_7_17_Today_Carries_DataToday_And_AriaCurrent()
    {
        var cut = Render();
        await OpenAsync(cut);
        var todayCell = Day(cut, "2026-03-15");
        Assert.True(todayCell.HasAttribute("data-today"));
        Assert.Equal("date", todayCell.GetAttribute("aria-current"));
    }

    // =================================================================
    // §7.18–§7.23 — commit and discard.
    // =================================================================

    [Fact]
    public async Task Section_7_18_Clicking_A_Day_In_Date_Mode_Commits_Notifies_And_Closes()
    {
        string? changed = null;
        var cut = Render(p => p.Add(x => x.Value, "2026-03-15").Add(x => x.OnChange, v => changed = v));
        await OpenAsync(cut);
        await Day(cut, "2026-03-20").ClickAsync(new MouseEventArgs());
        Assert.Equal("2026-03-20", changed);
        Assert.Equal("2026-03-20", Hidden(cut).GetAttribute("value"));
        Assert.True(Dialog(cut).HasAttribute("hidden"));
    }

    [Fact]
    public async Task Section_7_19_With_ConfirmOnSelect_False_Only_Confirm_Commits()
    {
        string? changed = null;
        var cut = Render(p => p
            .Add(x => x.Value, "2026-03-15")
            .Add(x => x.ConfirmOnSelect, false)
            .Add(x => x.OnChange, v => changed = v));
        await OpenAsync(cut);
        await Day(cut, "2026-03-20").ClickAsync(new MouseEventArgs());
        Assert.Null(changed);
        Assert.Equal("2026-03-15", Hidden(cut).GetAttribute("value"));

        await cut.Find("button.date-time-picker-confirm").ClickAsync(new MouseEventArgs());
        Assert.Equal("2026-03-20", changed);
        Assert.Equal("2026-03-20", Hidden(cut).GetAttribute("value"));
    }

    [Fact]
    public async Task Section_7_20_Cancel_Closes_Without_Changing_The_Value()
    {
        string? changed = null;
        var cut = Render(p => p
            .Add(x => x.Value, "2026-03-15")
            .Add(x => x.ConfirmOnSelect, false)
            .Add(x => x.OnChange, v => changed = v));
        await OpenAsync(cut);
        await Day(cut, "2026-03-20").ClickAsync(new MouseEventArgs());
        await cut.Find("button.date-time-picker-cancel").ClickAsync(new MouseEventArgs());
        Assert.Null(changed);
        Assert.Equal("2026-03-15", Hidden(cut).GetAttribute("value"));
        Assert.True(Dialog(cut).HasAttribute("hidden"));
    }

    [Fact]
    public async Task Section_7_21_Escape_Closes_Without_Changing_The_Value()
    {
        string? changed = null;
        var cut = Render(p => p
            .Add(x => x.Value, "2026-03-15")
            .Add(x => x.ConfirmOnSelect, false)
            .Add(x => x.OnChange, v => changed = v));
        await OpenAsync(cut);
        await Day(cut, "2026-03-20").ClickAsync(new MouseEventArgs());
        await Dialog(cut).KeyDownAsync(new KeyboardEventArgs { Key = "Escape" });
        Assert.Null(changed);
        Assert.Equal("2026-03-15", Hidden(cut).GetAttribute("value"));
        Assert.True(Dialog(cut).HasAttribute("hidden"));
    }

    [Fact]
    public async Task Section_7_22_The_Clear_Button_Renders_Only_When_Labelled_And_Commits_Empty()
    {
        string? changed = null;
        var without = Render(p => p.Add(x => x.Value, "2026-03-15").Add(x => x.OnChange, v => changed = v));
        await OpenAsync(without);
        Assert.Empty(without.FindAll(".date-time-picker-clear"));

        var withClear = Render(p => p
            .Add(x => x.Value, "2026-03-15")
            .Add(x => x.OnChange, v => changed = v), labels: Labels with { Clear = "Wipe" });
        await OpenAsync(withClear);
        await withClear.Find("button.date-time-picker-clear").ClickAsync(new MouseEventArgs());
        Assert.Equal("", changed);
        Assert.Equal("", Hidden(withClear).GetAttribute("value"));
    }

    [Fact]
    public async Task Section_7_23_OnChange_Does_Not_Fire_When_The_Value_Is_Unchanged()
    {
        var fired = false;
        var cut = Render(p => p.Add(x => x.Value, "2026-03-15").Add(x => x.OnChange, _ => fired = true));
        await OpenAsync(cut);
        await Day(cut, "2026-03-15").ClickAsync(new MouseEventArgs());
        Assert.False(fired);
    }

    // =================================================================
    // §7.24–§7.28 — keyboard.
    // =================================================================

    private async Task<IRenderedComponent<DateTimePicker>> OpenAtAsync(
        string iso = "2026-03-15",
        Action<ComponentParameterCollectionBuilder<DateTimePicker>>? extra = null,
        string locale = "en-GB")
    {
        var cut = Render(p =>
        {
            p.Add(x => x.Value, iso);
            extra?.Invoke(p);
        }, locale);
        await OpenAsync(cut);
        return cut;
    }

    [Fact]
    public async Task Section_7_24_Arrows_Move_The_Cursor_By_A_Day_And_By_A_Week()
    {
        var cut = await OpenAtAsync();
        var grid = cut.Find("table.date-time-picker-calendar");
        await grid.KeyDownAsync(new KeyboardEventArgs { Key = "ArrowRight" });
        Assert.Equal("2026-03-16", CursorDate(cut));
        await grid.KeyDownAsync(new KeyboardEventArgs { Key = "ArrowLeft" });
        Assert.Equal("2026-03-15", CursorDate(cut));
        await grid.KeyDownAsync(new KeyboardEventArgs { Key = "ArrowDown" });
        Assert.Equal("2026-03-22", CursorDate(cut));
        await grid.KeyDownAsync(new KeyboardEventArgs { Key = "ArrowUp" });
        Assert.Equal("2026-03-15", CursorDate(cut));
    }

    [Fact]
    public async Task Section_7_25_Home_And_End_Reach_The_Ends_Of_The_Week_Per_FirstDayOfWeek()
    {
        // 2026-03-18 is a Wednesday. Monday-first: Home -> 16th, End -> 22nd.
        var cut = await OpenAtAsync("2026-03-18");
        var grid = cut.Find("table.date-time-picker-calendar");
        await grid.KeyDownAsync(new KeyboardEventArgs { Key = "Home" });
        Assert.Equal("2026-03-16", CursorDate(cut));
        await grid.KeyDownAsync(new KeyboardEventArgs { Key = "End" });
        Assert.Equal("2026-03-22", CursorDate(cut));
    }

    [Fact]
    public async Task Section_7_25_Home_Respects_A_Sunday_First_Week()
    {
        var cut = await OpenAtAsync("2026-03-18", locale: "en-US");
        var grid = cut.Find("table.date-time-picker-calendar");
        await grid.KeyDownAsync(new KeyboardEventArgs { Key = "Home" });
        Assert.Equal("2026-03-15", CursorDate(cut));
    }

    [Fact]
    public async Task Section_7_26_PageUp_And_PageDown_Page_The_Month_Shift_Pages_The_Year()
    {
        var cut = await OpenAtAsync();
        var grid = cut.Find("table.date-time-picker-calendar");
        await grid.KeyDownAsync(new KeyboardEventArgs { Key = "PageDown" });
        Assert.Equal("2026-04-15", CursorDate(cut));
        await grid.KeyDownAsync(new KeyboardEventArgs { Key = "PageUp" });
        Assert.Equal("2026-03-15", CursorDate(cut));
        await grid.KeyDownAsync(new KeyboardEventArgs { Key = "PageDown", ShiftKey = true });
        Assert.Equal("2027-03-15", CursorDate(cut));
        await grid.KeyDownAsync(new KeyboardEventArgs { Key = "PageUp", ShiftKey = true });
        Assert.Equal("2026-03-15", CursorDate(cut));
    }

    [Fact]
    public async Task Section_7_26_Paging_Into_A_Shorter_Month_Clamps_The_Cursor_Day()
    {
        var cut = await OpenAtAsync("2026-01-31");
        var grid = cut.Find("table.date-time-picker-calendar");
        await grid.KeyDownAsync(new KeyboardEventArgs { Key = "PageDown" });
        Assert.Equal("2026-02-28", CursorDate(cut));
    }

    [Fact]
    public async Task Section_7_27_Enter_On_The_Grid_Selects_The_Cursors_Day()
    {
        string? changed = null;
        var cut = await OpenAtAsync("2026-03-15", p => p.Add(x => x.OnChange, v => changed = v));
        var grid = cut.Find("table.date-time-picker-calendar");
        await grid.KeyDownAsync(new KeyboardEventArgs { Key = "ArrowRight" });
        await grid.KeyDownAsync(new KeyboardEventArgs { Key = "Enter" });
        Assert.Equal("2026-03-16", changed);
    }

    [Fact]
    public async Task Section_7_28_AltArrowDown_On_The_Field_Opens_The_Dialog()
    {
        var cut = Render();
        Assert.True(Dialog(cut).HasAttribute("hidden"));
        await Field(cut).KeyDownAsync(new KeyboardEventArgs { Key = "ArrowDown", AltKey = true });
        Assert.False(Dialog(cut).HasAttribute("hidden"));
    }

    // =================================================================
    // §7.29–§7.33 — constraints and shortcuts.
    // =================================================================

    [Fact]
    public async Task Section_7_29_Days_Outside_MinMax_Are_AriaDisabled_Not_Disabled()
    {
        var cut = await OpenAtAsync("2026-03-15", p => p
            .Add(x => x.Min, "2026-03-10")
            .Add(x => x.Max, "2026-03-20"));
        Assert.Equal("true", Day(cut, "2026-03-09").GetAttribute("aria-disabled"));
        Assert.False(Day(cut, "2026-03-10").HasAttribute("aria-disabled"));
        Assert.False(Day(cut, "2026-03-20").HasAttribute("aria-disabled"));
        Assert.Equal("true", Day(cut, "2026-03-21").GetAttribute("aria-disabled"));
        // aria-disabled, not the `disabled` attribute: a vetoed day must
        // stay focusable so the roving cursor can land on it and a screen
        // reader can announce it as unavailable.
        Assert.False(((IHtmlButtonElement)Day(cut, "2026-03-09")).IsDisabled);
        Assert.False(Day(cut, "2026-03-09").HasAttribute("disabled"));
        // And the consumer's CSS hook rides along.
        Assert.True(Day(cut, "2026-03-09").HasAttribute("data-disabled"));
        Assert.False(Day(cut, "2026-03-10").HasAttribute("data-disabled"));
    }

    [Fact]
    public async Task Section_7_30_IsDateDisabled_Marks_Individual_Days_AriaDisabled()
    {
        // A weekends-closed clinic.
        bool IsClosed(string iso) => DateTimePicker.WeekdayOf(iso) is 0 or 6;
        var cut = await OpenAtAsync("2026-03-16", p => p.Add(x => x.IsDateDisabled, (Func<string, bool>)IsClosed));
        Assert.Equal("true", Day(cut, "2026-03-21").GetAttribute("aria-disabled")); // Saturday
        Assert.Equal("true", Day(cut, "2026-03-22").GetAttribute("aria-disabled")); // Sunday
        Assert.False(Day(cut, "2026-03-23").HasAttribute("aria-disabled")); // Monday
        Assert.False(Day(cut, "2026-03-21").HasAttribute("disabled"));
    }

    [Fact]
    public async Task Section_7_31_Clicking_A_Vetoed_Day_Does_Not_Commit()
    {
        var fired = false;
        var cut = await OpenAtAsync("2026-03-15", p => p
            .Add(x => x.Max, "2026-03-16")
            .Add(x => x.OnChange, _ => fired = true));
        await Day(cut, "2026-03-25").ClickAsync(new MouseEventArgs());
        Assert.False(fired);
    }

    [Fact]
    public async Task Section_7_32_A_Shortcut_Moves_The_Selection_And_Reports_Its_Id()
    {
        string? changed = null;
        (string Id, string IsoDate)? shortcut = null;
        var shortcuts = new[]
        {
            new DateTimeShortcut { Id = "today", Label = "Heddiw", Days = 0 },
            new DateTimeShortcut { Id = "two-weeks", Label = "+2", Days = 14 },
            new DateTimeShortcut { Id = "next-month", Label = "+1m", Months = 1 },
        };
        var cut = await OpenAtAsync("2026-03-15", p => p
            .Add(x => x.Shortcuts, shortcuts)
            .Add(x => x.OnChange, v => changed = v)
            .Add(x => x.OnShortcut, s => shortcut = s));
        await cut.Find("button[data-shortcut-id='two-weeks']").ClickAsync(new MouseEventArgs());
        Assert.Equal(("two-weeks", "2026-03-29"), shortcut);
        Assert.Equal("2026-03-29", changed);
    }

    [Fact]
    public async Task Section_7_32_A_Month_Shortcut_Uses_Calendar_Months_Not_30_Days()
    {
        string? changed = null;
        var shortcuts = new[] { new DateTimeShortcut { Id = "m", Label = "+1m", Months = 1 } };
        var cut = await OpenAtAsync("2026-03-15", p => p
            .Add(x => x.Shortcuts, shortcuts)
            .Add(x => x.OnChange, v => changed = v));
        await cut.Find("button[data-shortcut-id='m']").ClickAsync(new MouseEventArgs());
        Assert.Equal("2026-04-15", changed);
    }

    [Fact]
    public async Task Section_7_33_A_Shortcut_Resolving_To_A_Blocked_Date_Does_Nothing()
    {
        string? changed = null;
        (string Id, string IsoDate)? shortcut = null;
        var shortcuts = new[] { new DateTimeShortcut { Id = "far", Label = "+4w", Days = 28 } };
        var cut = await OpenAtAsync("2026-03-15", p => p
            .Add(x => x.Max, "2026-03-20")
            .Add(x => x.Shortcuts, shortcuts)
            .Add(x => x.OnChange, v => changed = v)
            .Add(x => x.OnShortcut, s => shortcut = s));
        await cut.Find("button[data-shortcut-id='far']").ClickAsync(new MouseEventArgs());
        Assert.Null(shortcut);
        Assert.Null(changed);
    }

    // =================================================================
    // §7.34–§7.39 — typed input.
    // =================================================================

    [Fact]
    public async Task Section_7_34_Typing_An_Iso_Date_And_Blurring_Commits_It()
    {
        string? changed = null;
        var cut = Render(p => p.Add(x => x.OnChange, v => changed = v));
        await Field(cut).InputAsync(new ChangeEventArgs { Value = "2026-03-15" });
        await Field(cut).BlurAsync(new FocusEventArgs());
        Assert.Equal("2026-03-15", changed);
        Assert.Equal("2026-03-15", Hidden(cut).GetAttribute("value"));
    }

    [Fact]
    public async Task Section_7_35_Typing_A_Locale_Ordered_Numeric_Date_Commits_The_Right_Day()
    {
        string? changed = null;
        var cut = Render(p => p.Add(x => x.OnChange, v => changed = v));
        await Field(cut).InputAsync(new ChangeEventArgs { Value = "03/04/2026" });
        await Field(cut).KeyDownAsync(new KeyboardEventArgs { Key = "Enter" });
        Assert.Equal("2026-04-03", changed);
    }

    [Fact]
    public async Task Section_7_36_Unparseable_Text_Marks_Invalid_And_Does_Not_Commit()
    {
        var changed = false;
        string? invalid = null;
        var cut = Render(p => p
            .Add(x => x.Value, "2026-03-15")
            .Add(x => x.OnChange, _ => changed = true)
            .Add(x => x.OnInvalidInput, v => invalid = v));
        await Field(cut).InputAsync(new ChangeEventArgs { Value = "sometime soon" });
        await Field(cut).BlurAsync(new FocusEventArgs());
        Assert.Equal("sometime soon", invalid);
        Assert.False(changed);
        Assert.Equal("true", Field(cut).GetAttribute("aria-invalid"));
        // The text the user typed stays put: silently reverting it is how
        // someone submits a form still believing they changed the date.
        Assert.Equal("sometime soon", Field(cut).GetAttribute("value"));
        Assert.Equal("2026-03-15", Hidden(cut).GetAttribute("value"));
    }

    [Fact]
    public async Task Section_7_37_Text_Parsing_To_An_OutOfRange_Date_Is_Rejected_The_Same_Way()
    {
        var changed = false;
        string? invalid = null;
        var cut = Render(p => p
            .Add(x => x.Value, "2026-03-15")
            .Add(x => x.Max, "2026-03-20")
            .Add(x => x.OnChange, _ => changed = true)
            .Add(x => x.OnInvalidInput, v => invalid = v));
        await Field(cut).InputAsync(new ChangeEventArgs { Value = "2026-12-25" });
        await Field(cut).BlurAsync(new FocusEventArgs());
        Assert.Equal("2026-12-25", invalid);
        Assert.False(changed);
        Assert.Equal("true", Field(cut).GetAttribute("aria-invalid"));
    }

    [Fact]
    public async Task Section_7_38_Clearing_The_Field_Commits_An_Empty_Value()
    {
        string? changed = null;
        var cut = Render(p => p.Add(x => x.Value, "2026-03-15").Add(x => x.OnChange, v => changed = v));
        await Field(cut).InputAsync(new ChangeEventArgs { Value = "" });
        await Field(cut).BlurAsync(new FocusEventArgs());
        Assert.Equal("", changed);
        Assert.Equal("", Hidden(cut).GetAttribute("value"));
    }

    [Fact]
    public async Task Section_7_39_A_ParseInput_Parameter_Overrides_The_BuiltIn_Parser()
    {
        string? changed = null;
        string? Parse(string text) => text == "xmas" ? "2026-12-25" : null;
        var cut = Render(p => p
            .Add(x => x.ParseInput, (Func<string, string?>)Parse)
            .Add(x => x.OnChange, v => changed = v));
        await Field(cut).InputAsync(new ChangeEventArgs { Value = "xmas" });
        await Field(cut).BlurAsync(new FocusEventArgs());
        Assert.Equal("2026-12-25", changed);
    }

    // =================================================================
    // §7.40–§7.44 — time and datetime.
    // =================================================================

    [Fact]
    public async Task Section_7_40_Time_Mode_Renders_Hour_And_Minute_Selects_And_No_Grid()
    {
        var cut = Render(p => p
            .Add(x => x.Mode, DateTimeMode.Time)
            .Add(x => x.Value, "09:30"), labels: TimeLabels);
        await OpenAsync(cut);
        Assert.Empty(cut.FindAll("table.date-time-picker-calendar"));
        var hour = (IHtmlSelectElement)cut.Find(".date-time-picker-hour");
        var minute = (IHtmlSelectElement)cut.Find(".date-time-picker-minute");
        Assert.Equal("9", hour.Value);
        Assert.Equal("30", minute.Value);
    }

    [Fact]
    public async Task Section_7_41_MinuteStep_Controls_The_Minute_Options()
    {
        var cut = Render(p => p
            .Add(x => x.Mode, DateTimeMode.Time)
            .Add(x => x.Value, "09:30")
            .Add(x => x.MinuteStep, 15), labels: TimeLabels);
        await OpenAsync(cut);
        var options = cut.FindAll(".date-time-picker-minute option").Select(o => o.TextContent).ToList();
        Assert.Equal(new[] { "00", "15", "30", "45" }, options);
    }

    [Fact]
    public async Task Section_7_42_DateTime_Mode_Renders_Both_The_Grid_And_The_Time_Selects()
    {
        var cut = Render(p => p
            .Add(x => x.Mode, DateTimeMode.DateTime)
            .Add(x => x.Value, "2026-03-15T09:30"), labels: TimeLabels);
        await OpenAsync(cut);
        Assert.NotEmpty(cut.FindAll("table.date-time-picker-calendar"));
        Assert.NotEmpty(cut.FindAll(".date-time-picker-hour"));
    }

    [Fact]
    public async Task Section_7_43_DateTime_Commits_Date_And_Time_Together()
    {
        string? changed = null;
        var cut = Render(p => p
            .Add(x => x.Mode, DateTimeMode.DateTime)
            .Add(x => x.Value, "2026-03-15T09:30")
            .Add(x => x.OnChange, v => changed = v), labels: TimeLabels);
        await OpenAsync(cut);
        // In datetime mode a day click is pending only — the user still has
        // a time to set.
        await Day(cut, "2026-03-20").ClickAsync(new MouseEventArgs());
        Assert.Null(changed);
        await cut.Find("button.date-time-picker-confirm").ClickAsync(new MouseEventArgs());
        Assert.Equal("2026-03-20T09:30", changed);
    }

    [Theory]
    [InlineData("09:30", "0", "pm", "12:45")]
    [InlineData("21:30", "12", "am", "00:45")]
    public async Task Section_7_44_Changing_The_Day_Period_Keeps_The_Selected_Hour_And_Minute(
        string initial, string hour, string meridiem, string expected)
    {
        string? changed = null;
        var cut = Render(p => p
            .Add(x => x.Mode, DateTimeMode.Time)
            .Add(x => x.Value, initial)
            .Add(x => x.Hour12, true)
            .Add(x => x.MinuteStep, 15)
            .Add(x => x.OnChange, v => changed = v), locale: "en-US", labels: TimeLabels);
        await OpenAsync(cut);
        await cut.Find(".date-time-picker-hour").ChangeAsync(new ChangeEventArgs { Value = hour });
        await cut.Find(".date-time-picker-minute").ChangeAsync(new ChangeEventArgs { Value = "45" });
        await cut.Find(".date-time-picker-meridiem").ChangeAsync(new ChangeEventArgs { Value = meridiem });
        Assert.Null(changed);
        await cut.Find("button.date-time-picker-confirm").ClickAsync(new MouseEventArgs());
        Assert.Equal(expected, changed);
    }

    [Fact]
    public async Task Section_7_44_Hour12_Renders_A_Meridiem_Select_Labelled_By_The_Locale()
    {
        var cut = Render(p => p
            .Add(x => x.Mode, DateTimeMode.Time)
            .Add(x => x.Value, "13:30")
            .Add(x => x.Hour12, true), locale: "en-US", labels: TimeLabels);
        await OpenAsync(cut);
        var meridiem = (IHtmlSelectElement)cut.Find(".date-time-picker-meridiem");
        Assert.Equal("pm", meridiem.Value);
        var labels = cut.FindAll(".date-time-picker-meridiem option").Select(o => o.TextContent).ToList();
        // Whatever en-US calls them — the point is that neither string is
        // hardcoded in the component.
        Assert.Equal(2, labels.Count);
        Assert.NotEqual(labels[0], labels[1]);
        // A 12-hour clock shows 1-12, not 13.
        var hourLabels = cut.FindAll(".date-time-picker-hour option").Select(o => o.TextContent).ToList();
        Assert.Contains("1", hourLabels);
        Assert.DoesNotContain("13", hourLabels);
    }

    // =================================================================
    // §7.45–§7.48 — locale.
    // =================================================================

    [Fact]
    public async Task Section_7_45_Weekday_Headings_Start_On_Monday_For_EnGb_Sunday_For_EnUs()
    {
        var gb = Render(p => p.Add(x => x.Value, "2026-03-15"));
        await OpenAsync(gb);
        var gbHeadings = gb.FindAll(".date-time-picker-weekday").Select(th => th.GetAttribute("abbr")).ToList();
        Assert.Equal("Monday", gbHeadings[0]);

        var us = Render(p => p.Add(x => x.Value, "2026-03-15"), locale: "en-US");
        await OpenAsync(us);
        var usHeadings = us.FindAll(".date-time-picker-weekday").Select(th => th.GetAttribute("abbr")).ToList();
        Assert.Equal("Sunday", usHeadings[0]);
    }

    [Fact]
    public async Task Section_7_46_FirstDayOfWeek_Overrides_The_Locale()
    {
        var cut = Render(p => p
            .Add(x => x.FirstDayOfWeek, 0)
            .Add(x => x.Value, "2026-03-15"));
        await OpenAsync(cut);
        var first = cut.Find(".date-time-picker-weekday").GetAttribute("abbr");
        Assert.Equal("Sunday", first);
    }

    [Fact]
    public async Task Section_7_47_Month_Names_And_Day_Labels_Follow_The_Locale()
    {
        var cut = Render(p => p.Add(x => x.Value, "2026-03-15"), locale: "cy-GB");
        await OpenAsync(cut);
        var period = cut.Find(".date-time-picker-period");
        // Welsh for March is "Mawrth"; the assertion is that the heading is
        // NOT the English month name, so the test does not depend on one
        // ICU version's exact spelling.
        Assert.DoesNotContain("March", period.TextContent);
        Assert.Contains("2026", period.TextContent);
        Assert.DoesNotContain("March", Day(cut, "2026-03-15").GetAttribute("aria-label"));
    }

    [Fact]
    public async Task Section_7_48_ShowWeekNumbers_Renders_Iso_Week_Numbers()
    {
        var cut = Render(p => p
            .Add(x => x.Value, "2026-03-15")
            .Add(x => x.ShowWeekNumbers, true), labels: Labels with { Week = "Wk" });
        await OpenAsync(cut);
        Assert.Equal("Wk", cut.Find(".date-time-picker-week-heading").TextContent.Trim());
        var weeks = cut.FindAll(".date-time-picker-week").Select(th => th.TextContent.Trim()).ToList();
        Assert.Equal(6, weeks.Count);
        // The grid's first row starts 2026-02-23, which is ISO week 9.
        Assert.Equal("9", weeks[0]);
    }

    // =================================================================
    // §7.49–§7.55 — assistive technology.
    //
    // Focus assertions here read the FocusAsync interop invocations (see
    // FocusedRefIds above) rather than a live document.activeElement,
    // which bUnit does not have. Where the canonical Svelte test asserts
    // "focus did not move", the equivalent here is "no focus interop call
    // was made" — the component never asked the browser to move focus, so
    // focus stays where the user left it.
    // =================================================================

    [Fact]
    public async Task Section_7_49_The_Cursor_Lands_On_A_Vetoed_Day_Which_Stays_Focusable_And_Refuses_Enter()
    {
        var fired = false;
        bool Veto(string iso) => iso == "2026-03-16";
        var cut = await OpenAtAsync("2026-03-15", p => p
            .Add(x => x.IsDateDisabled, (Func<string, bool>)Veto)
            .Add(x => x.OnChange, _ => fired = true));
        var grid = cut.Find("table.date-time-picker-calendar");
        await grid.KeyDownAsync(new KeyboardEventArgs { Key = "ArrowRight" });
        // The roving tabindex is on the blocked day, and — because it is
        // aria-disabled rather than `disabled` — the component asked the
        // browser for real focus on it too, so a screen reader announces
        // the day instead of going silent.
        Assert.Equal("2026-03-16", CursorDate(cut));
        var vetoed = Day(cut, "2026-03-16");
        Assert.Equal("true", vetoed.GetAttribute("aria-disabled"));
        Assert.False(vetoed.HasAttribute("disabled"));
        Assert.Equal("0", vetoed.GetAttribute("tabindex"));
        Assert.Equal(cut.Instance.DayReferenceId("2026-03-16"), FocusedRefIds().Last());
        // Enter refuses to select it.
        await grid.KeyDownAsync(new KeyboardEventArgs { Key = "Enter" });
        Assert.False(fired);
        // And the cursor can keep going, out the other side.
        await grid.KeyDownAsync(new KeyboardEventArgs { Key = "ArrowRight" });
        Assert.Equal("2026-03-17", CursorDate(cut));
    }

    [Fact]
    public async Task Section_7_50_Escape_In_The_Field_Discards_The_Pending_Edit_Without_Committing()
    {
        var fired = false;
        var cut = Render(p => p
            .Add(x => x.Value, "2026-03-15")
            .Add(x => x.OnChange, _ => fired = true));
        // Mark the field invalid first, so the revert has state to clean up.
        await Field(cut).InputAsync(new ChangeEventArgs { Value = "sometime soon" });
        await Field(cut).KeyDownAsync(new KeyboardEventArgs { Key = "Enter" });
        Assert.Equal("true", Field(cut).GetAttribute("aria-invalid"));

        await Field(cut).KeyDownAsync(new KeyboardEventArgs { Key = "Escape" });
        // The committed value is back on display, the invalid state is
        // gone, and nothing was committed.
        Assert.Contains("2026", Field(cut).GetAttribute("value"));
        Assert.False(Field(cut).HasAttribute("aria-invalid"));
        Assert.False(fired);
        Assert.Equal("2026-03-15", Hidden(cut).GetAttribute("value"));
    }

    [Fact]
    public async Task Section_7_51_LabelsInvalid_Renders_A_Status_Live_Region_Wired_To_The_Field()
    {
        // Without the label, no region renders — the component would rather
        // stay silent than announce in a language it invented.
        var without = Render();
        Assert.Empty(without.FindAll(".date-time-picker-status"));

        var cut = Render(p => p.Add(x => x.DescribedBy, "hint"),
            labels: Labels with { Invalid = "DimDyddiad" });
        // The region exists before it has content — a live region born with
        // its message is routinely not announced at all — and is empty
        // while the field is valid.
        var status = cut.Find(".date-time-picker-status");
        Assert.Equal("status", status.GetAttribute("role"));
        Assert.Equal("", status.TextContent.Trim());
        Assert.Equal("hint", Field(cut).GetAttribute("aria-describedby"));
        Assert.False(Field(cut).HasAttribute("aria-errormessage"));

        await Field(cut).InputAsync(new ChangeEventArgs { Value = "junk" });
        await Field(cut).BlurAsync(new FocusEventArgs());
        status = cut.Find(".date-time-picker-status");
        Assert.Equal("DimDyddiad", status.TextContent.Trim());
        Assert.Equal(status.GetAttribute("id"), Field(cut).GetAttribute("aria-errormessage"));
        // Chained after the consumer's hint, for the assistive technologies
        // that read aria-describedby but not aria-errormessage.
        Assert.Equal($"hint {status.GetAttribute("id")}", Field(cut).GetAttribute("aria-describedby"));
    }

    [Fact]
    public async Task Section_7_52_Focus_Returns_To_Whichever_Element_Opened_The_Dialog()
    {
        // Opened from the field with Alt+ArrowDown: Escape must return
        // focus to the field, not strand the user on the button.
        var cut = Render(p => p.Add(x => x.Value, "2026-03-15"));
        await Field(cut).KeyDownAsync(new KeyboardEventArgs { Key = "ArrowDown", AltKey = true });
        await Dialog(cut).KeyDownAsync(new KeyboardEventArgs { Key = "Escape" });
        Assert.Equal(cut.Instance.FieldReferenceId, FocusedRefIds().Last());

        // Opened from the button: focus returns to the button.
        var cut2 = Render(p => p.Add(x => x.Value, "2026-03-15"));
        await OpenAsync(cut2);
        await Dialog(cut2).KeyDownAsync(new KeyboardEventArgs { Key = "Escape" });
        Assert.Equal(cut2.Instance.TriggerReferenceId, FocusedRefIds().Last());
    }

    [Fact]
    public async Task Section_7_53_Header_Paging_Keeps_Focus_On_The_Header_Button_Grid_Paging_Follows_The_Cursor()
    {
        var cut = await OpenAtAsync("2026-03-15");
        var focusCallsAfterOpen = FocusedRefIds().Count;

        // Header route: the user activating "next month" stays on "next
        // month", so they can page again — the cursor carries silently,
        // and the component makes no focus call at all.
        await cut.Find("button.date-time-picker-next-month").ClickAsync(new MouseEventArgs());
        Assert.Equal("2026-04-15", CursorDate(cut));
        Assert.Equal(focusCallsAfterOpen, FocusedRefIds().Count);

        // Grid route: focus is in the grid, and paging must carry it —
        // the cell it sat on no longer exists.
        var grid = cut.Find("table.date-time-picker-calendar");
        await grid.KeyDownAsync(new KeyboardEventArgs { Key = "PageDown" });
        Assert.Equal("2026-05-15", CursorDate(cut));
        Assert.Equal(focusCallsAfterOpen + 1, FocusedRefIds().Count);
        Assert.Equal(cut.Instance.DayReferenceId("2026-05-15"), FocusedRefIds().Last());
    }

    [Fact]
    public void Section_7_54_LabelsInstructions_Renders_Keyboard_Help_Described_By_The_Dialog()
    {
        var without = Render();
        Assert.Empty(without.FindAll(".date-time-picker-instructions"));
        Assert.False(Dialog(without).HasAttribute("aria-describedby"));

        var cut = Render(labels: Labels with { Instructions = "SaethauSymud" });
        var help = cut.Find(".date-time-picker-instructions");
        Assert.Equal("SaethauSymud", help.TextContent.Trim());
        Assert.Equal(help.GetAttribute("id"), Dialog(cut).GetAttribute("aria-describedby"));
        // First child of the dialog, so it reads before the calendar.
        Assert.Equal(help.GetAttribute("id"), Dialog(cut).Children.First().GetAttribute("id"));
    }

    [Fact]
    public async Task Section_7_55_Clicking_The_Text_Field_While_The_Dialog_Is_Open_Closes_It()
    {
        var cut = await OpenAtAsync("2026-03-15");
        Assert.False(Dialog(cut).HasAttribute("hidden"));
        var focusCallsAfterOpen = FocusedRefIds().Count;
        // The dialog is aria-modal: interacting with anything behind it —
        // including the component's own field — dismisses it.
        await Field(cut).ClickAsync(new MouseEventArgs());
        Assert.True(Dialog(cut).HasAttribute("hidden"));
        Assert.Equal("2026-03-15", Hidden(cut).GetAttribute("value"));
        // Closed without moving focus: the click already put focus in the
        // field, so the component made no focus call of its own.
        Assert.Equal(focusCallsAfterOpen, FocusedRefIds().Count);
    }

    // =================================================================
    // P8-T12 (2026-09-04): week/day step buttons and the time-zone select.
    // =================================================================

    private static string PeriodText(IRenderedComponent<DateTimePicker> cut)
        => cut.Find(".date-time-picker-period").TextContent.Trim();

    [Fact]
    public async Task Section_7_56_Header_Renders_Eight_Step_Buttons_Coarse_To_Fine_Each_Named_Only_By_Its_Label()
    {
        var cut = await OpenAtAsync("2026-03-15");
        var header = cut.Find(".date-time-picker-header");
        var buttons = header.QuerySelectorAll("button").ToList();
        Assert.Equal(
            new[]
            {
                "date-time-picker-previous-year",
                "date-time-picker-previous-month",
                "date-time-picker-previous-week",
                "date-time-picker-previous-day",
                "date-time-picker-next-day",
                "date-time-picker-next-week",
                "date-time-picker-next-month",
                "date-time-picker-next-year",
            },
            buttons.Select(b => b.ClassName));
        Assert.Equal(
            new[] { "PrevYear", "PrevMonth", "PrevWeek", "PrevDay", "NextDay", "NextWeek", "NextMonth", "NextYear" },
            buttons.Select(b => b.GetAttribute("aria-label")));
        var period = header.QuerySelector(".date-time-picker-period");
        var children = header.Children.ToList();
        Assert.True(children.IndexOf(buttons[3]) < children.IndexOf(period!));
    }

    [Fact]
    public async Task Section_7_57_Day_Steps_Move_The_Pending_Day_By_One_Civil_Day_Keep_The_Grid_On_The_Shown_Month_And_Keep_Focus_On_The_Button()
    {
        string? changed = null;
        var cut = Render(p => p.Add(x => x.Value, "2026-03-15").Add(x => x.OnChange, v => changed = v));
        await OpenAsync(cut);
        var focusCallsAfterOpen = FocusedRefIds().Count;
        var nextDay = cut.Find("button.date-time-picker-next-day");
        await nextDay.ClickAsync(new MouseEventArgs());
        await nextDay.ClickAsync(new MouseEventArgs());
        Assert.Equal("2026-03-17", CursorDate(cut));
        Assert.NotNull(Day(cut, "2026-03-17").GetAttribute("data-selected"));
        Assert.Equal(focusCallsAfterOpen, FocusedRefIds().Count);
        Assert.Equal("March 2026", PeriodText(cut));
        Assert.Equal("2026-03-15", Hidden(cut).GetAttribute("value"));
        Assert.Null(changed);
        await cut.Find("button.date-time-picker-previous-day").ClickAsync(new MouseEventArgs());
        await cut.Find("button.date-time-picker-confirm").ClickAsync(new MouseEventArgs());
        Assert.Equal("2026-03-16", Hidden(cut).GetAttribute("value"));
        Assert.Equal("2026-03-16", changed);
    }

    [Fact]
    public async Task Section_7_58_Week_Steps_Move_The_Pending_Day_By_Seven_Civil_Days_And_Page_The_Grid_Only_When_Leaving_The_Shown_Month()
    {
        var cut = await OpenAtAsync("2026-03-25");
        var nextWeek = cut.Find("button.date-time-picker-next-week");
        await nextWeek.ClickAsync(new MouseEventArgs());
        Assert.Equal("2026-04-01", CursorDate(cut));
        Assert.Equal("April 2026", PeriodText(cut));
        var previousWeek = cut.Find("button.date-time-picker-previous-week");
        await previousWeek.ClickAsync(new MouseEventArgs());
        Assert.Equal("2026-03-25", CursorDate(cut));
        Assert.Equal("March 2026", PeriodText(cut));
        await previousWeek.ClickAsync(new MouseEventArgs());
        Assert.Equal("2026-03-18", CursorDate(cut));
        Assert.Equal("March 2026", PeriodText(cut));
    }

    [Fact]
    public async Task Section_7_59_A_Step_Past_MinMax_Is_Refused_A_Step_Onto_A_Vetoed_Day_Moves_The_Cursor_But_Not_The_Pending_Selection()
    {
        var cut = Render(p => p
            .Add(x => x.Value, "2026-03-15")
            .Add(x => x.Max, "2026-03-16")
            .Add(x => x.IsDateDisabled, (string iso) => iso == "2026-03-16"));
        await OpenAsync(cut);
        var nextDay = cut.Find("button.date-time-picker-next-day");
        await nextDay.ClickAsync(new MouseEventArgs());
        Assert.Equal("2026-03-16", CursorDate(cut));
        Assert.Equal("true", Day(cut, "2026-03-16").GetAttribute("aria-disabled"));
        Assert.NotNull(Day(cut, "2026-03-15").GetAttribute("data-selected"));
        Assert.Null(Day(cut, "2026-03-16").GetAttribute("data-selected"));
        await nextDay.ClickAsync(new MouseEventArgs());
        Assert.Equal("2026-03-16", CursorDate(cut));
        await cut.Find("button.date-time-picker-next-week").ClickAsync(new MouseEventArgs());
        Assert.Equal("2026-03-16", CursorDate(cut));
    }

    [Fact]
    public async Task Section_7_60_The_TimeZone_Select_Renders_Only_With_LabelsTimeZone_Lists_The_Runtimes_Zones_By_Default_And_Honours_TimeZonesTimeZoneLabels()
    {
        var bare = await OpenAtAsync("2026-03-15");
        Assert.Empty(bare.FindAll(".date-time-picker-time-zone"));
        Assert.Empty(bare.FindAll("input[name='date-time-time-zone']"));

        var labelsWithZone = Labels with { TimeZone = "Zone" };
        var cut = Render(p => p.Add(x => x.Value, "2026-03-15"), labels: labelsWithZone);
        await OpenAsync(cut);
        var select = cut.Find(".date-time-picker-time-zone-select");
        var label = cut.Find(".date-time-picker-time-zone-label");
        Assert.Equal("Zone", label.TextContent.Trim());
        Assert.Equal(select.GetAttribute("id"), label.GetAttribute("for"));
        var options = select.QuerySelectorAll("option").ToList();
        var runtimeZones = System.TimeZoneInfo.GetSystemTimeZones().Count;
        Assert.True(runtimeZones > 20);
        Assert.Equal("", options[0].GetAttribute("value"));
        Assert.True(options.Count - 1 > 0);
        Assert.Equal("", ((IHtmlSelectElement)select).Value);
        // Position in the rendered markup, not node identity: bUnit's own
        // Find() results are not guaranteed reference-stable across calls.
        var markup = cut.Markup;
        Assert.True(
            markup.IndexOf("date-time-picker-time-zone", StringComparison.Ordinal) <
            markup.IndexOf("date-time-picker-calendar", StringComparison.Ordinal));
    }

    [Fact]
    public async Task Section_7_61_Choosing_A_Zone_Rides_NameTimeZone_DataTimeZone_And_TimeZoneChanged_And_Leaves_The_Value_Alone()
    {
        string? changedZone = null;
        string? changed = null;
        var labelsWithZone = Labels with { TimeZone = "Zone" };
        var cut = Render(p => p
            .Add(x => x.Value, "2026-03-15")
            .Add(x => x.Name, "when")
            .Add(x => x.TimeZone, "Europe/London")
            .Add(x => x.TimeZones, new[] { "Europe/London", "Asia/Tokyo" })
            .Add(x => x.TimeZoneLabels, new Dictionary<string, string> { ["Asia/Tokyo"] = "Tokyo" })
            .Add(x => x.TimeZoneChanged, (string z) => changedZone = z)
            .Add(x => x.OnChange, (string v) => changed = v), labels: labelsWithZone);
        await OpenAsync(cut);
        var select = cut.Find(".date-time-picker-time-zone-select");
        var options = select.QuerySelectorAll("option").ToList();
        Assert.Equal(new[] { "", "Europe/London", "Asia/Tokyo" }, options.Select(o => o.GetAttribute("value")));
        Assert.Equal(new[] { "", "Europe/London", "Tokyo" }, options.Select(o => o.TextContent));
        var zoneInput = cut.Find("input[name='when-time-zone']");
        Assert.Equal("Europe/London", zoneInput.GetAttribute("value"));
        Assert.Equal("Europe/London", Root(cut).GetAttribute("data-time-zone"));

        await select.ChangeAsync(new ChangeEventArgs { Value = "Asia/Tokyo" });
        Assert.Equal("Asia/Tokyo", changedZone);
        Assert.Equal("Asia/Tokyo", cut.Find("input[name='when-time-zone']").GetAttribute("value"));
        Assert.Equal("Asia/Tokyo", Root(cut).GetAttribute("data-time-zone"));
        Assert.Equal("2026-03-15", cut.Find("input[name='when']").GetAttribute("value"));
        Assert.Null(changed);
    }

    // =================================================================
    // Tooltip — §7.62–§7.67 (spec §4.2 "Tooltip"). Method names carry a
    // Tooltip_ prefix: this file's older Section_7_* numbering has drifted
    // from the spec's, so the prefix keeps the names collision-free.
    // =================================================================

    private IRenderedComponent<DateTimePicker> TipRender() => Render();

    private static AngleSharp.Dom.IElement TipButton(IRenderedComponent<DateTimePicker> cut)
        => cut.Find("button.date-time-picker-button");

    private static AngleSharp.Dom.IElement TipEl(IRenderedComponent<DateTimePicker> cut)
        => cut.Find("div.date-time-picker-tooltip");

    private static bool TipHidden(IRenderedComponent<DateTimePicker> cut)
        => TipEl(cut).HasAttribute("hidden");

    [Fact]
    public void Tooltip_Section_7_62_Renders_A_Hidden_Role_Tooltip_Holding_The_Label_Not_Described_By()
    {
        var cut = TipRender();
        var button = TipButton(cut);
        var tip = TipEl(cut);
        Assert.Equal("tooltip", tip.GetAttribute("role"));
        Assert.Equal(button.GetAttribute("aria-label"), tip.TextContent);
        Assert.True(tip.HasAttribute("hidden"));
        Assert.False(string.IsNullOrEmpty(tip.Id));
        // A sibling right after the icon button.
        Assert.Equal(button.ClassName, tip.PreviousElementSibling?.ClassName);
        // Purely visual: it duplicates aria-label, so it is not linked.
        Assert.False(button.HasAttribute("aria-describedby"));
    }

    [Fact]
    public void Tooltip_Section_7_63_Pointer_Over_The_Button_Shows_It_Leaving_Hides_It()
    {
        var cut = TipRender();
        TipButton(cut).TriggerEvent("onmouseenter", new MouseEventArgs());
        Assert.False(TipHidden(cut));
        TipButton(cut).TriggerEvent("onmouseleave", new MouseEventArgs());
        Assert.True(TipHidden(cut));
    }

    [Fact]
    public void Tooltip_Section_7_64_It_Stays_Visible_While_The_Pointer_Is_Over_The_Tooltip()
    {
        var cut = TipRender();
        TipButton(cut).TriggerEvent("onmouseenter", new MouseEventArgs());
        TipButton(cut).TriggerEvent("onmouseleave", new MouseEventArgs());
        TipEl(cut).TriggerEvent("onmouseenter", new MouseEventArgs());
        Assert.False(TipHidden(cut));
        TipEl(cut).TriggerEvent("onmouseleave", new MouseEventArgs());
        Assert.True(TipHidden(cut));
    }

    [Fact]
    public void Tooltip_Section_7_65_Keyboard_Focus_Shows_It_Blur_Hides_It_Mouse_Focus_Does_Not()
    {
        var cut = TipRender();
        TipButton(cut).Focus();
        Assert.False(TipHidden(cut));
        TipButton(cut).Blur();
        Assert.True(TipHidden(cut));

        // A mousedown immediately before focus marks the focus as
        // pointer-induced (Blazor stand-in for :focus-visible, spec §9).
        TipButton(cut).MouseDown();
        TipButton(cut).Focus();
        Assert.True(TipHidden(cut));
        TipButton(cut).Blur();

        // ... and the mark is consumed: the next focus is keyboard focus.
        TipButton(cut).Focus();
        Assert.False(TipHidden(cut));
    }

    [Fact]
    public void Tooltip_Section_7_66_Escape_Dismisses_It_Without_Moving_Focus_Reentering_Shows_It_Again()
    {
        var cut = TipRender();
        TipButton(cut).TriggerEvent("onmouseenter", new MouseEventArgs());
        TipButton(cut).KeyDown(new KeyboardEventArgs { Key = "Escape" });
        Assert.True(TipHidden(cut));
        // No focus request: dismissal never moves focus.
        Assert.DoesNotContain(JSInterop.Invocations,
            i => i.Identifier == "Blazor._internal.domWrapper.focus");
        TipButton(cut).TriggerEvent("onmouseleave", new MouseEventArgs());
        TipButton(cut).TriggerEvent("onmouseenter", new MouseEventArgs());
        Assert.False(TipHidden(cut));
    }

    [Fact]
    public void Tooltip_Section_7_67_It_Is_Never_Shown_While_The_Popup_Is_Open()
    {
        var cut = TipRender();
        TipButton(cut).TriggerEvent("onmouseenter", new MouseEventArgs());
        TipButton(cut).Click();
        Assert.Equal("true", TipButton(cut).GetAttribute("aria-expanded"));
        Assert.True(TipHidden(cut));
        TipButton(cut).TriggerEvent("onmouseenter", new MouseEventArgs());
        Assert.True(TipHidden(cut));
        TipButton(cut).Focus();
        Assert.True(TipHidden(cut));
    }

    [Fact]
    public void Tooltip_Section_7_68_Escape_From_Elsewhere_In_The_Root_Dismisses_A_Hover_Shown_Tooltip()
    {
        var cut = TipRender();
        TipButton(cut).TriggerEvent("onmouseenter", new MouseEventArgs());
        Assert.False(TipHidden(cut));
        // Escape arrives at the root (or tooltip), not at the button.
        cut.Find("div.date-time-picker").KeyDown(new KeyboardEventArgs { Key = "Escape" });
        Assert.True(TipHidden(cut));
        Assert.DoesNotContain(JSInterop.Invocations,
            i => i.Identifier == "Blazor._internal.domWrapper.focus");
        TipButton(cut).TriggerEvent("onmouseleave", new MouseEventArgs());
        TipButton(cut).TriggerEvent("onmouseenter", new MouseEventArgs());
        Assert.False(TipHidden(cut));
        TipEl(cut).KeyDown(new KeyboardEventArgs { Key = "Escape" });
        Assert.True(TipHidden(cut));
    }

    [Fact]
    public void Tooltip_Section_7_68_Root_Escape_While_Hidden_Is_A_NoOp_And_Does_Not_Pre_Dismiss()
    {
        var cut = TipRender();
        TipButton(cut).TriggerEvent("onmouseenter", new MouseEventArgs());
        TipButton(cut).TriggerEvent("onmouseleave", new MouseEventArgs());
        Assert.True(TipHidden(cut));
        cut.Find("div.date-time-picker").KeyDown(new KeyboardEventArgs { Key = "Escape" });
        Assert.True(TipHidden(cut));
        // Nothing lingers: a later keyboard focus still shows the tooltip.
        TipButton(cut).Focus();
        Assert.False(TipHidden(cut));
        Assert.DoesNotContain(JSInterop.Invocations,
            i => i.Identifier == "Blazor._internal.domWrapper.focus");
    }

    // =================================================================
    // §7.90–§7.93 — worldwide equity (P17-T1 to T3).
    // =================================================================

    [Theory]
    [InlineData("fa-IR")]
    [InlineData("th-TH")]
    [InlineData("ja-JP")]
    [InlineData("ar-SA")]
    public async Task Section_7_90_The_Heading_Names_The_Gregorian_Month_The_Grid_Shows_In_Any_Locales_Own_Calendar(string locale)
    {
        var cut = Render(p => p.Add(x => x.Value, "2026-03-15"), locale: locale);
        await OpenAsync(cut);
        // 2026, never 2569 (Buddhist), 1404 (Solar Hijri), 1447 (Hijri) or a Japanese era year.
        Assert.Contains("2026", cut.Find(".date-time-picker-period").TextContent);
        Assert.Contains("2026", Day(cut, "2026-03-15").GetAttribute("aria-label"));
    }

    [Fact]
    public void Section_7_91_Typed_Dates_Accept_Native_Digits()
    {
        Assert.Equal("2026-03-15", DateTimePicker.ParseDateInput("\u0662\u0660\u0662\u0666-\u0660\u0663-\u0661\u0665", null)); // Arabic-Indic
        Assert.Equal("2026-03-15", DateTimePicker.ParseDateInput("\u06F2\u06F0\u06F2\u06F6-\u06F0\u06F3-\u06F1\u06F5", null)); // Persian
        Assert.Equal("2026-03-15", DateTimePicker.ParseDateInput("\u0968\u0966\u0968\u096C-\u0966\u0969-\u0967\u096B", null)); // Devanagari
        Assert.Equal("2026-03-15", DateTimePicker.ParseDateInput("\u09E8\u09E6\u09E8\u09EC-\u09E6\u09E9-\u09E7\u09EB", null)); // Bengali
    }

    [Fact]
    public void Section_7_92_Typed_Times_Accept_Native_Digits_And_The_Locales_Own_Day_Period_Words()
    {
        Assert.Equal("09:30", DateTimePicker.ParseTimeInput("\u0660\u0669:\u0663\u0660"));
        Assert.Equal("15:45", DateTimePicker.ParseTimeInput("\u0969:\u096A\u096B pm"));
        var pm = System.Globalization.CultureInfo.GetCultureInfo("ar-EG").DateTimeFormat.PMDesignator;
        Assert.False(string.IsNullOrEmpty(pm));
        Assert.Equal("15:30", DateTimePicker.ParseTimeInput($"\u0663:\u0663\u0660 {pm}", "ar-EG"));
        Assert.Equal("15:30", DateTimePicker.ParseTimeInput("3:30 pm", "ar-EG")); // am/pm stays accepted everywhere
    }

    [Fact]
    public async Task Section_7_93_In_A_Right_To_Left_Layout_ArrowLeft_Moves_To_The_Next_Day()
    {
        var cut = Render(p => p
            .Add(x => x.Value, "2026-03-15")
            .AddUnmatched("dir", "rtl"));
        await OpenAsync(cut);
        var grid = cut.Find("table.date-time-picker-calendar");
        await grid.KeyDownAsync(new KeyboardEventArgs { Key = "ArrowLeft" });
        Assert.Equal("2026-03-16", CursorDate(cut));
        await grid.KeyDownAsync(new KeyboardEventArgs { Key = "ArrowRight" });
        Assert.Equal("2026-03-15", CursorDate(cut));
    }

    [Fact]
    public async Task Section_7_93_A_Right_To_Left_Locale_Swaps_The_Arrows_Without_A_Dir_Attribute()
    {
        var cut = Render(p => p.Add(x => x.Value, "2026-03-15"), locale: "ar-EG");
        await OpenAsync(cut);
        await cut.Find("table.date-time-picker-calendar").KeyDownAsync(new KeyboardEventArgs { Key = "ArrowLeft" });
        Assert.Equal("2026-03-16", CursorDate(cut));
    }

    [Fact]
    public async Task ReadOnly_Discards_The_Rejected_Draft_And_Blocks_Late_Day_And_Zone_Changes()
    {
        var changed = 0;
        var cut = Render(p => p.Add(x => x.Value, "2026-03-01")
            .Add(x => x.TimeZone, "Europe/London").Add(x => x.OnChange, _ => changed++)
            .Add(x => x.TimeZoneChanged, _ => changed++), labels: Labels with { TimeZone = "Zone" });
        Field(cut).Input("31/02/2026");
        Field(cut).Blur();
        Assert.Equal((null, null), Sent(cut));
        cut.SetParametersAndRender(p => p.Add(x => x.ReadOnly, true));
        Assert.Equal("", cut.Instance.ValidityMessage);
        Assert.False(Field(cut).HasAttribute("aria-invalid"));
        Assert.Equal(("2026-03-01", "Europe/London"), Sent(cut));
        cut.SetParametersAndRender(p => p.Add(x => x.ReadOnly, false));
        await OpenAsync(cut);
        cut.SetParametersAndRender(p => p.Add(x => x.ReadOnly, true));
        await Day(cut, "2026-03-15").ClickAsync(new MouseEventArgs());
        cut.Find(".date-time-picker-time-zone-select").Change("Asia/Tokyo");
        Assert.Equal(("2026-03-01", "Europe/London"), Sent(cut));
        Assert.Equal(0, changed);
    }

    [Theory]
    [InlineData(true)]
    [InlineData(false)]
    public async Task A_Lock_Closes_The_Open_Dialog_And_Rejects_Late_Actions(bool disabled)
    {
        string? changed = null;
        var cut = Render(p => p.Add(x => x.Value, "2026-03-01")
            .Add(x => x.ConfirmOnSelect, false)
            .Add(x => x.OnChange, value => changed = value), labels: Labels with { Clear = "Clear" });
        await OpenAsync(cut);
        await Day(cut, "2026-03-15").ClickAsync(new MouseEventArgs());
        Assert.False(Dialog(cut).HasAttribute("hidden"));
        cut.SetParametersAndRender(p => p.Add(x => x.Disabled, disabled).Add(x => x.ReadOnly, !disabled));
        Assert.True(Dialog(cut).HasAttribute("hidden"));
        await cut.Find(".date-time-picker-confirm").ClickAsync(new MouseEventArgs());
        await cut.Find(".date-time-picker-clear").ClickAsync(new MouseEventArgs());
        Assert.Null(changed);
        Assert.Equal(disabled, Hidden(cut).HasAttribute("disabled"));
        Assert.Equal("2026-03-01", Hidden(cut).GetAttribute("value"));
        cut.SetParametersAndRender(p => p.Add(x => x.Disabled, false).Add(x => x.ReadOnly, false));
        await OpenAsync(cut);
        await cut.Find(".date-time-picker-confirm").ClickAsync(new MouseEventArgs());
        Assert.Null(changed);
    }

    [Fact]
    public void Section_7_94_A_Disabled_Picker_Submits_Nothing_Neither_Its_Date_Nor_Its_TimeZone_ReadOnly_Still_Submits()
    {
        // tasks.md P72-T3: the hidden inputs carry the disabled state, so the form leaves them out.
        string[] Submitted(IRenderedComponent<DateTimePicker> c) => c.FindAll("input[type='hidden'][name]")
            .Where(i => !i.HasAttribute("disabled"))
            .Select(i => $"{i.GetAttribute("name")}={i.GetAttribute("value")}")
            .ToArray();
        string[] both = ["date-time=2026-12-07", "date-time-time-zone=Europe/London"];
        var cut = Render(p => p.Add(x => x.Value, "2026-12-07").Add(x => x.TimeZone, "Europe/London"), labels: Labels with { TimeZone = "Zone" });
        Assert.Equal(both, Submitted(cut));
        cut.SetParametersAndRender(p => p.Add(x => x.Disabled, true));
        Assert.Empty(Submitted(cut));
        cut.SetParametersAndRender(p => p.Add(x => x.Disabled, false));
        Assert.Equal(both, Submitted(cut));
        cut.SetParametersAndRender(p => p.Add(x => x.ReadOnly, true));
        Assert.Equal(both, Submitted(cut));
    }

    [Fact]
    public async Task Section_7_95_A_Rejected_Typed_Edit_Fails_Native_Validation_Until_Escape_Or_A_Correction_Clears_It()
    {
        // tasks.md P72-T1: the field's custom validity is set from the rejected edit, so the form will not submit.
        var cut = Render(p => p.Add(x => x.Value, "2026-12-07"));
        string Validity() => cut.Instance.ValidityMessage;
        bool Sent(string message) => JSInterop.Invocations.Any(i => i.Identifier == "eval"
            && i.Arguments.Count > 0 && i.Arguments[0] is string s && s.Contains("setCustomValidity")
            && s.Contains(System.Text.Json.JsonSerializer.Serialize(message)));
        Assert.Equal("", Validity());
        await Field(cut).InputAsync(new ChangeEventArgs { Value = "31/02/2026" });
        await Field(cut).BlurAsync(new FocusEventArgs());
        Assert.NotEqual("", Validity());
        Assert.True(Sent(Validity()));
        await Field(cut).KeyDownAsync(new KeyboardEventArgs { Key = "Escape" });
        Assert.Equal("", Validity());
        await Field(cut).InputAsync(new ChangeEventArgs { Value = "32/01/2026" });
        await Field(cut).BlurAsync(new FocusEventArgs());
        Assert.NotEqual("", Validity());
        await Field(cut).InputAsync(new ChangeEventArgs { Value = "08/12/2026" });
        await Field(cut).BlurAsync(new FocusEventArgs());
        Assert.Equal("", Validity());
        Assert.Contains(JSInterop.Invocations, i => i.Identifier == "eval" && i.Arguments[0] is string s && s.EndsWith("setCustomValidity(\"\")"));
    }

    [Theory]
    [InlineData("15/03/2e3", null)]
    [InlineData("15/03/20260", null)]
    [InlineData("15/03/0099", "0099-03-15")]
    [InlineData("15/03/69", "2069-03-15")]
    [InlineData("15/03/70", "1970-03-15")]
    [InlineData("015/03/2026", null)]
    [InlineData("15/+3/2026", null)]
    [InlineData("15/03/0000", null)]
    [InlineData("15/03/2026", "2026-03-15")]
    public void Section_7_96_Years_Are_Checked_As_Written(string text, string? expected)
    {
        // tasks.md P72-T5: 2e3 and a five-digit year are rejected, 0099 is the year 99, only two digits pivot.
        Assert.Equal(expected, DateTimePicker.ParseDateInput(text, "en-GB"));
    }

    [Fact]
    public void Section_7_97_The_Picker_Reads_Back_Its_Own_Display_Text_Over_The_Label_Pack_Locales()
    {
        // tasks.md P72-T6: every label-pack locale parses the display it is shown (dd MMM yyyy in that culture).
        var locales = new[] { "ar-001", "bg-001", "bh-001", "bn-001", "cs-001", "cy-001", "da-001", "de-001", "el-001", "en-001", "es-001", "et-001", "eu-001", "fa-001", "fi-001", "fr-001", "ga-001", "gd-001", "gu-001", "ha-001", "he-001", "hi-001", "hr-001", "hu-001", "id-001", "is-001", "it-001", "ja-001", "jv-001", "km-001", "kn-001", "ko-001", "kw-001", "lb-001", "lo-001", "lt-001", "lv-001", "mr-001", "ms-001", "mt-001", "nb-001", "nl-001", "pa-001", "pcm-001", "pl-001", "pt-001", "ro-001", "ru-001", "sco-001", "sk-001", "sl-001", "sv-001", "sw-001", "ta-001", "te-001", "th-001", "tl-001", "tr-001", "uk-001", "ur-001", "vi-001", "wuu-001", "yue-001", "zh-001" };
        foreach (var locale in locales)
        {
            var culture = DateTimePicker.Gregorian(locale);
            for (var month = 1; month <= 12; month++)
            {
                var iso = $"2026-{month:00}-07";
                var shown = new DateOnly(2026, month, 7).ToString("dd MMM yyyy", culture);
                Assert.Equal((locale, shown, iso), (locale, shown, DateTimePicker.ParseDateInput(shown, locale)));
            }
        }
        // Myanmar's marks are part of its letters: June is not January.
        Assert.Equal("2026-06-07", DateTimePicker.ParseDateInput("07 ဇွန် 2026", "my-MM"));
    }

    [Fact]
    public async Task Section_7_97_The_Picker_Reads_Back_Its_Own_Display_Text_Dec_08_2026_In_En_US_Commits()
    {
        string? changed = null;
        var cut = Render(p => p
            .Add(x => x.Value, "2026-12-07")
            .Add(x => x.OnChange, v => changed = v), locale: "en-US");
        var shown = Field(cut).GetAttribute("value");
        Assert.Equal("07 Dec 2026", shown);
        await Field(cut).InputAsync(new ChangeEventArgs { Value = "Dec 08, 2026" });
        await Field(cut).KeyDownAsync(new KeyboardEventArgs { Key = "Enter" });
        Assert.Equal("2026-12-08", changed);
    }

    [Theory]
    [InlineData("2026-12-07 4:30 PM", "en-US", "2026-12-07T16:30")]
    [InlineData("2026-12-07 4:30 pm", "en-GB", "2026-12-07T16:30")]
    [InlineData("2026-12-07T16:30", "en-GB", "2026-12-07T16:30")]
    [InlineData("2026-12-07 12:00 AM", "en-US", "2026-12-07T00:00")]
    [InlineData("2026-12-07 12:00 PM", "en-US", "2026-12-07T12:00")]
    [InlineData("07 Dec 2026 4:30 PM", "en-US", "2026-12-07T16:30")]
    [InlineData("Dec 07, 2026, 4:30 PM", "en-US", "2026-12-07T16:30")]
    [InlineData("07/12/2026 09:15", "en-GB", "2026-12-07T09:15")]
    [InlineData("2026-12-07", "en-GB", null)]
    [InlineData("4:30 PM", "en-US", null)]
    [InlineData("2026-12-07 13:00 PM", "en-US", null)]
    public void Section_7_98_Datetime_Text_Keeps_A_Separate_Am_Pm_A_Literal_T_Noon_And_Midnight(string text, string locale, string? expected)
    {
        // tasks.md P72-T7.
        Assert.Equal(expected, DateTimePicker.ParseDateTimeInput(text, locale));
    }

    // =================================================================
    // The limits (§7.99, §7.100; tasks.md P97-T1).
    // =================================================================

    private static Task GridKeyAsync(IRenderedComponent<DateTimePicker> cut, string key, bool shift = false)
        => cut.Find("table.date-time-picker-calendar").KeyDownAsync(new KeyboardEventArgs { Key = key, ShiftKey = shift });

    [Theory]
    [InlineData("PageDown", false, "2026-03-25", "ArrowLeft", "2026-03-24")]
    [InlineData("PageDown", true, "2026-03-25", "ArrowLeft", "2026-03-24")]
    [InlineData("PageUp", false, "2026-03-10", "ArrowRight", "2026-03-11")]
    [InlineData("PageUp", true, "2026-03-10", "ArrowRight", "2026-03-11")]
    public async Task Section_7_99_A_Key_Past_A_Limit_Lands_On_It_And_The_Next_Key_Still_Moves(
        string page, bool shift, string limit, string arrow, string after)
    {
        var cut = Render(p => p.Add(x => x.Value, "2026-03-18").Add(x => x.Min, "2026-03-10").Add(x => x.Max, "2026-03-25"));
        await OpenAsync(cut);
        await GridKeyAsync(cut, page, shift);
        Assert.Equal(limit, CursorDate(cut));
        await GridKeyAsync(cut, arrow);
        Assert.Equal(after, CursorDate(cut));
    }

    [Theory]
    [InlineData("2026-06-18", "ArrowLeft", "2026-03-25")]
    [InlineData("2025-06-18", "ArrowRight", "2026-03-10")]
    public async Task Section_7_99_A_Value_Outside_The_Limits_Does_Not_Strand_The_Keyboard(string value, string key, string limit)
    {
        var cut = Render(p => p.Add(x => x.Value, value).Add(x => x.Min, "2026-03-10").Add(x => x.Max, "2026-03-25"));
        await OpenAsync(cut);
        await GridKeyAsync(cut, key);
        Assert.Equal(limit, CursorDate(cut));
    }

    [Fact]
    public async Task Section_7_99_The_Limits_Hold_In_The_Persian_Calendar()
    {
        var cut = Render(p => p.Add(x => x.Value, "2026-03-22").Add(x => x.CalendarId, "persian").Add(x => x.Max, "2026-03-25"));
        await OpenAsync(cut);
        await GridKeyAsync(cut, "PageDown");
        Assert.Equal("2026-03-25", CursorDate(cut));
        await GridKeyAsync(cut, "ArrowLeft");
        Assert.Equal("2026-03-24", CursorDate(cut));
    }

    [Fact]
    public async Task Section_7_100_A_Step_Button_At_Its_Limit_Is_AriaDisabled_And_Moves_Nothing()
    {
        var cut = Render(p => p.Add(x => x.Value, "2026-03-25").Add(x => x.Min, "2025-01-10").Add(x => x.Max, "2026-03-25"));
        await OpenAsync(cut);
        foreach (var step in new[] { "next-day", "next-week", "next-month", "next-year" })
        {
            var button = cut.Find($".date-time-picker-{step}");
            Assert.Equal((step, "true"), (step, button.GetAttribute("aria-disabled")));
            Assert.False(button.HasAttribute("disabled"));
            await button.ClickAsync(new MouseEventArgs());
            Assert.Equal((step, "2026-03-25"), (step, CursorDate(cut)));
        }
        foreach (var step in new[] { "previous-day", "previous-week", "previous-month", "previous-year" })
            Assert.False(cut.Find($".date-time-picker-{step}").HasAttribute("aria-disabled"), step);
        // A year step stops at the limit: 25 March 2025, then 10 January 2025.
        await cut.Find(".date-time-picker-previous-year").ClickAsync(new MouseEventArgs());
        Assert.Equal("2025-03-25", CursorDate(cut));
        await cut.Find(".date-time-picker-previous-year").ClickAsync(new MouseEventArgs());
        Assert.Equal("2025-01-10", CursorDate(cut));
        Assert.Equal("true", cut.Find(".date-time-picker-previous-month").GetAttribute("aria-disabled"));
    }

    [Fact]
    public async Task Section_7_99_A_Limit_Is_Announced_Once_Reached_And_Cleared_By_The_Next_Move_Inside()
    {
        var cut = Render(p => p.Add(x => x.Value, "2026-03-18").Add(x => x.Max, "2026-03-25"), labels: JumpLabels);
        await OpenAsync(cut);
        string Limit() => cut.Find(".date-time-picker-dialog .date-time-picker-limit[role='status']").TextContent;
        Assert.Equal("", Limit());
        await GridKeyAsync(cut, "PageDown");
        Assert.Equal("max 2026-03-25", Limit());
        await GridKeyAsync(cut, "ArrowLeft");
        Assert.Equal("", Limit());
        await cut.Find(".date-time-picker-next-month").ClickAsync(new MouseEventArgs());
        Assert.Equal("max 2026-03-25", Limit());
        Assert.Empty(Render().FindAll(".date-time-picker-limit"));
    }

    private static readonly DateTimePickerLabels JumpLabels = Labels with
    {
        Week = "Wk",
        Month = "Month",
        Year = "Year",
        WeekNumber = week => $"Week {week}",
        RangeLimit = (limit, date) => $"{limit} {date}",
    };

    [Fact]
    public async Task Section_7_101_Today_Is_The_Consumers_Marked_Day_Opening_Month_And_Shortcuts()
    {
        var cut = Render(p => p
            .Add(x => x.Today, "2026-04-02")
            .Add(x => x.Mode, DateTimeMode.DateTime)
            .Add(x => x.Shortcuts, new[] { new DateTimeShortcut { Id = "tomorrow", Label = "Tomorrow", Days = 1 } }), labels: TimeLabels);
        await OpenAsync(cut);
        Assert.Equal("2026-04-02", cut.Find("[aria-current='date']").GetAttribute("data-date"));
        Assert.Equal("2026-04-02", CursorDate(cut));
        await cut.Find(".date-time-picker-shortcut").ClickAsync(new MouseEventArgs());
        Assert.Equal("2026-04-03", cut.Find("[data-selected]").GetAttribute("data-date"));
    }

    [Fact]
    public async Task Section_7_102_FirstDayOfWeek_Seven_And_Zero_Draw_The_Same_Grid()
    {
        async Task<string[]> GridAsync(int first)
        {
            var cut = Render(p => p.Add(x => x.Value, "2026-03-18").Add(x => x.FirstDayOfWeek, first));
            await OpenAsync(cut);
            return Days(cut).Select(d => d.GetAttribute("data-date")!).ToArray();
        }
        var seven = await GridAsync(7);
        Assert.Equal("2026-03-01", seven[0]);
        Assert.Equal(await GridAsync(0), seven);
    }

    [Theory]
    [InlineData(7)]
    [InlineData(1)]
    [InlineData(6)]
    public async Task Section_7_103_A_Week_Number_Is_Named_And_The_Rows_Thursday_Decides_It(int first)
    {
        var cut = Render(p => p.Add(x => x.Value, "2026-03-18").Add(x => x.FirstDayOfWeek, first).Add(x => x.ShowWeekNumbers, true), labels: JumpLabels);
        await OpenAsync(cut);
        // Thursday 19 March 2026 is in ISO week 12.
        var row = Day(cut, "2026-03-19").Closest("tr")!.QuerySelector("th.date-time-picker-week")!;
        Assert.Equal(("12", "Week 12"), (row.TextContent, row.GetAttribute("aria-label")));
    }

    private static IHtmlSelectElement Select(IRenderedComponent<DateTimePicker> cut, string unit)
        => (IHtmlSelectElement)cut.Find($"select.date-time-picker-{unit}-select");

    private static string Shown(IRenderedComponent<DateTimePicker> cut, string unit)
        => Select(cut, unit).Options.Single(o => o.Value == Select(cut, unit).GetAttribute("value")).TextContent;

    private static Task PickAsync(IRenderedComponent<DateTimePicker> cut, string unit, string text)
        => Select(cut, unit).ChangeAsync(new ChangeEventArgs { Value = Select(cut, unit).Options.Single(o => o.TextContent == text).Value });

    [Fact]
    public async Task Section_7_104_The_Month_And_Year_Selects_Are_OptIn_And_Go_Straight_To_Another_Month()
    {
        Assert.Empty(Render().FindAll(".date-time-picker-month-year"));
        var cut = Render(p => p.Add(x => x.Value, "2026-03-18"), labels: JumpLabels);
        Assert.Empty(Select(cut, "year").Options);
        await OpenAsync(cut);
        Assert.Equal(("March", "2026"), (Shown(cut, "month"), Shown(cut, "year")));
        Assert.Equal((12, 201), (Select(cut, "month").Options.Length, Select(cut, "year").Options.Length));
        Assert.Equal("Month", cut.Find($"label[for='{Select(cut, "month").Id}']").TextContent);
        await PickAsync(cut, "year", "1984");
        await PickAsync(cut, "month", "February");
        Assert.Equal(("February", "1984", "1984-02-18"), (Shown(cut, "month"), Shown(cut, "year"), CursorDate(cut)));
        // Moving the grid chooses no day.
        Assert.Empty(cut.FindAll("[data-selected]"));
        Assert.Equal("2026-03-18", Hidden(cut).GetAttribute("value"));
    }

    [Fact]
    public async Task Section_7_105_The_Selects_Stay_Within_Min_And_Max()
    {
        var cut = Render(p => p.Add(x => x.Value, "2025-06-18").Add(x => x.Min, "2024-11-10").Add(x => x.Max, "2026-03-25"), labels: JumpLabels);
        await OpenAsync(cut);
        Assert.Equal(new[] { "2024", "2025", "2026" }, Select(cut, "year").Options.Select(o => o.TextContent));
        await PickAsync(cut, "year", "2026");
        Assert.Equal(("2026-03-25", "March"), (CursorDate(cut), Shown(cut, "month")));
        Assert.Equal(new[] { "January", "February", "March" }, Select(cut, "month").Options.Where(o => !o.IsDisabled).Select(o => o.TextContent));
        await PickAsync(cut, "year", "2024");
        Assert.Equal(new[] { "November", "December" }, Select(cut, "month").Options.Where(o => !o.IsDisabled).Select(o => o.TextContent));
    }

    [Fact]
    public async Task Section_7_106_The_Selects_Follow_The_Hebrew_Calendar_And_Its_Leap_Years()
    {
        // 1 Nisan 5784 (9 April 2024), in a leap year: month 8 of 13.
        var cut = Render(p => p.Add(x => x.Value, "2024-04-09").Add(x => x.CalendarId, "hebrew"), locale: "he-IL", labels: JumpLabels);
        await OpenAsync(cut);
        Assert.Equal(13, Select(cut, "month").Options.Length);
        var nisan = Shown(cut, "month");
        var next = Select(cut, "year").Options.SkipWhile(o => o.Value != Select(cut, "year").GetAttribute("value")).ElementAt(1);
        await Select(cut, "year").ChangeAsync(new ChangeEventArgs { Value = next.Value });
        // 1 Nisan 5785 is 30 March 2025, month 7 of 12.
        Assert.Equal((12, nisan, "2025-03-30"), (Select(cut, "month").Options.Length, Shown(cut, "month"), CursorDate(cut)));
    }

    [Fact]
    public async Task Section_7_106_The_Year_Select_Ends_Where_The_Calendar_Does()
    {
        var cut = Render(p => p.Add(x => x.Value, "2026-03-18").Add(x => x.CalendarId, "islamic-umalqura"), locale: "ar-SA", labels: JumpLabels);
        await OpenAsync(cut);
        foreach (var end in new[] { Select(cut, "year").Options.First().Value, Select(cut, "year").Options.Last().Value })
        {
            await Select(cut, "year").ChangeAsync(new ChangeEventArgs { Value = end });
            Assert.Equal(end, Select(cut, "year").GetAttribute("value"));
        }
    }

    [Fact]
    public async Task Section_7_107_Focus_Moving_Inside_The_Picker_Does_Not_Close_The_Dialog_And_Leaving_It_Does()
    {
        var left = JSInterop.Setup<bool>("eval", i => i.Arguments[0] is string s && s.Contains("root.contains(document.activeElement)"));
        left.SetResult(false);
        var cut = Render(p => p.Add(x => x.Value, "2026-03-18"));
        await OpenAsync(cut);
        await Root(cut).TriggerEventAsync("onfocusout", new FocusEventArgs());
        Assert.False(Dialog(cut).HasAttribute("hidden"));
        left.SetResult(true);
        await Root(cut).TriggerEventAsync("onfocusout", new FocusEventArgs());
        Assert.True(Dialog(cut).HasAttribute("hidden"));
    }

    [Fact]
    public async Task Section_7_109_Every_Tab_Is_Moved_By_The_Trap_Not_Only_Those_At_The_Two_Ends()
    {
        // bUnit has no focus model, so the script is pinned here and its behaviour is checked in browsers.
        var cut = Render(p => p.Add(x => x.Value, "2026-03-18"));
        await OpenAsync(cut);
        var script = JSInterop.Invocations["eval"].Select(i => i.Arguments[0] as string).First(s => s!.Contains("__lilyDateTimePickerTrap"))!;
        Assert.Contains("e.defaultPrevented||e.isComposing||e.keyCode===229||e.altKey||e.ctrlKey||e.metaKey", script);
        Assert.Contains("e.preventDefault();var n=focusable.length", script);
        Assert.Contains("if(document.activeElement===focusable[index])return;", script);
        Assert.DoesNotContain("active===last", script);
    }

    /// <summary>What a form would send for the picker now: the date, then the time zone; null when its input is disabled.</summary>
    private static (string? Date, string? Zone) Sent(IRenderedComponent<DateTimePicker> cut)
    {
        var inputs = cut.FindAll("input[type='hidden']");
        string? Value(int i) => i < inputs.Count && !inputs[i].HasAttribute("disabled") ? inputs[i].GetAttribute("value") ?? "" : null;
        return (Value(0), Value(1));
    }

    private static IElement ConfirmButton(IRenderedComponent<DateTimePicker> cut) => cut.Find("button.date-time-picker-confirm");

    [Fact]
    public void Section_7_110_Changing_a_limit_rechecks_the_date_and_zone_before_and_after_blur()
    {
        var changed = 0;
        var cut = Render(p => p.Add(x => x.Value, "2026-03-01").Add(x => x.Max, "2026-03-31")
            .Add(x => x.TimeZone, "Europe/London").Add(x => x.OnChange, _ => changed++),
            labels: Labels with { TimeZone = "Time zone" });
        Field(cut).Input("15/03/2026");
        Assert.Equal(("2026-03-15", "Europe/London"), Sent(cut));
        cut.SetParametersAndRender(p => p.Add(x => x.Max, "2026-03-10"));
        Assert.Equal((null, null), Sent(cut));
        Assert.NotEmpty(cut.Instance.ValidityMessage);
        Assert.False(Field(cut).HasAttribute("aria-invalid"));
        Field(cut).Blur();
        Assert.Equal("true", Field(cut).GetAttribute("aria-invalid"));
        Assert.Equal((null, null), Sent(cut));
        cut.SetParametersAndRender(p => p.Add(x => x.Max, "2026-03-31"));
        Assert.False(Field(cut).HasAttribute("aria-invalid"));
        Assert.Equal("", cut.Instance.ValidityMessage);
        Assert.Equal(("2026-03-15", "Europe/London"), Sent(cut));
        Assert.Equal(0, changed);
    }

    [Fact]
    public void Section_7_110_Blur_rechecks_a_veto_even_when_the_callback_identity_is_unchanged()
    {
        var refused = false;
        var cut = Render(p => p.Add(x => x.Value, "2026-03-01")
            .Add(x => x.IsDateDisabled, day => refused && day == "2026-03-15"));
        Field(cut).Input("15/03/2026");
        Assert.Equal(("2026-03-15", null), Sent(cut));
        refused = true;
        Field(cut).Blur();
        Assert.Equal((null, null), Sent(cut));
        Assert.NotEmpty(cut.Instance.ValidityMessage);
        Assert.Equal("true", Field(cut).GetAttribute("aria-invalid"));
    }

    [Fact]
    public async Task Section_7_110_A_Form_Gets_A_Date_As_It_Is_Typed_And_Nothing_For_One_That_Is_Refused()
    {
        var changed = 0;
        var cut = Render(p => p.Add(x => x.Value, "2026-12-07").Add(x => x.TimeZone, "Europe/London").Add(x => x.OnChange, _ => changed++),
            labels: Labels with { TimeZone = "Time zone" });
        Assert.Equal(("2026-12-07", "Europe/London"), Sent(cut));
        Field(cut).Input("08/12/2026");
        Assert.Equal(("2026-12-08", "Europe/London"), Sent(cut));
        Field(cut).Input("31/02/2026");
        Assert.Equal((null, null), Sent(cut));
        Assert.Equal("31/02/2026", cut.Instance.ValidityMessage);
        // Not marked yet: the person is still typing.
        Assert.False(Field(cut).HasAttribute("aria-invalid"));
        Field(cut).Input("");
        Assert.Equal(("", "Europe/London"), Sent(cut));
        Assert.Equal("", cut.Instance.ValidityMessage);
        Field(cut).Input("31/02/2026");
        await Field(cut).KeyDownAsync(new KeyboardEventArgs { Key = "Escape" });
        Assert.Equal(("2026-12-07", "Europe/London"), Sent(cut));
        Assert.Equal("", cut.Instance.ValidityMessage);
        Assert.Equal(0, changed);
    }

    [Fact]
    public async Task Section_7_111_With_Every_Day_Blocked_Confirm_Says_So_And_Commits_Nothing()
    {
        var changed = 0;
        var cut = Render(p => p.Add(x => x.IsDateDisabled, _ => true).Add(x => x.OnChange, _ => changed++));
        await OpenAsync(cut);
        Assert.Equal("2026-03-15", CursorDate(cut));
        Assert.Equal("true", ConfirmButton(cut).GetAttribute("aria-disabled"));
        await ConfirmButton(cut).ClickAsync(new MouseEventArgs());
        Assert.Equal(0, changed);
        Assert.Equal("", Sent(cut).Date);
        Assert.False(Dialog(cut).HasAttribute("hidden"));
    }

    [Theory]
    [InlineData("2028-01-10", null, "2028-01-10")]
    [InlineData(null, "2020-01-10", "2020-01-10")]
    public async Task Section_7_111_A_Limit_More_Than_A_Year_Away_Is_The_Day_Offered(string? min, string? max, string offered)
    {
        string? changed = null;
        var cut = Render(p => p.Add(x => x.Min, min).Add(x => x.Max, max).Add(x => x.OnChange, v => changed = v));
        await OpenAsync(cut);
        Assert.Equal(offered, CursorDate(cut));
        Assert.False(ConfirmButton(cut).HasAttribute("aria-disabled"));
        await ConfirmButton(cut).ClickAsync(new MouseEventArgs());
        Assert.Equal(offered, changed);
    }

    [Fact]
    public async Task Section_7_111_A_Day_Blocked_Since_It_Was_Chosen_Is_Refused_And_The_Committed_Value_Stays()
    {
        var changed = 0;
        var blocked = false;
        var cut = Render(p => p.Add(x => x.Value, "2026-03-10").Add(x => x.ConfirmOnSelect, false)
            .Add(x => x.IsDateDisabled, _ => blocked).Add(x => x.OnChange, _ => changed++));
        await OpenAsync(cut);
        await Day(cut, "2026-03-12").ClickAsync(new MouseEventArgs());
        blocked = true;
        await ConfirmButton(cut).ClickAsync(new MouseEventArgs());
        Assert.False(Dialog(cut).HasAttribute("hidden"));
        Assert.Equal("2026-03-10", Sent(cut).Date);
        await Trigger(cut).ClickAsync(new MouseEventArgs());
        await OpenAsync(cut);
        Assert.False(ConfirmButton(cut).HasAttribute("aria-disabled"));
        await ConfirmButton(cut).ClickAsync(new MouseEventArgs());
        Assert.True(Dialog(cut).HasAttribute("hidden"));
        Assert.Equal(0, changed);
    }

    [Fact]
    public async Task Section_7_111_A_Blocked_Day_Does_Not_Stop_A_Time()
    {
        string? changed = null;
        var cut = Render(p => p.Add(x => x.Mode, DateTimeMode.Time).Add(x => x.IsDateDisabled, _ => true).Add(x => x.OnChange, v => changed = v), labels: TimeLabels);
        await OpenAsync(cut);
        await ConfirmButton(cut).ClickAsync(new MouseEventArgs());
        Assert.Equal("10:30", changed);
    }

    [Fact]
    public async Task Section_7_112_Keys_Pressed_While_An_Input_Method_Composes_Are_Left_To_It()
    {
        var changed = new List<string>();
        var cut = Render(p => p.Add(x => x.Value, "2026-12-07").Add(x => x.OnChange, v => changed.Add(v)));
        Field(cut).Input("08/12/2026");
        await Field(cut).KeyDownAsync(new KeyboardEventArgs { Key = "Enter", IsComposing = true });
        await Field(cut).KeyDownAsync(new KeyboardEventArgs { Key = "Escape", IsComposing = true });
        await Field(cut).KeyDownAsync(new KeyboardEventArgs { Key = "Enter", CtrlKey = true });
        await Field(cut).KeyDownAsync(new KeyboardEventArgs { Key = "Escape", AltKey = true });
        await Field(cut).KeyDownAsync(new KeyboardEventArgs { Key = "ArrowDown", AltKey = true, MetaKey = true });
        Assert.True(Dialog(cut).HasAttribute("hidden"));
        Assert.Empty(changed);
        Assert.Equal("08/12/2026", Field(cut).GetAttribute("value"));
        await Field(cut).KeyDownAsync(new KeyboardEventArgs { Key = "Enter" });
        Assert.Equal(["2026-12-08"], changed);
    }

    [Theory]
    [InlineData(true, false, false, false)]
    [InlineData(false, true, false, false)]
    [InlineData(false, false, true, false)]
    [InlineData(false, false, false, true)]
    public async Task GridAndDialogLeaveBrowserAndCompositionKeysAlone(bool alt, bool ctrl, bool meta, bool composing)
    {
        var cut = await OpenAtAsync();
        var grid = cut.Find("table.date-time-picker-calendar");
        KeyboardEventArgs Key(string key) => new() { Key = key, AltKey = alt, CtrlKey = ctrl, MetaKey = meta, IsComposing = composing };
        foreach (var key in new[] { "ArrowLeft", "Home", "PageDown", "Enter", " " })
        {
            await grid.KeyDownAsync(Key(key));
            Assert.Equal("2026-03-15", CursorDate(cut));
        }
        await Dialog(cut).KeyDownAsync(Key("Escape"));
        Assert.False(Dialog(cut).HasAttribute("hidden"));
        await grid.KeyDownAsync(new KeyboardEventArgs { Key = "ArrowRight" });
        Assert.Equal("2026-03-16", CursorDate(cut));
    }
}
