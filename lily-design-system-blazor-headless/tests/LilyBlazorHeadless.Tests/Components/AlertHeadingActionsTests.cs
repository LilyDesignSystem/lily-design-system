using Bunit;
using LilyBlazorHeadless.Components;
using Microsoft.AspNetCore.Components;
using Xunit;

namespace LilyBlazorHeadless.Tests.Components;

// Alert heading level and actions from the Roadmaps integration (tasks.md P85-T7, finding 21).
public class AlertHeadingActionsTests : TestContext
{
    [Theory]
    [InlineData(1)]
    [InlineData(2)]
    [InlineData(3)]
    [InlineData(4)]
    [InlineData(5)]
    [InlineData(6)]
    public void HeadingLevel_renders_a_real_heading(int level)
    {
        var cut = RenderComponent<Alert>(p => p.Add(x => x.Heading, "Could not load").Add(x => x.HeadingLevel, level));
        Assert.Equal("Could not load", cut.Find($"h{level}.alert-heading").TextContent);
        Assert.Empty(cut.FindAll("strong"));
    }

    [Fact]
    public void Without_HeadingLevel_the_heading_stays_p_strong_and_there_are_no_actions()
    {
        var cut = RenderComponent<Alert>(p => p.Add(x => x.Heading, "Saved"));
        Assert.Equal("Saved", cut.Find("p > strong").TextContent);
        Assert.Empty(cut.FindAll(".alert-actions"));
    }

    [Fact]
    public void Actions_render_after_the_message()
    {
        RenderFragment actions = b => { b.OpenElement(0, "button"); b.AddContent(1, "Retry"); b.CloseElement(); };
        var cut = RenderComponent<Alert>(p => p.Add(x => x.Heading, "Out of date").Add(x => x.Actions, actions));
        var last = cut.Find(".alert").LastElementChild!;
        Assert.Equal("alert-actions", last.ClassName);
        Assert.Equal("Retry", last.TextContent);
    }
}
