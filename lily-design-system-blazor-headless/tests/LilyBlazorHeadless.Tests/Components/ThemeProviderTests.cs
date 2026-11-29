using System.Collections.Generic;
using System.Threading.Tasks;
using Bunit;
using LilyBlazorHeadless.Components;
using Xunit;

namespace LilyBlazorHeadless.Tests.Components;

public class ThemeProviderTests : TestContext
{
    [Fact]
    public void Renders_with_kebab_base_class()
    {
        var cut = RenderComponent<ThemeProvider>(p => p
            .AddChildContent("body"));
        var root = cut.Find(".theme-provider");
        Assert.NotNull(root);
    }

    [Fact]
    public void CssClass_is_appended_to_kebab_base_class()
    {
        var cut = RenderComponent<ThemeProvider>(p => p
            .AddChildContent("body")
            .Add(x => x.CssClass, "extra"));
        var root = cut.Find(".theme-provider");
        Assert.Contains("extra", root.GetAttribute("class"));
    }

    [Fact]
    public void AdditionalAttributes_pass_through_to_root()
    {
        var cut = RenderComponent<ThemeProvider>(p => p
            .AddChildContent("body")
            .AddUnmatched("data-test", "value"));
        var root = cut.Find(".theme-provider");
        Assert.Equal("value", root.GetAttribute("data-test"));
    }

    // P49-T15: Svelte's theme and base.
    [Fact]
    public void Theme_flattens_to_custom_properties_and_base_is_data_theme()
    {
        var theme = new Dictionary<string, object?>
        {
            ["color"] = new Dictionary<string, object?> { ["primary"] = "#2563eb", ["none"] = null },
            ["space"] = new Dictionary<string, object?> { ["md"] = "1rem" },
            ["ratio"] = 1.5,
            ["list"] = new[] { "a", "b" },
        };
        var cut = RenderComponent<ThemeProvider>(p => p.Add(x => x.Theme, theme).Add(x => x.Base, "dark").AddChildContent("x"));
        var root = cut.Find(".theme-provider");
        Assert.Equal("dark", root.GetAttribute("data-theme"));
        Assert.Equal("display: contents; --theme-color-primary: #2563eb; --theme-space-md: 1rem; --theme-ratio: 1.5;", root.GetAttribute("style"));
        var plain = RenderComponent<ThemeProvider>(p => p.AddChildContent("x")).Find(".theme-provider");
        Assert.Equal("light", plain.GetAttribute("data-theme"));
        Assert.Equal("display: contents;", plain.GetAttribute("style"));
    }
}
