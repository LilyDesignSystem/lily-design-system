using Bunit;
using LilyBlazorHeadless.Components;
using Microsoft.AspNetCore.Components;
using Xunit;

namespace LilyBlazorHeadless.Tests.Components;

public class ButtonTests : TestContext
{
    [Fact]
    public void Renders_with_kebab_base_class()
    {
        var cut = RenderComponent<Button>(p => p
            .AddChildContent("body"));
        var root = cut.Find(".button");
        Assert.NotNull(root);
    }

    [Fact]
    public void CssClass_is_appended_to_kebab_base_class()
    {
        var cut = RenderComponent<Button>(p => p
            .AddChildContent("body")
            .Add(x => x.CssClass, "extra"));
        var root = cut.Find(".button");
        Assert.Contains("extra", root.GetAttribute("class"));
    }

    [Fact]
    public void AdditionalAttributes_pass_through_to_root()
    {
        var cut = RenderComponent<Button>(p => p
            .AddChildContent("body")
            .AddUnmatched("data-test", "value"));
        var root = cut.Find(".button");
        Assert.Equal("value", root.GetAttribute("data-test"));
    }

    [Fact]
    public void Names_itself_with_aria_label()
    {
        var cut = RenderComponent<Button>(p => p.Add(x => x.Label, "Name"));
        Assert.Equal("Name", cut.Find("button.button").GetAttribute("aria-label"));
    }

    [Fact]
    public void Pending_button_stays_focusable_while_consumer_guard_ignores_second_click()
    {
        var pending = false;
        var starts = 0;
        var cut = RenderComponent<Button>(p => p
            .AddChildContent("Saving")
            .AddUnmatched("aria-busy", "true")
            .AddUnmatched("aria-disabled", "true")
            .AddUnmatched("onclick", EventCallback.Factory.Create(this, () =>
            {
                if (pending) return;
                pending = true;
                starts++;
            })));
        var button = cut.Find("button");

        button.Click();
        button.Click();

        Assert.False(button.HasAttribute("disabled"));
        Assert.False(button.HasAttribute("tabindex"));
        Assert.Equal("true", button.GetAttribute("aria-busy"));
        Assert.Equal("true", button.GetAttribute("aria-disabled"));
        Assert.Equal(1, starts);
    }

    // P96-T38: a theme's staff density (P96-T6) reads data-density on the <button> itself.
    [Fact]
    public void Data_density_reaches_the_button()
    {
        var cut = RenderComponent<Button>(p => p
            .AddChildContent("Save")
            .AddUnmatched("data-density", "more"));
        Assert.Equal("more", cut.Find("button").GetAttribute("data-density"));
    }

    [Fact]
    public void DisabledFocusable_stays_focusable_with_aria_disabled_never_native_disabled()
    {
        var cut = RenderComponent<Button>(p => p
            .AddChildContent("Publish")
            .Add(x => x.DisabledFocusable, true)
            .AddUnmatched("disabled", true));
        var button = cut.Find("button");
        Assert.False(button.HasAttribute("disabled"));
        Assert.Equal("true", button.GetAttribute("aria-disabled"));
    }

    [Fact]
    public void DisabledFocusable_refuses_the_click_and_stops_it()
    {
        var clicks = 0;
        var cut = RenderComponent<Button>(p => p
            .AddChildContent("Publish")
            .Add(x => x.DisabledFocusable, true)
            .AddUnmatched("disabled", true)
            .AddUnmatched("onclick", EventCallback.Factory.Create(this, () => clicks++)));
        var button = cut.Find("button");
        // No handler is attached at all, so bUnit has nothing to trigger.
        Assert.Throws<MissingEventHandlerException>(() => button.Click());
        Assert.Equal(0, clicks);
        // A click's default action (a form submission, implicit or not) and its propagation are stopped.
        Assert.True(button.HasAttribute("blazor:onclick:preventdefault"));
        Assert.True(button.HasAttribute("blazor:onclick:stoppropagation"));
    }

    [Fact]
    public void DisabledFocusable_only_modifies_disabled()
    {
        var clicks = 0;
        var cut = RenderComponent<Button>(p => p
            .AddChildContent("Publish")
            .Add(x => x.DisabledFocusable, true)
            .AddUnmatched("onclick", EventCallback.Factory.Create(this, () => clicks++)));
        var button = cut.Find("button");
        Assert.False(button.HasAttribute("aria-disabled"));
        Assert.False(button.HasAttribute("disabled"));
        Assert.False(button.HasAttribute("blazor:onclick:preventdefault"));
        button.Click();
        Assert.Equal(1, clicks);
    }

    // A disabled attribute that says "not disabled" (null, false, or the string "false" in any case) is not refused;
    // any other value is, as the browser treats any present disabled attribute (tasks.md P96-T35).
    [Theory]
    [InlineData(null, false)]
    [InlineData(false, false)]
    [InlineData("false", false)]
    [InlineData("FALSE", false)]
    [InlineData(true, true)]
    [InlineData("disabled", true)]
    [InlineData("", true)]
    public void DisabledFocusable_refuses_only_a_disabled_value_that_disables(object? disabled, bool refused)
    {
        var cut = RenderComponent<Button>(p => p
            .AddChildContent("Publish")
            .Add(x => x.DisabledFocusable, true)
            .AddUnmatched("disabled", disabled!));
        var button = cut.Find("button");
        Assert.Equal(refused ? "true" : null, button.GetAttribute("aria-disabled"));
        Assert.Equal(refused, button.HasAttribute("blazor:onclick:preventdefault"));
    }

    [Fact]
    public void Without_DisabledFocusable_a_disabled_button_is_natively_disabled()
    {
        var cut = RenderComponent<Button>(p => p
            .AddChildContent("Publish")
            .AddUnmatched("disabled", true));
        var button = cut.Find("button");
        Assert.True(button.HasAttribute("disabled"));
        Assert.False(button.HasAttribute("aria-disabled"));
    }
}
