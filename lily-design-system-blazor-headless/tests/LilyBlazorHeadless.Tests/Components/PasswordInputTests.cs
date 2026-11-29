using Bunit;
using LilyBlazorHeadless.Components;
using Xunit;

namespace LilyBlazorHeadless.Tests.Components;

public class PasswordInputTests : TestContext
{
    [Fact]
    public void Renders_with_kebab_base_class()
    {
        var cut = RenderComponent<PasswordInput>(p => { });
        var root = cut.Find(".password-input");
        Assert.NotNull(root);
    }

    [Fact]
    public void CssClass_is_appended_to_kebab_base_class()
    {
        var cut = RenderComponent<PasswordInput>(p => p
            .Add(x => x.CssClass, "extra"));
        var root = cut.Find(".password-input");
        Assert.Contains("extra", root.GetAttribute("class"));
    }

    [Fact]
    public void AdditionalAttributes_pass_through_to_root()
    {
        var cut = RenderComponent<PasswordInput>(p => p
            .AddUnmatched("data-test", "value"));
        var root = cut.Find(".password-input");
        Assert.Equal("value", root.GetAttribute("data-test"));
    }

    [Fact]
    public void Names_itself_with_aria_label()
    {
        var cut = RenderComponent<PasswordInput>(p => p.Add(x => x.Label, "Name"));
        Assert.Equal("Name", cut.Find("input.password-input").GetAttribute("aria-label"));
    }

    // P49-T15: Svelte's autocomplete hint.
    [Fact]
    public void Autocomplete_defaults_to_current_password_and_can_be_set()
    {
        var cut = RenderComponent<PasswordInput>(p => p.Add(x => x.Label, "Password"));
        Assert.Equal("current-password", cut.Find(".password-input").GetAttribute("autocomplete"));
        cut.SetParametersAndRender(p => p.Add(x => x.Autocomplete, "new-password"));
        Assert.Equal("new-password", cut.Find(".password-input").GetAttribute("autocomplete"));
    }
}
