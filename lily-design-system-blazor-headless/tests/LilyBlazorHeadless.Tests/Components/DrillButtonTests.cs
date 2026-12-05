using Bunit;
using LilyBlazorHeadless.Components;
using Xunit;

namespace LilyBlazorHeadless.Tests.Components;

public class DrillButtonTests : TestContext
{
    [Fact]
    public void Renders_the_element_with_base_class_class_hook_and_attributes()
    {
        var cut = RenderComponent<DrillButton>(p => p
            .AddChildContent("body")
            .Add(x => x.CssClass, "extra")
            .AddUnmatched("data-test", "value"));
        var root = cut.Find("button.drill-button");
        Assert.Contains("extra", root.GetAttribute("class"));
        Assert.Equal("value", root.GetAttribute("data-test"));
        Assert.Equal("body", root.TextContent);
    }
}
