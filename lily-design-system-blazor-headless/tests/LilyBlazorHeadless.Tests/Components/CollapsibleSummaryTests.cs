using Bunit;
using LilyBlazorHeadless.Components;
using Microsoft.AspNetCore.Components;
using Xunit;

namespace LilyBlazorHeadless.Tests.Components;

// Collapsible from the Roadmaps integration (tasks.md P85-T7, finding 27): the summary can be markup.
public class CollapsibleSummaryTests : TestContext
{
    public CollapsibleSummaryTests() => JSInterop.Mode = JSRuntimeMode.Loose;

    [Fact]
    public void SummaryContent_renders_inside_summary_and_replaces_the_text()
    {
        RenderFragment markup = b => { b.OpenElement(0, "h3"); b.AddContent(1, "Clinic A"); b.CloseElement(); };
        var cut = RenderComponent<Collapsible>(p => p.Add(x => x.Summary, "Ignored").Add(x => x.SummaryContent, markup));
        Assert.Equal("Clinic A", cut.Find("summary h3").TextContent);
        Assert.DoesNotContain("Ignored", cut.Find("summary").TextContent);
    }

    [Fact]
    public void Without_SummaryContent_the_summary_is_the_text()
    {
        var cut = RenderComponent<Collapsible>(p => p.Add(x => x.Summary, "More"));
        Assert.Equal("More", cut.Find("summary").TextContent);
    }
}
