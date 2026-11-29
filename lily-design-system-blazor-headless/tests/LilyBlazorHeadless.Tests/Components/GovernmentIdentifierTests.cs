using Bunit;
using LilyBlazorHeadless.Components;
using Xunit;

namespace LilyBlazorHeadless.Tests.Components;

public class GovernmentIdentifierTests : TestContext
{
    [Fact]
    public void Renders_with_kebab_base_class()
    {
        var cut = RenderComponent<GovernmentIdentifier>(p => p
            .AddChildContent("body"));
        var root = cut.Find(".government-identifier");
        Assert.NotNull(root);
    }

    [Fact]
    public void CssClass_is_appended_to_kebab_base_class()
    {
        var cut = RenderComponent<GovernmentIdentifier>(p => p
            .AddChildContent("body")
            .Add(x => x.CssClass, "extra"));
        var root = cut.Find(".government-identifier");
        Assert.Contains("extra", root.GetAttribute("class"));
    }

    [Fact]
    public void AdditionalAttributes_pass_through_to_root()
    {
        var cut = RenderComponent<GovernmentIdentifier>(p => p
            .AddChildContent("body")
            .AddUnmatched("data-test", "value"));
        var root = cut.Find(".government-identifier");
        Assert.Equal("value", root.GetAttribute("data-test"));
    }

    // P49-T15: Svelte's agency, logo, description and links.
    [Fact]
    public void Masthead_and_links()
    {
        var cut = RenderComponent<GovernmentIdentifier>(p => p.Add(x => x.Label, "Agency").Add(x => x.AgencyName, "Health Agency").Add(x => x.AgencyHref, "/about").Add(x => x.LogoUrl, "/l.svg").Add(x => x.LogoAlt, "Health Agency").Add(x => x.Description, "An official site").AddChildContent("<a href='/a'>Accessibility</a>"));
        Assert.Equal("/about", cut.Find(".government-identifier-masthead .government-identifier-agency > a").GetAttribute("href"));
        Assert.Equal("Health Agency", cut.Find(".government-identifier-logo").GetAttribute("alt"));
        Assert.Equal("An official site", cut.Find(".government-identifier-description").TextContent);
        Assert.Equal("Agency", cut.Find("nav.government-identifier-links").GetAttribute("aria-label"));
        var plain = RenderComponent<GovernmentIdentifier>(p => p.Add(x => x.Label, "Agency").Add(x => x.AgencyName, "Health Agency"));
        Assert.Equal("Health Agency", plain.Find(".government-identifier-agency > span").TextContent);
        Assert.Empty(plain.FindAll(".government-identifier-logo, .government-identifier-description, nav"));
        Assert.Empty(RenderComponent<GovernmentIdentifier>(p => p.Add(x => x.Label, "Agency").AddChildContent("x")).FindAll(".government-identifier-masthead"));
    }
}
