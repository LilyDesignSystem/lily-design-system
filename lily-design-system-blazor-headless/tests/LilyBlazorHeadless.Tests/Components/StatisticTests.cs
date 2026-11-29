using Bunit;
using LilyBlazorHeadless.Components;
using Xunit;

namespace LilyBlazorHeadless.Tests.Components;

public class StatisticTests : TestContext
{
    [Fact]
    public void Renders_with_kebab_base_class()
    {
        var cut = RenderComponent<Statistic>(p => p
            .AddChildContent("body"));
        var root = cut.Find(".statistic");
        Assert.NotNull(root);
    }

    [Fact]
    public void CssClass_is_appended_to_kebab_base_class()
    {
        var cut = RenderComponent<Statistic>(p => p
            .AddChildContent("body")
            .Add(x => x.CssClass, "extra"));
        var root = cut.Find(".statistic");
        Assert.Contains("extra", root.GetAttribute("class"));
    }

    [Fact]
    public void AdditionalAttributes_pass_through_to_root()
    {
        var cut = RenderComponent<Statistic>(p => p
            .AddChildContent("body")
            .AddUnmatched("data-test", "value"));
        var root = cut.Find(".statistic");
        Assert.Equal("value", root.GetAttribute("data-test"));
    }

    [Fact]
    public void A_change_is_text_with_the_direction_as_data_trend()
    {
        var cut = RenderComponent<Statistic>(p => p
            .Add(x => x.Label, "Index")
            .Add(x => x.Change, "0.5 more than October 2024")
            .Add(x => x.Trend, "up"));
        var change = cut.Find(".statistic-change");
        Assert.Equal("0.5 more than October 2024", change.TextContent);
        Assert.Equal("up", change.GetAttribute("data-trend"));
    }

    [Fact]
    public void The_as_of_line_is_a_time_element_shown_only_with_its_words()
    {
        var without = RenderComponent<Statistic>(p => p.Add(x => x.AsOf, "2024-12-01"));
        Assert.Empty(without.FindAll(".statistic-as-of"));
        var cut = RenderComponent<Statistic>(p => p
            .Add(x => x.AsOf, "2024-12-01")
            .Add(x => x.AsOfLabel, "Data as of 1 December 2024"));
        var time = cut.Find("time.statistic-as-of");
        Assert.Equal("2024-12-01", time.GetAttribute("datetime"));
        Assert.Equal("Data as of 1 December 2024", time.TextContent);
    }

    [Fact]
    public void Without_a_change_there_is_no_change_part()
    {
        var cut = RenderComponent<Statistic>(p => p.Add(x => x.Trend, "down"));
        Assert.Empty(cut.FindAll(".statistic-change"));
        Assert.Empty(cut.FindAll("[data-trend]"));
    }

    // P49-T15: Svelte's title, value, prefix and suffix, and the name built from them.
    [Fact]
    public void Title_and_value_render_and_name_the_group()
    {
        var cut = RenderComponent<Statistic>(p => p
            .Add(x => x.Title, "Waiting")
            .Add(x => x.Value, "42")
            .Add(x => x.Prefix, b => b.AddContent(0, "~"))
            .Add(x => x.Suffix, b => b.AddContent(0, "patients")));
        var root = cut.Find(".statistic");
        Assert.Equal("Waiting: 42", root.GetAttribute("aria-label"));
        Assert.Equal("Waiting", cut.Find(".statistic-title").TextContent);
        Assert.Equal("~", cut.Find(".statistic-value > .statistic-prefix").TextContent);
        Assert.Equal("patients", cut.Find(".statistic-value > .statistic-suffix").TextContent);
        Assert.Contains("42", cut.Find(".statistic-value").TextContent);
    }

    [Fact]
    public void A_label_wins_and_no_title_renders_no_title_parts()
    {
        var cut = RenderComponent<Statistic>(p => p.Add(x => x.Label, "Beds free").AddChildContent("12"));
        Assert.Equal("Beds free", cut.Find(".statistic").GetAttribute("aria-label"));
        Assert.Empty(cut.FindAll(".statistic-title"));
        var none = RenderComponent<Statistic>(p => p.AddChildContent("12"));
        Assert.False(none.Find(".statistic").HasAttribute("aria-label"));
    }

    [Fact]
    public void Title_without_prefix_or_suffix_renders_neither()
    {
        var cut = RenderComponent<Statistic>(p => p.Add(x => x.Title, "Beds").Add(x => x.Value, "12"));
        Assert.Empty(cut.FindAll(".statistic-prefix, .statistic-suffix"));
        Assert.Equal("Beds: 12", cut.Find(".statistic").GetAttribute("aria-label"));
    }
}
