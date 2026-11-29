using Bunit;
using LilyBlazorHeadless.Components;
using Xunit;

namespace LilyBlazorHeadless.Tests.Components;

public class DigitalObjectIdentifierLinkTests : TestContext
{
    [Fact]
    public void Renders_with_kebab_base_class()
    {
        var cut = RenderComponent<DigitalObjectIdentifierLink>(p => p
            .AddChildContent("body"));
        var root = cut.Find(".digital-object-identifier-link");
        Assert.NotNull(root);
    }

    [Fact]
    public void CssClass_is_appended_to_kebab_base_class()
    {
        var cut = RenderComponent<DigitalObjectIdentifierLink>(p => p
            .AddChildContent("body")
            .Add(x => x.CssClass, "extra"));
        var root = cut.Find(".digital-object-identifier-link");
        Assert.Contains("extra", root.GetAttribute("class"));
    }

    [Fact]
    public void AdditionalAttributes_pass_through_to_root()
    {
        var cut = RenderComponent<DigitalObjectIdentifierLink>(p => p
            .AddChildContent("body")
            .AddUnmatched("data-test", "value"));
        var root = cut.Find(".digital-object-identifier-link");
        Assert.Equal("value", root.GetAttribute("data-test"));
    }

    // P49-T15: the identifier, as Svelte's doi, through the doi.org resolver.
    [Fact]
    public void Doi_makes_the_resolver_link_and_its_text()
    {
        var cut = RenderComponent<DigitalObjectIdentifierLink>(p => p.Add(x => x.Doi, "10.1000/xyz123"));
        var a = cut.Find(".digital-object-identifier-link");
        Assert.Equal("https://doi.org/10.1000/xyz123", a.GetAttribute("href"));
        Assert.Equal("noopener noreferrer", a.GetAttribute("rel"));
        Assert.Equal("10.1000/xyz123", a.TextContent);
    }

    // A Label is the accessible name; without one no aria-label is written.
    [Fact]
    public void Label_is_written_only_when_given()
    {
        Assert.False(RenderComponent<DigitalObjectIdentifierLink>(p => p.Add(x => x.Doi, "10.1/x")).Find(".digital-object-identifier-link").HasAttribute("aria-label"));
        Assert.Equal("Name", RenderComponent<DigitalObjectIdentifierLink>(p => p.Add(x => x.Doi, "10.1/x").Add(x => x.Label, "Name")).Find(".digital-object-identifier-link").GetAttribute("aria-label"));
    }
}
