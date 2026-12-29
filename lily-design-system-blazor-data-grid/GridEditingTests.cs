// Blazor counterparts to the shared draft and value checks in data-grid-editing.test.ts (P12-T11).
using Xunit;
using static LilyDesignSystem.Blazor.Helpers.GridEditing;
using Entry = LilyDesignSystem.Blazor.Helpers.GridPipeline.Entry;

namespace LilyDesignSystem.Blazor.Helpers.Tests;

public class GridEditingTests
{
    private static readonly DataGridColumn Field = new() { Id = "v", Header = "Value", Editable = true };
    private static Entry Row(object? value) => new(new() { ["v"] = value }, "r");

    [Fact]
    public void Type_to_edit_only_opens_plain_text_and_keeps_the_original_for_conflict_checks()
    {
        var text = Field with { EditOnType = true };
        Assert.True(OpensOnType(text));
        Assert.False(OpensOnType(Field));
        Assert.False(OpensOnType(text with { Editor = DataGridEditor.Number }));
        Assert.False(IsEditable(text with { Editable = false }));
        Assert.False(IsEditable(text with { Type = DataGridCellType.Rollup }));
        Assert.False(IsEditable(text with { Type = DataGridCellType.File }));
        Assert.False(IsEditable(text with { Type = DataGridCellType.Person }));
        var edit = Begin(Row("old"), text, null, "x");
        Assert.Equal("x", edit.Draft);
        Assert.Equal("old", edit.Original);
        Assert.Same(edit.Session, (edit with { Draft = "xy" }).Session);
    }

    [Fact]
    public void A_formula_reads_its_expression_even_when_the_accessor_returns_a_result()
    {
        var formula = Field with { Type = DataGridCellType.Formula, Source = r => r["v"], Accessor = _ => 3 };
        var entry = Row("=1+2");
        Assert.Equal("=1+2", Begin(entry, formula, null).Draft);
        Assert.Equal(3, HeldValue(formula with { Source = null }, entry.Row));
    }

    [Fact]
    public void The_column_locale_is_retained_when_an_edit_is_parsed()
    {
        var number = Field with { Editor = DataGridEditor.Number, Locale = "de-DE" };
        var entry = Row(1.5m);
        var edit = Begin(entry, number, "en-US");
        Assert.Equal("1,5", edit.Draft);
        Assert.Same(edit.Original, ParseDraft(number, entry.Row, edit));
        var changed = number with { Locale = "en-US" };
        Assert.Equal(2.5d, ParseDraft(changed, entry.Row, edit with { Draft = "2,5" }));
        Assert.Null(ParseDraft(number, entry.Row, edit with { Draft = " " }));
        Assert.True(IsInvalidEdit(number, double.PositiveInfinity, true));
    }

    [Fact]
    public void Numeric_comparisons_do_not_merge_distinct_exact_values()
    {
        Assert.False(SameValue(9007199254740993L, 9007199254740992d));
        Assert.False(SameValue(9007199254740993m, 9007199254740992L));
        Assert.True(SameValue(9007199254740992m, 9007199254740992d));
        Assert.True(SameValue(0.1m, 0.1d));
        Assert.False(SameValue(0.10000000000000001m, 0.1d));
        Assert.False(SameValue("1", 1));
    }

    [Fact]
    public void A_changed_date_returns_the_civil_string_and_a_custom_parser_has_priority()
    {
        var date = Field with { Editor = DataGridEditor.Date };
        var entry = Row(new DateOnly(2024, 2, 29));
        var edit = Begin(entry, date, null);
        Assert.Equal("2024-03-01", ParseDraft(date, entry.Row, edit with { Draft = "2024-03-01" }));
        Assert.Null(ParseDraft(date, entry.Row, edit with { Draft = "" }));
        Assert.Equal("custom", ParseDraft(date with { Parse = (_, _) => "custom" }, entry.Row, edit));
    }

    [Fact]
    public void Time_preserves_zero_seconds_and_the_first_available_zone_is_used_for_an_empty_cell()
    {
        var zone = Field with
        {
            Type = DataGridCellType.TimeZone,
            TimeZones = [new("UTC", "UTC", true), new("Europe/London", "London")],
        };
        Assert.Equal("Europe/London", Begin(Row(null), zone, null).Zone);
        var entry = Row(new DataGridZonedTime("08:45:00", "UTC"));
        var edit = Begin(entry, zone, null);
        Assert.Equal(edit.Original, ParseDraft(zone, entry.Row, edit with { Draft = "08:45" }));
        Assert.False(IsInvalidEdit(zone, edit.Original, false));
        Assert.True(IsInvalidEdit(zone, edit.Original, true));
        Assert.False(IsInvalidEdit(zone, new DataGridZonedTime("08:45", "Europe/London"), true));
    }

    [Theory]
    [InlineData(DataGridCellType.Select)]
    [InlineData(DataGridCellType.Radio)]
    public void Disabled_choices_can_be_kept_but_cannot_be_newly_selected(DataGridCellType type)
    {
        var choice = Field with { Type = type, Options = [new("a", "A", true), new("b", "B")] };
        Assert.False(IsInvalidEdit(choice, "a", false));
        Assert.True(IsInvalidEdit(choice, "a", true));
        Assert.True(IsInvalidEdit(choice, "missing", true));
        Assert.False(IsInvalidEdit(choice, "b", true));
    }

    [Fact]
    public void A_snapshot_compares_people_in_order_and_survives_mutation_of_the_source_or_a_restored_copy()
    {
        var people = new DataGridPerson[] { new("a"), new("b") };
        var snapshot = Snapshot(people);
        Assert.True(SameValue(snapshot, people.ToList()));
        Array.Reverse(people);
        Assert.False(SameValue(snapshot, people));
        var restored = Assert.IsType<DataGridPerson[]>(Snapshot(snapshot));
        restored[0] = new("c");
        Assert.False(SameValue(snapshot, restored));
        Assert.True(SameValue(snapshot, new DataGridPerson[] { new("a"), new("b") }));
    }
}
