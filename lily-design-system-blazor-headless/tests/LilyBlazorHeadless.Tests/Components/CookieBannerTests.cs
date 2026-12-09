using Bunit;
using LilyBlazorHeadless.Components;
using Microsoft.AspNetCore.Components;
using Xunit;

namespace LilyBlazorHeadless.Tests.Components;

public class CookieBannerTests : TestContext
{
    public CookieBannerTests() => JSInterop.Mode = JSRuntimeMode.Loose;

    private IRenderedComponent<CookieBanner> Banner(Action<ComponentParameterCollectionBuilder<CookieBanner>>? more = null) =>
        RenderComponent<CookieBanner>(p =>
        {
            p.Add(x => x.Label, "Cookies on Example")
                .Add(x => x.AcceptLabel, "Accept additional cookies")
                .Add(x => x.RejectLabel, "Reject additional cookies")
                .AddChildContent("<p>May we?</p>")
                .Add(x => x.Accepted, "<p>You accepted.</p>")
                .Add(x => x.Rejected, "<p>You rejected.</p>");
            more?.Invoke(p);
        });

    [Fact]
    public void Is_a_named_section_with_two_buttons_and_the_question_showing()
    {
        var cut = Banner(p => p.Add(x => x.CssClass, "extra").AddUnmatched("data-test", "value"));
        var section = cut.Find("section.cookie-banner.extra");
        Assert.Equal("Cookies on Example", section.GetAttribute("aria-label"));
        Assert.Equal("value", section.GetAttribute("data-test"));
        Assert.False(section.HasAttribute("data-decision"));
        Assert.False(section.HasAttribute("hidden"));
        Assert.Equal("Accept additional cookies", cut.Find(".cookie-banner-accept").TextContent);
        Assert.Equal("button", cut.Find(".cookie-banner-reject").GetAttribute("type"));
        Assert.False(cut.Find(".cookie-banner-question").HasAttribute("hidden"));
        Assert.True(cut.Find(".cookie-banner-accepted").HasAttribute("hidden"));
        Assert.True(cut.Find(".cookie-banner-rejected").HasAttribute("hidden"));
        Assert.Empty(cut.FindAll(".cookie-banner-hide"));
    }

    [Theory]
    [InlineData(".cookie-banner-accept", "accepted")]
    [InlineData(".cookie-banner-reject", "rejected")]
    public void A_choice_records_it_and_shows_and_focuses_its_confirmation(string button, string decision)
    {
        string? reported = null;
        var cut = Banner(p => p.Add(x => x.DecisionChanged, EventCallback.Factory.Create<string?>(this, d => reported = d)));
        cut.Find(button).Click();
        Assert.Equal(decision, reported);
        Assert.Equal(decision, cut.Find("section").GetAttribute("data-decision"));
        Assert.True(cut.Find(".cookie-banner-question").HasAttribute("hidden"));
        Assert.False(cut.Find($".cookie-banner-{decision}").HasAttribute("hidden"));
        var focus = Assert.Single(JSInterop.Invocations, i => i.Identifier == "Blazor._internal.domWrapper.focus");
        Assert.NotNull(focus);
    }

    [Fact]
    public void A_decision_given_from_outside_shows_its_confirmation()
    {
        var cut = Banner(p => p.Add(x => x.Decision, CookieBanner.RejectedValue));
        Assert.False(cut.Find(".cookie-banner-rejected").HasAttribute("hidden"));
        Assert.True(cut.Find(".cookie-banner-question").HasAttribute("hidden"));
        Assert.Empty(JSInterop.Invocations);
    }

    [Fact]
    public void HideLabel_gives_a_hide_button_after_a_choice_which_hides_the_banner()
    {
        var hidden = false;
        var cut = Banner(p => p.Add(x => x.HideLabel, "Hide this message")
            .Add(x => x.HiddenChanged, EventCallback.Factory.Create<bool>(this, h => hidden = h)));
        Assert.True(cut.Find(".cookie-banner-hide").HasAttribute("hidden"));
        cut.Find(".cookie-banner-accept").Click();
        Assert.False(cut.Find(".cookie-banner-hide").HasAttribute("hidden"));
        cut.Find(".cookie-banner-hide").Click();
        Assert.True(hidden);
        Assert.True(cut.Find("section").HasAttribute("hidden"));
    }
}
