using System.Linq;
using Bunit;
using LilyBlazorHeadless.Components;
using Xunit;

namespace LilyBlazorHeadless.Tests.Components;

public class InfoStateTests : TestContext
{
    [Fact]
    public void Renders_with_kebab_base_class()
    {
        var cut = RenderComponent<InfoState>(p => p
            .AddChildContent("body"));
        var root = cut.Find(".info-state");
        Assert.NotNull(root);
    }

    [Fact]
    public void CssClass_is_appended_to_kebab_base_class()
    {
        var cut = RenderComponent<InfoState>(p => p
            .AddChildContent("body")
            .Add(x => x.CssClass, "extra"));
        var root = cut.Find(".info-state");
        Assert.Contains("extra", root.GetAttribute("class"));
    }

    [Fact]
    public void AdditionalAttributes_pass_through_to_root()
    {
        var cut = RenderComponent<InfoState>(p => p
            .AddChildContent("body")
            .AddUnmatched("data-test", "value"));
        var root = cut.Find(".info-state");
        Assert.Equal("value", root.GetAttribute("data-test"));
    }

    // P49-T15: Svelte's title, description, illustration and action; children replace them.
    [Fact]
    public void Parts_render_in_order_and_name_the_region()
    {
        var cut = RenderComponent<InfoState>(p => p
            .Add(x => x.Title, "No results")
            .Add(x => x.Description, "Try another word.")
            .Add(x => x.Illustration, b => b.AddContent(0, "img"))
            .Add(x => x.Action, b => b.AddContent(0, "Clear")));
        var section = cut.Find("section.info-state");
        Assert.Equal("No results", section.GetAttribute("aria-label"));
        Assert.Equal(new[] { "info-state-illustration", "info-state-title", "info-state-description", "info-state-action" },
            section.Children.Select(c => c.ClassName).ToArray());
    }

    [Fact]
    public void Title_alone_and_children_instead()
    {
        var alone = RenderComponent<InfoState>(p => p.Add(x => x.Title, "Empty").Add(x => x.Label, "Inbox"));
        Assert.Single(alone.Find("section.info-state").Children);
        Assert.Equal("Inbox", alone.Find("section.info-state").GetAttribute("aria-label"));
        var own = RenderComponent<InfoState>(p => p.Add(x => x.Title, "Ignored").AddChildContent("<p>Mine</p>"));
        Assert.Empty(own.FindAll(".info-state-title"));
        Assert.Equal("Mine", own.Find("section.info-state > p").TextContent);
    }
}
