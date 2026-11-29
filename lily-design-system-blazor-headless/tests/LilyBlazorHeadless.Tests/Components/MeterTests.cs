using Bunit;
using LilyBlazorHeadless.Components;
using Xunit;

namespace LilyBlazorHeadless.Tests.Components;

public class MeterTests : TestContext
{
    [Fact]
    public void Renders_with_kebab_base_class()
    {
        var cut = RenderComponent<Meter>(p => p
            .AddChildContent("body"));
        var root = cut.Find(".meter");
        Assert.NotNull(root);
    }

    [Fact]
    public void CssClass_is_appended_to_kebab_base_class()
    {
        var cut = RenderComponent<Meter>(p => p
            .AddChildContent("body")
            .Add(x => x.CssClass, "extra"));
        var root = cut.Find(".meter");
        Assert.Contains("extra", root.GetAttribute("class"));
    }

    [Fact]
    public void AdditionalAttributes_pass_through_to_root()
    {
        var cut = RenderComponent<Meter>(p => p
            .AddChildContent("body")
            .AddUnmatched("data-test", "value"));
        var root = cut.Find(".meter");
        Assert.Equal("value", root.GetAttribute("data-test"));
    }

    // P49-T15: Svelte's min and max (0 and 100). Without max the browser's default is 1, so a value of 50 read as full.
    [Fact]
    public void Min_and_max_default_as_Svelte()
    {
        var cut = RenderComponent<Meter>(p => p.Add(x => x.Label, "Disk").AddUnmatched("value", "50"));
        var root = cut.Find(".meter");
        Assert.Equal("0", root.GetAttribute("min"));
        Assert.Equal("100", root.GetAttribute("max"));
    }

    [Fact]
    public void Max_is_written_in_the_invariant_culture()
    {
        var previous = System.Globalization.CultureInfo.CurrentCulture;
        System.Globalization.CultureInfo.CurrentCulture = new System.Globalization.CultureInfo("de-DE");
        try
        {
            var cut = RenderComponent<Meter>(p => p.Add(x => x.Label, "Disk").Add(x => x.Max, 0.5));
            Assert.Equal("0.5", cut.Find(".meter").GetAttribute("max"));
        }
        finally
        {
            System.Globalization.CultureInfo.CurrentCulture = previous;
        }
    }

    [Fact]
    public void Min_and_max_can_be_set()
    {
        var cut = RenderComponent<Meter>(p => p.Add(x => x.Label, "Disk").Add(x => x.Min, 10).Add(x => x.Max, 20));
        Assert.Equal("10", cut.Find(".meter").GetAttribute("min"));
        Assert.Equal("20", cut.Find(".meter").GetAttribute("max"));
    }
}
