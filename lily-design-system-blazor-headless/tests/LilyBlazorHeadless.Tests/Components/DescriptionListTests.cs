using Bunit;
using LilyBlazorHeadless.Components;
using Xunit;

namespace LilyBlazorHeadless.Tests.Components;

public class DescriptionListTests : TestContext
{
    [Fact]
    public void Labels_the_native_description_list()
    {
        var cut = RenderComponent<DescriptionList>(p => p
            .Add(x => x.Label, "Delivery details")
            .AddChildContent("<dt>Arrival</dt><dd>Friday</dd>"));
        var root = cut.Find("dl.description-list");
        Assert.Equal("Delivery details", root.GetAttribute("aria-label"));
    }

    [Fact]
    public void CssClass_is_appended_to_kebab_base_class()
    {
        var cut = RenderComponent<DescriptionList>(p => p
            .AddChildContent("body")
            .Add(x => x.CssClass, "extra"));
        var root = cut.Find(".description-list");
        Assert.Contains("extra", root.GetAttribute("class"));
    }

    [Fact]
    public void AdditionalAttributes_pass_through_to_root()
    {
        var cut = RenderComponent<DescriptionList>(p => p
            .AddChildContent("body")
            .AddUnmatched("data-test", "value"));
        var root = cut.Find(".description-list");
        Assert.Equal("value", root.GetAttribute("data-test"));
    }
}
