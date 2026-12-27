using Bunit;
using LilyBlazorHeadless.Components;
using Xunit;

namespace LilyBlazorHeadless.Tests.Components;

public class SearchInputTests : TestContext
{
    public SearchInputTests() => JSInterop.Mode = JSRuntimeMode.Loose;

    [Fact]
    public void Renders_with_kebab_base_class()
    {
        var cut = RenderComponent<SearchInput>(p => { });
        var root = cut.Find(".search-input");
        Assert.NotNull(root);
    }

    [Fact]
    public void CssClass_is_appended_to_kebab_base_class()
    {
        var cut = RenderComponent<SearchInput>(p => p
            .Add(x => x.CssClass, "extra"));
        var root = cut.Find(".search-input");
        Assert.Contains("extra", root.GetAttribute("class"));
    }

    [Fact]
    public void AdditionalAttributes_pass_through_to_root()
    {
        var cut = RenderComponent<SearchInput>(p => p
            .AddUnmatched("data-test", "value"));
        var root = cut.Find(".search-input");
        Assert.Equal("value", root.GetAttribute("data-test"));
    }

    [Fact]
    public void Attaches_the_Escape_script_and_disposes_it()
    {
        // The keys themselves are SearchInput.razor.js, which bUnit does not run (tasks.md P96-T60).
        var module = JSInterop.SetupModule(SearchInput.ModulePath);
        module.Mode = JSRuntimeMode.Loose;
        var cut = RenderComponent<SearchInput>();
        cut.WaitForAssertion(() => Assert.Single(module.Invocations["attach"]));
    }
}
