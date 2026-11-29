using Bunit;
using LilyBlazorHeadless.Components;
using Xunit;

namespace LilyBlazorHeadless.Tests.Components;

public class CalendarTableTDTests : TestContext
{
    [Fact]
    public void Renders_with_kebab_base_class()
    {
        var cut = RenderComponent<CalendarTableTD>(p => p
            .AddChildContent("body"));
        var root = cut.Find(".calendar-table-td");
        Assert.NotNull(root);
    }

    [Fact]
    public void CssClass_is_appended_to_kebab_base_class()
    {
        var cut = RenderComponent<CalendarTableTD>(p => p
            .AddChildContent("body")
            .Add(x => x.CssClass, "extra"));
        var root = cut.Find(".calendar-table-td");
        Assert.Contains("extra", root.GetAttribute("class"));
    }

    [Fact]
    public void AdditionalAttributes_pass_through_to_root()
    {
        var cut = RenderComponent<CalendarTableTD>(p => p
            .AddChildContent("body")
            .AddUnmatched("data-test", "value"));
        var root = cut.Find(".calendar-table-td");
        Assert.Equal("value", root.GetAttribute("data-test"));
    }

    // P49-T15: Svelte's selected and today, with the roving tabindex.
    [Fact]
    public void Selected_and_today_set_the_grid_state()
    {
        var cut = RenderComponent<CalendarTableTD>(p => p.AddChildContent("5"));
        var td = cut.Find(".calendar-table-td");
        Assert.Equal("-1", td.GetAttribute("tabindex"));
        Assert.False(td.HasAttribute("aria-selected"));
        Assert.False(td.HasAttribute("aria-current"));
        cut.SetParametersAndRender(p => p.Add(x => x.Selected, true).Add(x => x.Today, true));
        td = cut.Find(".calendar-table-td");
        Assert.Equal("0", td.GetAttribute("tabindex"));
        Assert.Equal("true", td.GetAttribute("aria-selected"));
        Assert.Equal("date", td.GetAttribute("aria-current"));
    }

    [Fact]
    public void Today_without_selection_is_not_the_tab_stop()
    {
        var td = RenderComponent<CalendarTableTD>(p => p.AddChildContent("5").Add(x => x.Today, true)).Find(".calendar-table-td");
        Assert.Equal("date", td.GetAttribute("aria-current"));
        Assert.Equal("-1", td.GetAttribute("tabindex"));
        Assert.False(td.HasAttribute("aria-selected"));
    }

    // A Label is the accessible name; without one no aria-label is written.
    [Fact]
    public void Label_is_written_only_when_given()
    {
        Assert.False(RenderComponent<CalendarTableTD>(p => p.AddChildContent("5")).Find(".calendar-table-td").HasAttribute("aria-label"));
        Assert.Equal("Name", RenderComponent<CalendarTableTD>(p => p.AddChildContent("5").Add(x => x.Label, "Name")).Find(".calendar-table-td").GetAttribute("aria-label"));
    }
}
