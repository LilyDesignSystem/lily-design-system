using System.Globalization;
// GridModules tests — the C# port of the canonical Svelte shared/ test vectors (search-text, typeahead, edit-history, grid-navigation, direction).

using System.Linq;
using LilyDesignSystem.Blazor.Helpers;
using Xunit;

namespace LilyDesignSystem.Blazor.Helpers.Tests;

public class GridModulesTests
{
    [Fact]
    public void Search_every_term_must_appear_in_any_order_ignoring_case_and_diacritics()
    {
        Assert.True(SearchText.Matches("Café menu", "MENU cafe"));
        Assert.False(SearchText.Matches("Café menu", "cafe tea"));
        Assert.True(SearchText.Matches("anything", "   "));
        Assert.True(SearchText.Matches("anything", null));
    }

    [Fact]
    public void Search_highlight_marks_matching_runs_and_leaves_others()
    {
        var segments = SearchText.Highlight("Design login page", "login");
        Assert.Equal(new[] { "Design ", "login", " page" }, segments.Select(s => s.Text));
        Assert.Equal(new[] { false, true, false }, segments.Select(s => s.Match));
        Assert.Single(SearchText.Highlight("abc", ""));
        var accented = SearchText.Highlight("Café", "cafe");
        Assert.Single(accented);
        Assert.True(accented[0].Match);
    }

    [Fact]
    public void Typeahead_prefix_grows_within_the_pause_then_resets()
    {
        var a = Typeahead.Next(new Typeahead.State("", 0), "d", 100);
        var b = Typeahead.Next(a, "e", 400);
        Assert.Equal("de", b.Prefix);
        Assert.Equal("x", Typeahead.Next(b, "x", 400 + Typeahead.ResetMs + 1).Prefix);
        Assert.True(Typeahead.IsKey("a"));
        Assert.False(Typeahead.IsKey(" "));
        Assert.False(Typeahead.IsKey("a", ctrl: true));
        Assert.False(Typeahead.IsKey("Enter"));
    }

    [Fact]
    public void Typeahead_finds_the_next_label_wrapping_and_cycling_a_repeated_letter()
    {
        var labels = new[] { "Alpha", "Beta", "Bravo", "Delta" };
        Assert.Equal(1, Typeahead.FindMatch(labels, 0, "b"));
        Assert.Equal(2, Typeahead.FindMatch(labels, 1, "b"));
        Assert.Equal(1, Typeahead.FindMatch(labels, 2, "b"));
        Assert.Equal(2, Typeahead.FindMatch(labels, 1, "br"));
        Assert.Equal(2, Typeahead.FindMatch(labels, 1, "bb"));
        Assert.Equal(-1, Typeahead.FindMatch(labels, 0, "z"));
    }

    [Fact]
    public void History_records_undoes_and_redoes_and_a_new_edit_ends_the_redo_chain()
    {
        var h = EditHistory.Empty.Record(new("r1", "c", 2, 1)).Record(new("r1", "c", 3, 2));
        var (afterUndo, undone) = h.UndoStep();
        Assert.Equal(3, undone!.Value);
        var (afterRedo, redone) = afterUndo.RedoStep();
        Assert.Equal(3, redone!.Value);
        Assert.Empty(afterRedo.Redo);
        var branched = afterUndo.Record(new("r1", "c", 9, 2));
        Assert.Empty(branched.Redo);
        Assert.Null(EditHistory.Empty.UndoStep().Record);
        Assert.Null(EditHistory.Empty.RedoStep().Record);
    }

    [Fact]
    public void History_keeps_only_the_latest_limit_steps()
    {
        var h = EditHistory.Empty;
        for (var i = 0; i < 5; i++) h = h.Record(new("r", "c", i + 1, i), limit: 3);
        Assert.Equal(new object?[] { 3, 4, 5 }, h.Undo.Select(r => r.Value));
    }

    [Theory]
    [InlineData("z", true, false, false, false, "undo")]
    [InlineData("Z", true, false, true, false, "redo")]
    [InlineData("y", true, false, false, false, "redo")]
    [InlineData("z", false, true, false, false, "undo")]
    [InlineData("y", true, false, true, false, null)]
    [InlineData("z", false, false, false, false, null)]
    [InlineData("z", true, false, false, true, null)]
    public void History_key_actions(string key, bool ctrl, bool meta, bool shift, bool alt, string? expected)
        => Assert.Equal(expected, EditHistory.KeyAction(key, ctrl, meta, shift, alt));

    private static readonly GridNavigation Nav = new(FirstRow: -1, LastRow: 20, LastCol: 5, PageStep: 10);

    [Fact]
    public void Move_arrows_clamp_and_page_keys_step()
    {
        Assert.Equal(new GridPosition(3, 2), GridMotion.Move("ArrowRight", false, new(3, 1), Nav));
        Assert.Equal(new GridPosition(3, 0), GridMotion.Move("ArrowLeft", false, new(3, 0), Nav));
        Assert.Equal(new GridPosition(13, 1), GridMotion.Move("PageDown", false, new(3, 1), Nav));
        Assert.Equal(new GridPosition(20, 1), GridMotion.Move("PageDown", false, new(15, 1), Nav));
        Assert.Equal(new GridPosition(-1, 1), GridMotion.Move("PageUp", false, new(3, 1), Nav));
        Assert.Null(GridMotion.Move("a", false, new(3, 1), Nav));
    }

    [Fact]
    public void Move_home_end_and_corners()
    {
        Assert.Equal(new GridPosition(3, 0), GridMotion.Move("Home", false, new(3, 4), Nav));
        Assert.Equal(new GridPosition(3, 5), GridMotion.Move("End", false, new(3, 4), Nav));
        Assert.Equal(new GridPosition(-1, 0), GridMotion.Move("Home", true, new(3, 4), Nav));
        Assert.Equal(new GridPosition(20, 5), GridMotion.Move("End", true, new(3, 4), Nav));
        var column = Nav with { FirstRow = 0, HomeEndMovesColumn = true };
        Assert.Equal(new GridPosition(0, 4), GridMotion.Move("Home", false, new(3, 4), column));
        Assert.Equal(new GridPosition(20, 4), GridMotion.Move("End", false, new(3, 4), column));
    }

    [Fact]
    public void Move_swaps_the_horizontal_arrows_in_right_to_left()
    {
        var rtl = Nav with { Rtl = true };
        Assert.Equal(new GridPosition(3, 2), GridMotion.Move("ArrowLeft", false, new(3, 1), rtl));
        Assert.Equal(new GridPosition(3, 0), GridMotion.Move("ArrowRight", false, new(3, 1), rtl));
        Assert.Equal(new GridPosition(4, 1), GridMotion.Move("ArrowDown", false, new(3, 1), rtl));
        Assert.Equal("ArrowRight", GridMotion.LogicalKey("ArrowLeft", true));
        Assert.Equal("ArrowLeft", GridMotion.LogicalKey("ArrowLeft", false));
    }

    // spec/lessons/openehr-rust item 5: a partial date is shown with only the fields it has, edited and exported as text.
    [Fact]
    public void PartialDate_cells_show_only_the_fields_they_have_and_are_never_completed()
    {
        Assert.True(CellTypes.IsPartialCivilDate("2019"));
        Assert.True(CellTypes.IsPartialCivilDate("2019-03"));
        Assert.False(CellTypes.IsPartialCivilDate("2019-13"));
        Assert.False(CellTypes.IsPartialCivilDate("20190314"));
        var column = CellTypes.Resolve(new DataGridColumn { Id = "onset", Header = "Onset", Type = DataGridCellType.PartialDate }, "en-GB", System.Array.Empty<DataGridRow>());
        var row = new DataGridRow { ["onset"] = "2019-03" };
        Assert.Equal("2019", column.Format!("2019", row));
        Assert.Equal("March 2019", column.Format!("2019-03", row));
        Assert.Equal("2019-13", column.Format!("2019-13", row));
        Assert.Equal(DataGridEditor.Text, column.Editor);
        Assert.Equal("2019-03", column.ExportValue!(row));
        Assert.True(CellTypes.IsInvalidForType(column, "2019-13"));
        Assert.False(CellTypes.IsInvalidForType(column, "2019"));
    }

    [Theory]
    [InlineData("٢٠٢٦")]
    [InlineData("2026-٠٣")]
    [InlineData("2026-03\n")]
    [InlineData("2026\n")]
    [InlineData("0000-03")]
    public void Invalid_partial_dates_are_displayed_as_written(string text)
    {
        var column = CellTypes.Resolve(new DataGridColumn { Id = "date", Header = "Date", Type = DataGridCellType.PartialDate }, "en-GB", System.Array.Empty<DataGridRow>());
        Assert.False(CellTypes.IsPartialCivilDate(text));
        Assert.True(CellTypes.IsInvalidForType(column, text));
        Assert.Equal(text, column.Format!(text, new DataGridRow()));
    }

    [Theory]
    [InlineData("٠٩:٣٠")]
    [InlineData("09:30:０１")]
    [InlineData("09:30\n")]
    [InlineData("24:00")]
    [InlineData("12:60")]
    [InlineData("23:59:60")]
    public void Invalid_stored_times_have_no_zoned_sort_key(string text)
    {
        Assert.False(CellTypes.IsCivilTime(text));
        Assert.Null(CellTypes.ZonedMinutes(new DataGridZonedTime(text, "UTC")));
    }

    [Fact]
    public void Rollups_use_ordinal_text_extremes_and_ignore_missing_values()
    {
        object?[] text = { null, "β", "a", "", "Z" };
        Assert.Equal("Z", CellTypes.AggregateValues(DataGridAggregate.Min, text));
        Assert.Equal("β", CellTypes.AggregateValues(DataGridAggregate.Max, text));
        Assert.Null(CellTypes.AggregateValues(DataGridAggregate.Min, new object?[] { true, null }));
        object?[] numbers = { (short)-2, (byte)1, 3u, null };
        Assert.Equal(2d, CellTypes.AggregateValues(DataGridAggregate.Sum, numbers));
    }

    [Theory]
    [InlineData("+24:00")]
    [InlineData("-00:60")]
    [InlineData("+2399")]
    [InlineData("Unknown/Zone")]
    public void Impossible_Offsets_Are_Not_Zones(string zone)
    {
        Assert.False(CellTypes.IsValidTimeZone(zone));
        Assert.Null(CellTypes.ZonedMinutes(new DataGridZonedTime("12:30", zone), "2026-06-15"));
    }

    [Theory]
    [InlineData("0001-01-01", "00:00", "+03:00", "21:00")]
    [InlineData("9999-12-31", "23:59", "-03:00", "02:59")]
    [InlineData("0001-01-01", "10:15", "UTC", "10:15")]
    [InlineData("9999-12-31", "14:15", "UTC", "14:15")]
    [InlineData("0099-12-31", "23:59", "+0000", "23:59")]
    [InlineData("7000-01-01", "01:30", "UTC", "01:30")]
    [InlineData("1969-12-31", "23:58:30", "UTC", "23:59")]
    public void Zoned_Time_Wraps_At_Date_Limits_And_Rounds_Ties_Forward(string date, string time, string zone, string utc)
        => Assert.Equal(utc, CellTypes.ZonedUtcTime(new DataGridZonedTime(time, zone), date));

    // P65-T14: each side of a clock change takes the offset in force at that instant, and a repeated time is the first of the two.
    [Theory]
    [InlineData("America/New_York", "2026-03-08", "01:30", "06:30")]
    [InlineData("America/New_York", "2026-03-08", "03:30", "07:30")]
    [InlineData("America/New_York", "2026-11-01", "01:30", "05:30")]
    [InlineData("America/New_York", "2026-11-01", "02:30", "07:30")]
    [InlineData("Europe/London", "2026-03-29", "02:30", "01:30")]
    [InlineData("Europe/London", "2026-10-25", "01:30", "00:30")]
    [InlineData("Australia/Sydney", "2026-10-04", "01:30", "15:30")]
    [InlineData("Australia/Sydney", "2026-04-05", "02:30", "15:30")]
    [InlineData("Australia/Sydney", "2026-04-05", "03:30", "17:30")]
    public void Zoned_time_takes_the_offset_at_the_instant(string zone, string date, string time, string utc)
        => Assert.Equal(utc, CellTypes.ZonedUtcTime(new DataGridZonedTime(time, zone), date));

    // P80-T1: a number typed in the reader's language.
    [Theory]
    [InlineData("1,5", "de", 1.5)]
    [InlineData("1 234,5", "fr", 1234.5)]
    [InlineData("1\u202f234,5", "fr", 1234.5)]
    [InlineData("1\u00a0234,5", "fr", 1234.5)]
    [InlineData("1,234.5", "en", 1234.5)]
    [InlineData("1,23,456.7", "hi", 123456.7)]
    [InlineData("1.5", "de", 1.5)]
    [InlineData("1.234", "de", 1234)]
    [InlineData("1.234.567,89", "de", 1234567.89)]
    [InlineData(",5", "de", 0.5)]
    [InlineData("1234.5", "fr", 1234.5)]
    [InlineData("1'234.5", "de-CH", 1234.5)]
    [InlineData("1\u2019234.5", "de-CH", 1234.5)]
    [InlineData("-1,5", "de", -1.5)]
    [InlineData("\u22123,5", "sv", -3.5)]
    [InlineData("+7", "en", 7)]
    [InlineData("\u0661\u0662\u066b\u0665", "ar-EG", 12.5)]
    [InlineData("\u200e-1,234.5", "he", -1234.5)]
    [InlineData(" 4.5 ", null, 4.5)]
    [InlineData("1e3", null, 1000)]
    public void A_number_is_read_in_the_locale(string text, string? locale, double expected)
        => Assert.Equal(expected, CellTypes.ParseLocaleNumber(text, locale));

    [Theory]
    [InlineData("", "en")]
    [InlineData("abc", "en")]
    [InlineData("1,5", "en")]
    [InlineData("1,2,3", "en")]
    [InlineData("1,,234", "en")]
    [InlineData("12,3456", "en")]
    [InlineData("1e3", "en")]
    [InlineData("1.2.3", "en")]
    [InlineData("1,234.5x", "en")]
    [InlineData("12,3.5", "en")]
    [InlineData("1,5,5", "de")]
    [InlineData("1,5", null)]
    [InlineData("1,5", "")]
    public void Anything_else_is_NaN(string text, string? locale)
        => Assert.True(double.IsNaN(CellTypes.ParseLocaleNumber(text, locale)));

    [Fact]
    public void What_each_culture_formats_it_reads_back()
    {
        foreach (var locale in new[] { "ar-EG", "bn", "de", "de-CH", "en-IN", "fa", "fr", "hi", "ja", "ps", "pt-BR", "sv", "he", "ur" })
        {
            var culture = CultureInfo.GetCultureInfo(locale);
            foreach (var value in new[] { 7, -1234.5, 123456.75, 98765432.1, -0.25 })
                Assert.True(value == CellTypes.ParseLocaleNumber(value.ToString("#,##0.###", culture), locale), $"{locale} {value} {value.ToString("#,##0.###", culture)}");
        }
    }

    // P80-T5: a saved view survives a change of shape.
    private static readonly string[] ViewColumns = ["a", "b"];

    [Fact]
    public void A_removed_columns_entries_are_dropped_the_rest_kept()
    {
        var view = DataGridViewStates.Read("""{"version":1,"columnWidths":{"a":80,"gone":90},"hiddenColumnIds":["gone","b","b"],"sort":{"columnId":"gone","direction":"ascending"},"columnOrder":["gone","b","a",7]}""", ViewColumns)!;
        Assert.Equal(new Dictionary<string, int> { ["a"] = 80 }, view.ColumnWidths);
        Assert.Equal(new[] { "b" }, view.HiddenColumnIds);
        Assert.Null(view.Sort);
        Assert.Equal(new[] { "b", "a" }, view.ColumnOrder);
    }

    [Fact]
    public void A_width_that_is_not_a_positive_number_is_dropped()
    {
        var view = DataGridViewStates.Read("""{"columnWidths":{"a":-5,"b":"wide","c":0,"d":null,"e":120.4,"f":0.2}}""")!;
        Assert.Equal(new Dictionary<string, int> { ["e"] = 120 }, view.ColumnWidths);
        Assert.Empty(DataGridViewStates.Read("""{"columnWidths":[80]}""")!.ColumnWidths);
    }

    [Theory]
    [InlineData("""{"sort":"a"}""")]
    [InlineData("""{"sort":{"columnId":"a"}}""")]
    [InlineData("""{"sort":{"columnId":"a","direction":"up"}}""")]
    [InlineData("""{"sort":{"columnId":1,"direction":"none"}}""")]
    public void A_sort_of_another_shape_is_dropped(string raw)
        => Assert.Null(DataGridViewStates.Read(raw, ViewColumns)!.Sort);

    [Fact]
    public void A_good_sort_is_kept()
        => Assert.Equal(new DataGridSort("a", DataGridSortDirection.Descending), DataGridViewStates.Read("""{"sort":{"columnId":"a","direction":"descending"}}""", ViewColumns)!.Sort);

    [Theory]
    [InlineData(null)]
    [InlineData("")]
    [InlineData("{ not json")]
    [InlineData("[]")]
    [InlineData("3")]
    [InlineData("null")]
    public void Unreadable_or_not_a_view_is_null(string? raw)
        => Assert.Null(DataGridViewStates.Read(raw, ViewColumns));

    [Fact]
    public void A_view_from_before_versions_is_version_0_and_another_version_needs_the_hook()
    {
        Assert.Equal(new[] { "a" }, DataGridViewStates.Read("""{"hiddenColumnIds":["a"]}""", ViewColumns)!.HiddenColumnIds);
        Assert.Null(DataGridViewStates.Read("""{"version":2,"hiddenColumnIds":["a"]}""", ViewColumns));
        Assert.Null(DataGridViewStates.Read("""{"version":"1","hiddenColumnIds":["a"]}""", ViewColumns));
    }

    [Fact]
    public void The_upgrade_hook_turns_an_old_shape_into_todays_which_is_then_checked()
    {
        var calls = new List<int>();
        System.Text.Json.Nodes.JsonNode? Upgrade(System.Text.Json.Nodes.JsonObject saved, int version)
        {
            calls.Add(version);
            return new System.Text.Json.Nodes.JsonObject
            {
                ["hiddenColumnIds"] = saved["hidden"]?.DeepClone(),
                ["columnWidths"] = new System.Text.Json.Nodes.JsonObject { ["a"] = 70, ["b"] = -1 },
            };
        }
        var view = DataGridViewStates.Read("""{"hidden":["b","gone"]}""", ViewColumns, Upgrade)!;
        Assert.Equal(new[] { "b" }, view.HiddenColumnIds);
        Assert.Equal(new Dictionary<string, int> { ["a"] = 70 }, view.ColumnWidths);
        DataGridViewStates.Read("""{"version":7}""", ViewColumns, Upgrade);
        Assert.Equal(new[] { 0, 7 }, calls);
        Assert.NotNull(DataGridViewStates.Read("""{"version":1}""", ViewColumns, (_, _) => throw new InvalidOperationException("not called")));
        Assert.Null(DataGridViewStates.Read("{}", ViewColumns, (_, _) => null));
        Assert.Null(DataGridViewStates.Read("{}", ViewColumns, (_, _) => new System.Text.Json.Nodes.JsonArray()));
        Assert.Null(DataGridViewStates.Read("{}", ViewColumns, (_, _) => throw new InvalidOperationException("old")));
    }
}
