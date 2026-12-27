using Bunit;
using LilyBlazorHeadless.Components;
using Xunit;

namespace LilyBlazorHeadless.Tests.Components;

public class InsetTextTests : TestContext
{
    [Fact]
    public void Renders_with_kebab_base_class()
    {
        var cut = RenderComponent<InsetText>(p => p
            .AddChildContent("body"));
        var root = cut.Find(".inset-text");
        Assert.NotNull(root);
    }

    [Fact]
    public void CssClass_is_appended_to_kebab_base_class()
    {
        var cut = RenderComponent<InsetText>(p => p
            .AddChildContent("body")
            .Add(x => x.CssClass, "extra"));
        var root = cut.Find(".inset-text");
        Assert.Contains("extra", root.GetAttribute("class"));
    }

    [Fact]
    public void AdditionalAttributes_pass_through_to_root()
    {
        var cut = RenderComponent<InsetText>(p => p
            .AddChildContent("body")
            .AddUnmatched("data-test", "value"));
        var root = cut.Find(".inset-text");
        Assert.Equal("value", root.GetAttribute("data-test"));
    }

    // The note role can be replaced or removed (tasks.md P85-T26).
    [Fact]
    public void A_role_attribute_replaces_the_note_role_and_null_removes_it()
    {
        var region = RenderComponent<InsetText>(p => p.AddUnmatched("role", "region"));
        Assert.Equal("region", region.Find(".inset-text").GetAttribute("role"));
        var none = RenderComponent<InsetText>(p => p.AddUnmatched("role", null));
        Assert.False(none.Find(".inset-text").HasAttribute("role"));
    }
}
