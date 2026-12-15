using Bunit;
using LilyBlazorHeadless.Components;
using Xunit;

namespace LilyBlazorHeadless.Tests.Components;

public class BadgeTests : TestContext
{
    [Fact]
    public void Renders_with_kebab_base_class()
    {
        var cut = RenderComponent<Badge>(p => p
            .AddChildContent("body"));
        var root = cut.Find(".badge");
        Assert.NotNull(root);
    }

    [Fact]
    public void CssClass_is_appended_to_kebab_base_class()
    {
        var cut = RenderComponent<Badge>(p => p
            .AddChildContent("body")
            .Add(x => x.CssClass, "extra"));
        var root = cut.Find(".badge");
        Assert.Contains("extra", root.GetAttribute("class"));
    }

    // A live region only when asked (tasks.md P85-T5).
    [Fact]
    public void Plain_span_by_default()
    {
        var root = RenderComponent<Badge>(p => p.AddChildContent("New")).Find(".badge");
        Assert.False(root.HasAttribute("role"));
        Assert.False(root.HasAttribute("aria-label"));
    }

    [Fact]
    public void Label_makes_a_static_badge_role_img()
    {
        var root = RenderComponent<Badge>(p => p
            .AddChildContent("3")
            .Add(x => x.Label, "3 unread messages")).Find(".badge");
        Assert.Equal("img", root.GetAttribute("role"));
        Assert.Equal("3 unread messages", root.GetAttribute("aria-label"));
    }

    [Fact]
    public void Live_makes_it_role_status()
    {
        var root = RenderComponent<Badge>(p => p
            .AddChildContent("4")
            .Add(x => x.Live, true)).Find(".badge");
        Assert.Equal("status", root.GetAttribute("role"));
    }

    [Fact]
    public void AdditionalAttributes_pass_through_to_root()
    {
        var cut = RenderComponent<Badge>(p => p
            .AddChildContent("body")
            .AddUnmatched("data-test", "value"));
        var root = cut.Find(".badge");
        Assert.Equal("value", root.GetAttribute("data-test"));
    }
}
