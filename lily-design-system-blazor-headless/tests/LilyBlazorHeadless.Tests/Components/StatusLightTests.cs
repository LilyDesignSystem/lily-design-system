using Bunit;
using LilyBlazorHeadless.Components;
using Xunit;

namespace LilyBlazorHeadless.Tests.Components;

public class StatusLightTests : TestContext
{
    [Fact]
    public void Renders_with_kebab_base_class()
    {
        var cut = RenderComponent<StatusLight>(p => p
            .AddChildContent("body"));
        var root = cut.Find(".status-light");
        Assert.NotNull(root);
    }

    [Fact]
    public void CssClass_is_appended_to_kebab_base_class()
    {
        var cut = RenderComponent<StatusLight>(p => p
            .AddChildContent("body")
            .Add(x => x.CssClass, "extra"));
        var root = cut.Find(".status-light");
        Assert.Contains("extra", root.GetAttribute("class"));
    }

    [Fact]
    public void AdditionalAttributes_pass_through_to_root()
    {
        var cut = RenderComponent<StatusLight>(p => p
            .AddChildContent("body")
            .AddUnmatched("data-test", "value"));
        var root = cut.Find(".status-light");
        Assert.Equal("value", root.GetAttribute("data-test"));
    }

    [Fact]
    public void Renders_Variant_as_data_variant_for_the_themes()
    {
        Assert.Equal("neutral", RenderComponent<StatusLight>(p => p.Add(x => x.Label, "S")).Find(".status-light").GetAttribute("data-variant"));
        Assert.Equal("positive", RenderComponent<StatusLight>(p => p.Add(x => x.Label, "S").Add(x => x.Variant, "positive")).Find(".status-light").GetAttribute("data-variant"));
    }

    // With no content it rendered an empty span: nothing to see, nothing to announce (tasks.md P96-T76).
    [Fact]
    public void Without_content_renders_the_dot_and_the_visible_label()
    {
        var cut = RenderComponent<StatusLight>(p => p.Add(x => x.Label, "Online"));
        Assert.Equal("Online", cut.Find(".status-light-label").TextContent);
        Assert.Equal("true", cut.Find(".status-light-dot").GetAttribute("aria-hidden"));
        Assert.Null(cut.Find(".status-light").GetAttribute("aria-label"));
    }

    [Fact]
    public void Content_replaces_the_dot_and_label_and_keeps_the_name()
    {
        var cut = RenderComponent<StatusLight>(p => p.Add(x => x.Label, "Online").AddChildContent("mine"));
        Assert.Empty(cut.FindAll(".status-light-dot"));
        Assert.Equal("Online", cut.Find(".status-light").GetAttribute("aria-label"));
    }
}
