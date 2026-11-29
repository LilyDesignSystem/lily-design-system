using Bunit;
using LilyBlazorHeadless.Components;
using Xunit;

namespace LilyBlazorHeadless.Tests.Components;

public class SummaryBoxTests : TestContext
{
    [Fact]
    public void Renders_with_kebab_base_class()
    {
        var cut = RenderComponent<SummaryBox>(p => p
            .AddChildContent("body"));
        var root = cut.Find(".summary-box");
        Assert.NotNull(root);
    }

    [Fact]
    public void CssClass_is_appended_to_kebab_base_class()
    {
        var cut = RenderComponent<SummaryBox>(p => p
            .AddChildContent("body")
            .Add(x => x.CssClass, "extra"));
        var root = cut.Find(".summary-box");
        Assert.Contains("extra", root.GetAttribute("class"));
    }

    [Fact]
    public void AdditionalAttributes_pass_through_to_root()
    {
        var cut = RenderComponent<SummaryBox>(p => p
            .AddChildContent("body")
            .AddUnmatched("data-test", "value"));
        var root = cut.Find(".summary-box");
        Assert.Equal("value", root.GetAttribute("data-test"));
    }

    // P49-T15: Svelte's heading and body.
    [Fact]
    public void Heading_and_body()
    {
        var cut = RenderComponent<SummaryBox>(p => p.Add(x => x.Heading, "Key points").AddChildContent("<p>x</p>"));
        Assert.Equal("Key points", cut.Find(".summary-box > h3.summary-box-heading").TextContent);
        Assert.Equal("x", cut.Find(".summary-box > .summary-box-body > p").TextContent);
        Assert.Equal("Key points", cut.Find(".summary-box").GetAttribute("aria-label"));
        var plain = RenderComponent<SummaryBox>(p => p.Add(x => x.Label, "Summary").AddChildContent("<p>y</p>"));
        Assert.Empty(plain.FindAll(".summary-box-heading, .summary-box-body"));
        Assert.Equal("Summary", plain.Find(".summary-box").GetAttribute("aria-label"));
    }
}
