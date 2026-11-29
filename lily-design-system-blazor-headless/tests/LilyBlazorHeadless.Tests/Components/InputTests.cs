using Bunit;
using LilyBlazorHeadless.Components;
using Xunit;

namespace LilyBlazorHeadless.Tests.Components;

public class InputTests : TestContext
{
    [Fact]
    public void Renders_with_kebab_base_class()
    {
        var cut = RenderComponent<Input>(p => { });
        var root = cut.Find(".input");
        Assert.NotNull(root);
    }

    [Fact]
    public void CssClass_is_appended_to_kebab_base_class()
    {
        var cut = RenderComponent<Input>(p => p
            .Add(x => x.CssClass, "extra"));
        var root = cut.Find(".input");
        Assert.Contains("extra", root.GetAttribute("class"));
    }

    [Fact]
    public void AdditionalAttributes_pass_through_to_root()
    {
        var cut = RenderComponent<Input>(p => p
            .AddUnmatched("data-test", "value"));
        var root = cut.Find(".input");
        Assert.Equal("value", root.GetAttribute("data-test"));
    }

    // P49-T15: Svelte's type.
    [Fact]
    public void Type_defaults_to_text_and_can_be_set()
    {
        var cut = RenderComponent<Input>(p => p.Add(x => x.Label, "Name"));
        Assert.Equal("text", cut.Find(".input").GetAttribute("type"));
        cut.SetParametersAndRender(p => p.Add(x => x.Type, "email"));
        Assert.Equal("email", cut.Find(".input").GetAttribute("type"));
    }
}
