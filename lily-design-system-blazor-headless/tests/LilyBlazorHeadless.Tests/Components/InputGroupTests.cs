using Bunit;
using LilyBlazorHeadless.Components;
using Xunit;

namespace LilyBlazorHeadless.Tests.Components;

public class InputGroupTests : TestContext
{
    [Fact]
    public void Renders_with_kebab_base_class()
    {
        var cut = RenderComponent<InputGroup>(p => p
            .AddChildContent("body"));
        var root = cut.Find(".input-group");
        Assert.NotNull(root);
    }

    [Fact]
    public void CssClass_is_appended_to_kebab_base_class()
    {
        var cut = RenderComponent<InputGroup>(p => p
            .AddChildContent("body")
            .Add(x => x.CssClass, "extra"));
        var root = cut.Find(".input-group");
        Assert.Contains("extra", root.GetAttribute("class"));
    }

    [Fact]
    public void AdditionalAttributes_pass_through_to_root()
    {
        var cut = RenderComponent<InputGroup>(p => p
            .AddChildContent("body")
            .AddUnmatched("data-test", "value"));
        var root = cut.Find(".input-group");
        Assert.Equal("value", root.GetAttribute("data-test"));
    }

    // P49-T15: Svelte's prefix and suffix.
    [Fact]
    public void Prefix_and_suffix_surround_the_input()
    {
        var cut = RenderComponent<InputGroup>(p => p
            .Add(x => x.Prefix, b => b.AddContent(0, "£"))
            .Add(x => x.Suffix, b => b.AddContent(0, "per week"))
            .AddChildContent("<input>"));
        Assert.Equal("£", cut.Find(".input-group > .input-group-prefix").TextContent);
        Assert.Equal("per week", cut.Find(".input-group > .input-group-suffix").TextContent);
    }

    [Fact]
    public void No_prefix_or_suffix_renders_neither()
    {
        var cut = RenderComponent<InputGroup>(p => p.AddChildContent("<input>"));
        Assert.Empty(cut.FindAll(".input-group-prefix, .input-group-suffix"));
    }

    // A Label is the accessible name; without one no aria-label is written.
    [Fact]
    public void Label_is_written_only_when_given()
    {
        Assert.False(RenderComponent<InputGroup>(p => p.AddChildContent("<input>")).Find(".input-group").HasAttribute("aria-label"));
        Assert.Equal("Name", RenderComponent<InputGroup>(p => p.AddChildContent("<input>").Add(x => x.Label, "Name")).Find(".input-group").GetAttribute("aria-label"));
    }
}
