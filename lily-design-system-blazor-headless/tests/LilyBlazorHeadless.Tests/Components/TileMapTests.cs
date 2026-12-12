using System.Linq;
using Bunit;
using LilyBlazorHeadless.Components;
using Xunit;

namespace LilyBlazorHeadless.Tests.Components;

// The keys live in TileMap.razor.js (bUnit runs no JavaScript); tests/js/tile-map.test.mjs tests them.
public class TileMapTests : TestContext
{
    public TileMapTests()
    {
        var module = JSInterop.SetupModule(TileMap.ModulePath);
        module.SetupModule("attach", _ => true);
    }

    [Fact]
    public void Renders_with_kebab_base_class()
    {
        var cut = RenderComponent<TileMap>(p => p
            .AddChildContent("body"));
        var root = cut.Find(".tile-map");
        Assert.NotNull(root);
    }

    [Fact]
    public void CssClass_is_appended_to_kebab_base_class()
    {
        var cut = RenderComponent<TileMap>(p => p
            .AddChildContent("body")
            .Add(x => x.CssClass, "extra"));
        var root = cut.Find(".tile-map");
        Assert.Contains("extra", root.GetAttribute("class"));
    }

    [Fact]
    public void AdditionalAttributes_pass_through_to_root()
    {
        var cut = RenderComponent<TileMap>(p => p
            .AddChildContent("body")
            .AddUnmatched("data-test", "value"));
        var root = cut.Find(".tile-map");
        Assert.Equal("value", root.GetAttribute("data-test"));
    }

    [Fact]
    public void Reads_every_place_and_its_value_without_the_drawing()
    {
        // P80-T9: a labelled group, never an img, which would hide the tiles from assistive technology.
        var cut = RenderComponent<TileMap>(p => p
            .Add(x => x.Label, "Regions")
            .AddChildContent("<button data-tile>North, 12</button><button data-tile aria-label=\"South, 7\">S</button>"));
        var map = cut.Find(".tile-map");
        Assert.Equal("group", map.GetAttribute("role"));
        Assert.Equal("Regions", map.GetAttribute("aria-label"));
        Assert.Equal("tile map", map.GetAttribute("aria-roledescription"));
        var names = cut.FindAll("[data-tile]").Select(t => t.GetAttribute("aria-label") ?? t.TextContent.Trim()).ToArray();
        Assert.Equal(new[] { "North, 12", "South, 7" }, names);
    }

    [Fact]
    public void Attaches_the_keyboard_module_to_the_map()
    {
        RenderComponent<TileMap>(p => p.AddChildContent("body"));
        Assert.Contains(JSInterop.Invocations, i => i.Identifier == "import" && (string?)i.Arguments[0] == TileMap.ModulePath);
        Assert.Contains(JSInterop.Invocations, i => i.Identifier == "attach");
    }
}
