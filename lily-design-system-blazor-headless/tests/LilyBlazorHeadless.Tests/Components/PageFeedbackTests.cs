using Bunit;
using LilyBlazorHeadless.Components;
using Microsoft.AspNetCore.Components;
using Xunit;

namespace LilyBlazorHeadless.Tests.Components;

public class PageFeedbackTests : TestContext
{
    public PageFeedbackTests() => JSInterop.Mode = JSRuntimeMode.Loose;

    private IRenderedComponent<PageFeedback> Feedback(Action<ComponentParameterCollectionBuilder<PageFeedback>>? more = null) =>
        RenderComponent<PageFeedback>(p =>
        {
            p.Add(x => x.Label, "Page feedback")
                .Add(x => x.YesLabel, "Yes")
                .Add(x => x.NoLabel, "No")
                .AddChildContent("<p>Is this page useful?</p>")
                .Add(x => x.YesResponse, "<p>Thanks.</p>")
                .Add(x => x.NoResponse, "<p>What was wrong?</p>");
            more?.Invoke(p);
        });

    [Fact]
    public void Is_a_named_section_with_yes_and_no_buttons_and_the_question_showing()
    {
        var cut = Feedback(p => p.Add(x => x.CssClass, "extra").AddUnmatched("data-test", "value"));
        var section = cut.Find("section.page-feedback.extra");
        Assert.Equal("Page feedback", section.GetAttribute("aria-label"));
        Assert.Equal("value", section.GetAttribute("data-test"));
        Assert.False(section.HasAttribute("data-answer"));
        Assert.Equal("Yes", cut.Find(".page-feedback-yes").TextContent);
        Assert.Equal("button", cut.Find(".page-feedback-no").GetAttribute("type"));
        Assert.False(cut.Find(".page-feedback-question").HasAttribute("hidden"));
        Assert.True(cut.Find(".page-feedback-yes-response").HasAttribute("hidden"));
    }

    [Theory]
    [InlineData(".page-feedback-yes", "yes")]
    [InlineData(".page-feedback-no", "no")]
    public void An_answer_records_it_and_shows_and_focuses_its_response(string button, string answer)
    {
        string? reported = null;
        var cut = Feedback(p => p.Add(x => x.AnswerChanged, EventCallback.Factory.Create<string?>(this, a => reported = a)));
        cut.Find(button).Click();
        Assert.Equal(answer, reported);
        Assert.Equal(answer, cut.Find("section").GetAttribute("data-answer"));
        Assert.True(cut.Find(".page-feedback-question").HasAttribute("hidden"));
        Assert.False(cut.Find($".page-feedback-{answer}-response").HasAttribute("hidden"));
        Assert.Single(JSInterop.Invocations, i => i.Identifier == "Blazor._internal.domWrapper.focus");
    }

    [Fact]
    public void An_answer_given_from_outside_shows_its_response()
    {
        var cut = Feedback(p => p.Add(x => x.Answer, PageFeedback.NoValue));
        Assert.False(cut.Find(".page-feedback-no-response").HasAttribute("hidden"));
        Assert.Empty(JSInterop.Invocations);
    }
}
