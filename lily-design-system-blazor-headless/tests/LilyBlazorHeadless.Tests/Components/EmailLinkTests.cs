using Bunit;
using LilyBlazorHeadless.Components;
using Xunit;

namespace LilyBlazorHeadless.Tests.Components;

public class EmailLinkTests : TestContext
{
    [Fact]
    public void Renders_with_kebab_base_class()
    {
        var cut = RenderComponent<EmailLink>(p => p
            .AddChildContent("body"));
        var root = cut.Find(".email-link");
        Assert.NotNull(root);
    }

    [Fact]
    public void CssClass_is_appended_to_kebab_base_class()
    {
        var cut = RenderComponent<EmailLink>(p => p
            .AddChildContent("body")
            .Add(x => x.CssClass, "extra"));
        var root = cut.Find(".email-link");
        Assert.Contains("extra", root.GetAttribute("class"));
    }

    [Fact]
    public void AdditionalAttributes_pass_through_to_root()
    {
        var cut = RenderComponent<EmailLink>(p => p
            .AddChildContent("body")
            .AddUnmatched("data-test", "value"));
        var root = cut.Find(".email-link");
        Assert.Equal("value", root.GetAttribute("data-test"));
    }

    // P49-T15: the address, as Svelte's email.
    [Fact]
    public void Email_makes_the_mailto_link_and_its_text()
    {
        var cut = RenderComponent<EmailLink>(p => p.Add(x => x.Email, "alice@example.com"));
        var a = cut.Find(".email-link");
        Assert.Equal("mailto:alice@example.com", a.GetAttribute("href"));
        Assert.Equal("alice@example.com", a.TextContent);
        Assert.False(a.HasAttribute("aria-label"));
    }

    // A Label is the accessible name; without one no aria-label is written.
    [Fact]
    public void Label_is_written_only_when_given()
    {
        Assert.False(RenderComponent<EmailLink>(p => p.Add(x => x.Email, "a@example.com")).Find(".email-link").HasAttribute("aria-label"));
        Assert.Equal("Name", RenderComponent<EmailLink>(p => p.Add(x => x.Email, "a@example.com").Add(x => x.Label, "Name")).Find(".email-link").GetAttribute("aria-label"));
    }
}
