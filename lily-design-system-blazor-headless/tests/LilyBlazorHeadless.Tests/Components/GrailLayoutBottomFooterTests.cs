using Bunit;
using LilyBlazorHeadless.Components;
using Xunit;

namespace LilyBlazorHeadless.Tests.Components;

public class GrailLayoutBottomFooterTests : BunitContext
{
    [Fact]
    public void Renders_with_kebab_base_class()
    {
        var cut = Render<GrailLayoutBottomFooter>(p => p
            .AddChildContent("body"));
        var root = cut.Find(".grail-layout-bottom-footer");
        Assert.NotNull(root);
    }

    [Fact]
    public void CssClass_is_appended_to_kebab_base_class()
    {
        var cut = Render<GrailLayoutBottomFooter>(p => p
            .AddChildContent("body")
            .Add(x => x.CssClass, "extra"));
        var root = cut.Find(".grail-layout-bottom-footer");
        Assert.Contains("extra", root.GetAttribute("class"));
    }

    [Fact]
    public void AdditionalAttributes_pass_through_to_root()
    {
        var cut = Render<GrailLayoutBottomFooter>(p => p
            .AddChildContent("body")
            .AddUnmatched("data-test", "value"));
        var root = cut.Find(".grail-layout-bottom-footer");
        Assert.Equal("value", root.GetAttribute("data-test"));
    }
}
