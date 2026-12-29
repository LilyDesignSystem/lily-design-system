using Bunit;
using LilyBlazorHeadless.Components;
using Xunit;

namespace LilyBlazorHeadless.Tests.Components;

public class NestBackButtonTests : BunitContext
{
    [Fact]
    public void Renders_the_element_with_base_class_class_hook_and_attributes()
    {
        var cut = Render<NestBackButton>(p => p
            .AddChildContent("body")
            .Add(x => x.CssClass, "extra")
            .AddUnmatched("data-test", "value"));
        var root = cut.Find("button.nest-back-button");
        Assert.Contains("extra", root.GetAttribute("class"));
        Assert.Equal("value", root.GetAttribute("data-test"));
        Assert.Equal("body", root.TextContent);
    }

    [Fact]
    public void Label_becomes_aria_label()
    {
        var cut = Render<NestBackButton>(p => p.Add(x => x.Label, "two"));
        Assert.Equal("two", cut.Find("button").GetAttribute("aria-label"));
    }
}
