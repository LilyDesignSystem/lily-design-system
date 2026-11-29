using Bunit;
using LilyBlazorHeadless.Components;
using Xunit;

namespace LilyBlazorHeadless.Tests.Components;

public class TelLinkTests : TestContext
{
    [Fact]
    public void Renders_with_kebab_base_class()
    {
        var cut = RenderComponent<TelLink>(p => p
            .AddChildContent("body"));
        var root = cut.Find(".tel-link");
        Assert.NotNull(root);
    }

    [Fact]
    public void CssClass_is_appended_to_kebab_base_class()
    {
        var cut = RenderComponent<TelLink>(p => p
            .AddChildContent("body")
            .Add(x => x.CssClass, "extra"));
        var root = cut.Find(".tel-link");
        Assert.Contains("extra", root.GetAttribute("class"));
    }

    [Fact]
    public void AdditionalAttributes_pass_through_to_root()
    {
        var cut = RenderComponent<TelLink>(p => p
            .AddChildContent("body")
            .AddUnmatched("data-test", "value"));
        var root = cut.Find(".tel-link");
        Assert.Equal("value", root.GetAttribute("data-test"));
    }

    // P49-T15: the number, as Svelte's phone.
    [Fact]
    public void Phone_makes_the_tel_link_and_its_text()
    {
        var cut = RenderComponent<TelLink>(p => p.Add(x => x.Phone, "+44 20 7946 0000"));
        var a = cut.Find(".tel-link");
        Assert.Equal("tel:+44 20 7946 0000", a.GetAttribute("href"));
        Assert.Equal("+44 20 7946 0000", a.TextContent);
    }

    // A Label is the accessible name; without one no aria-label is written.
    [Fact]
    public void Label_is_written_only_when_given()
    {
        Assert.False(RenderComponent<TelLink>(p => p.Add(x => x.Phone, "+44 1")).Find(".tel-link").HasAttribute("aria-label"));
        Assert.Equal("Name", RenderComponent<TelLink>(p => p.Add(x => x.Phone, "+44 1").Add(x => x.Label, "Name")).Find(".tel-link").GetAttribute("aria-label"));
    }
}
