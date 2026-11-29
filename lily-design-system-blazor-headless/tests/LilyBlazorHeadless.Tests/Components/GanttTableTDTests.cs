using Bunit;
using LilyBlazorHeadless.Components;
using Xunit;

namespace LilyBlazorHeadless.Tests.Components;

public class GanttTableTDTests : TestContext
{
    [Fact]
    public void Renders_with_kebab_base_class()
    {
        var cut = RenderComponent<GanttTableTD>(p => p
            .AddChildContent("body"));
        var root = cut.Find(".gantt-table-td");
        Assert.NotNull(root);
    }

    [Fact]
    public void CssClass_is_appended_to_kebab_base_class()
    {
        var cut = RenderComponent<GanttTableTD>(p => p
            .AddChildContent("body")
            .Add(x => x.CssClass, "extra"));
        var root = cut.Find(".gantt-table-td");
        Assert.Contains("extra", root.GetAttribute("class"));
    }

    [Fact]
    public void AdditionalAttributes_pass_through_to_root()
    {
        var cut = RenderComponent<GanttTableTD>(p => p
            .AddChildContent("body")
            .AddUnmatched("data-test", "value"));
        var root = cut.Find(".gantt-table-td");
        Assert.Equal("value", root.GetAttribute("data-test"));
    }

    // P49-T15: Svelte's active, the roving tabindex.
    [Fact]
    public void Active_cell_is_the_tab_stop()
    {
        var cut = RenderComponent<GanttTableTD>(p => p.AddChildContent("x"));
        Assert.Equal("-1", cut.Find(".gantt-table-td").GetAttribute("tabindex"));
        cut.SetParametersAndRender(p => p.Add(x => x.Active, true));
        Assert.Equal("0", cut.Find(".gantt-table-td").GetAttribute("tabindex"));
    }

    // A Label is the accessible name; without one no aria-label is written.
    [Fact]
    public void Label_is_written_only_when_given()
    {
        Assert.False(RenderComponent<GanttTableTD>(p => p.AddChildContent("x")).Find(".gantt-table-td").HasAttribute("aria-label"));
        Assert.Equal("Name", RenderComponent<GanttTableTD>(p => p.AddChildContent("x").Add(x => x.Label, "Name")).Find(".gantt-table-td").GetAttribute("aria-label"));
    }
}
