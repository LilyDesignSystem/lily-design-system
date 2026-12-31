// Each Blazor helper runs these checks against its own TypedFields implementation.
using Xunit;

namespace LilyDesignSystem.Blazor.Helpers.Tests;

public class TypedFieldsTests
{
    private static DataGridColumn DateField() => Assert.Single(TypedFields.Resolve(
        [new DataGridColumn { Id = "day", Header = "Day", Type = DataGridCellType.Date, Editable = true }], "de-DE"));

    [Theory]
    [InlineData(false)]
    [InlineData(true)]
    public void Native_date_drafts_retain_the_stored_day_and_an_unchanged_value(bool includesTime)
    {
        object original = includesTime ? new DateTime(2024, 2, 29, 23, 30, 0, DateTimeKind.Utc) : new DateOnly(2024, 2, 29);
        var row = new DataGridRow { ["day"] = original };
        var field = DateField();
        var draft = TypedFields.Draft(field, row);
        Assert.Equal("2024-02-29", draft);
        var edit = TypedFields.Evaluate(field, row, draft);
        Assert.False(edit.Invalid);
        Assert.False(edit.Changed);
        Assert.Same(original, edit.Value);
        var changed = TypedFields.Evaluate(field, row, "2024-03-01");
        Assert.True(changed.Changed);
        Assert.Equal("2024-03-01", changed.Value);
        Assert.Same(original, changed.Previous);
        Assert.Null(TypedFields.Evaluate(field, row, "").Value);
        Assert.True(TypedFields.Evaluate(field, row, "2024-02-30").Invalid);
    }

    [Fact]
    public void Date_drafts_honour_accessors_custom_parsers_and_text_editors()
    {
        var value = new DateOnly(2026, 1, 2);
        var field = DateField() with { Accessor = row => row["source"] };
        var row = new DataGridRow { ["source"] = value };
        Assert.Equal("2026-01-02", TypedFields.Draft(field, row));
        var custom = field with { Parse = (_, _) => value.AddDays(1) };
        Assert.Equal(value.AddDays(1), TypedFields.Evaluate(custom, row, "2026-01-02").Value);
        Assert.Equal(value.ToString(null, System.Globalization.CultureInfo.InvariantCulture),
            TypedFields.Draft(field with { Editor = DataGridEditor.Text }, row));
    }

    [Fact]
    public void A_link_draft_is_its_address()
    {
        var field = DateField() with { Type = DataGridCellType.Link };
        string Draft(object? value) => TypedFields.Draft(field, new DataGridRow { ["day"] = value });
        Assert.Equal("https://example.org/", Draft("https://example.org/"));
        Assert.Equal("https://example.org/", Draft(new DataGridLink("https://example.org/", "Example")));
        Assert.Equal("", Draft(""));
    }
}
