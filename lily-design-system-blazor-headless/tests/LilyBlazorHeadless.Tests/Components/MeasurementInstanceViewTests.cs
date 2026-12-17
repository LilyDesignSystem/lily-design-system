using Bunit;
using LilyBlazorHeadless.Components;
using Xunit;

namespace LilyBlazorHeadless.Tests.Components;

public class MeasurementInstanceViewTests : TestContext
{
    [Fact]
    public void Renders_with_kebab_base_class()
    {
        var cut = RenderComponent<MeasurementInstanceView>(p => p
            .AddChildContent("body"));
        var root = cut.Find(".measurement-instance-view");
        Assert.NotNull(root);
    }

    [Fact]
    public void CssClass_is_appended_to_kebab_base_class()
    {
        var cut = RenderComponent<MeasurementInstanceView>(p => p
            .AddChildContent("body")
            .Add(x => x.CssClass, "extra"));
        var root = cut.Find(".measurement-instance-view");
        Assert.Contains("extra", root.GetAttribute("class"));
    }

    [Fact]
    public void AdditionalAttributes_pass_through_to_root()
    {
        var cut = RenderComponent<MeasurementInstanceView>(p => p
            .AddChildContent("body")
            .AddUnmatched("data-test", "value"));
        var root = cut.Find(".measurement-instance-view");
        Assert.Equal("value", root.GetAttribute("data-test"));
    }

    // P49-T15: Svelte's value, in text only; children win.
    [Fact]
    public void Value_is_the_text_and_children_win()
    {
        var cut = RenderComponent<MeasurementInstanceView>(p => p.Add(x => x.Label, "Score").Add(x => x.Value, "42"));
        Assert.Equal("Score\u00a042", cut.Find(".measurement-instance-view").TextContent);
        Assert.Equal("Mine", RenderComponent<MeasurementInstanceView>(p => p.Add(x => x.Value, "42").AddChildContent("Mine")).Find(".measurement-instance-view").TextContent);
    }
}
