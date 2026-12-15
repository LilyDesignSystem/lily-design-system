using Bunit;
using LilyBlazorHeadless.Components;
using Xunit;

namespace LilyBlazorHeadless.Tests.Components;

// Visible names from the Roadmaps integration (tasks.md P85-T6, findings 29 and 34): an empty Label renders no aria-label, so a
// <label for>, a heading (aria-labelledby) or a caption names the element.
public class VisibleNamesTests : TestContext
{
    [Fact]
    public void An_empty_label_renders_no_aria_label()
    {
        Assert.False(RenderComponent<TextInput>().Find("input").HasAttribute("aria-label"));
        Assert.False(RenderComponent<RadioInput>().Find("input").HasAttribute("aria-label"));
        Assert.False(RenderComponent<CheckboxInput>().Find("input").HasAttribute("aria-label"));
        Assert.False(RenderComponent<Form>().Find("form").HasAttribute("aria-label"));
        Assert.False(RenderComponent<Table>().Find("table").HasAttribute("aria-label"));
    }
}
