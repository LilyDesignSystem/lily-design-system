using Bunit;
using LilyBlazorHeadless.Components;
using Xunit;

namespace LilyBlazorHeadless.Tests.Components;

public class SubmitInputTests : TestContext
{
    [Fact]
    public void Renders_with_kebab_base_class()
    {
        var cut = RenderComponent<SubmitInput>(p => { });
        var root = cut.Find(".submit-input");
        Assert.NotNull(root);
    }

    [Fact]
    public void CssClass_is_appended_to_kebab_base_class()
    {
        var cut = RenderComponent<SubmitInput>(p => p
            .Add(x => x.CssClass, "extra"));
        var root = cut.Find(".submit-input");
        Assert.Contains("extra", root.GetAttribute("class"));
    }

    [Fact]
    public void AdditionalAttributes_pass_through_to_root()
    {
        var cut = RenderComponent<SubmitInput>(p => p
            .AddUnmatched("data-test", "value"));
        var root = cut.Find(".submit-input");
        Assert.Equal("value", root.GetAttribute("data-test"));
    }

    // P49-T15: the visible text is the consumer's; with none the browser shows its own word, never English from Lily.
    [Fact]
    public void Value_is_the_visible_text_and_has_no_default()
    {
        var cut = RenderComponent<SubmitInput>(p => { });
        Assert.False(cut.Find(".submit-input").HasAttribute("value"));
        cut.SetParametersAndRender(p => p.Add(x => x.Value, "Envoyer"));
        Assert.Equal("Envoyer", cut.Find(".submit-input").GetAttribute("value"));
    }
}
