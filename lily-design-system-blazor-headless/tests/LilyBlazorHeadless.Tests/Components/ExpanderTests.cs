using Bunit;
using LilyBlazorHeadless.Components;
using Xunit;

namespace LilyBlazorHeadless.Tests.Components;

public class ExpanderTests : TestContext
{
    public ExpanderTests() => JSInterop.Mode = JSRuntimeMode.Loose;

    private IRenderedComponent<Expander> Make(Action<ComponentParameterCollectionBuilder<Expander>>? more = null) =>
        RenderComponent<Expander>(p =>
        {
            p.Add(x => x.Label, "More");
            more?.Invoke(p);
        });

    [Fact]
    public void Renders_with_kebab_base_class() => Assert.NotNull(Make().Find("div.expander"));

    [Fact]
    public void CssClass_is_appended_to_kebab_base_class() =>
        Assert.Contains("extra", Make(p => p.Add(x => x.CssClass, "extra")).Find("div.expander").GetAttribute("class"));

    [Fact]
    public void AdditionalAttributes_pass_through_to_root() =>
        Assert.Equal("value", Make(p => p.AddUnmatched("data-test", "value")).Find("div.expander").GetAttribute("data-test"));

    [Fact]
    public void The_button_controls_a_region_that_exists_only_while_expanded()
    {
        var cut = Make(p => p.AddChildContent("body"));
        var button = cut.Find("button");
        Assert.Equal("button", button.GetAttribute("type"));
        Assert.Equal("false", button.GetAttribute("aria-expanded"));
        Assert.Equal("More", button.TextContent);
        Assert.Empty(cut.FindAll("[role=region]"));
        button.Click();
        var region = cut.Find("[role=region]");
        Assert.Equal("true", cut.Find("button").GetAttribute("aria-expanded"));
        Assert.Equal(region.Id, cut.Find("button").GetAttribute("aria-controls"));
        Assert.Equal("More", region.GetAttribute("aria-label"));
        Assert.Equal("body", region.TextContent);
    }

    // The stable sub-classes a theme styles (components/expander; tasks.md P96-T75).
    [Fact]
    public void The_button_and_the_content_carry_their_sub_classes()
    {
        var cut = Make(p => p.Add(x => x.Expanded, true));
        Assert.Equal("expander-trigger", cut.Find("button").GetAttribute("class"));
        Assert.Equal("expander-content", cut.Find("[role=region]").GetAttribute("class"));
    }

    // trigger, actions and region, as in the Svelte and React catalogs (tasks.md P96-T75).
    [Fact]
    public void Trigger_is_the_buttons_content_and_actions_sit_beside_it()
    {
        var cut = Make(p => p.Add(x => x.Expanded, true)
            .Add(x => x.Trigger, "Summary")
            .Add(x => x.Actions, "<button type=\"button\" data-clear>Clear</button>"));
        var button = cut.Find("button.expander-trigger");
        Assert.Equal("Summary", button.TextContent.Trim());
        Assert.Equal("expander-actions", cut.Find("[data-clear]").ParentElement!.ClassName);
        Assert.Equal("expander-content", cut.Find(".expander-actions").NextElementSibling!.ClassName);
    }

    [Fact]
    public void Without_them_the_button_shows_the_label_and_there_is_no_actions_wrapper()
    {
        var cut = Make();
        Assert.Equal("More", cut.Find("button").TextContent.Trim());
        Assert.Empty(cut.FindAll(".expander-actions"));
    }

    [Fact]
    public void Region_false_leaves_the_content_unnamed()
    {
        var cut = Make(p => p.Add(x => x.Expanded, true).Add(x => x.Region, false));
        var content = cut.Find(".expander-content");
        Assert.False(content.HasAttribute("role"));
        Assert.False(content.HasAttribute("aria-label"));
        Assert.Equal(content.Id, cut.Find("button").GetAttribute("aria-controls"));
    }

    [Fact]
    public void Toggling_reports()
    {
        bool? seen = null;
        var cut = Make(p => p.Add(x => x.ExpandedChanged, (bool v) => seen = v));
        cut.Find("button").Click();
        Assert.True(seen);
        cut.Find("button").Click();
        Assert.False(seen);
    }
}
