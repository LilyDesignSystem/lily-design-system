using Bunit;
using LilyBlazorHeadless.Components;
using Xunit;

namespace LilyBlazorHeadless.Tests.Components;

// Visible names from the Roadmaps integration (tasks.md P85-T6, findings 29 and 34): an empty Label renders no aria-label, so a
// <label for>, a heading (aria-labelledby) or a caption names the element.
public class VisibleNamesTests : BunitContext
{
    [Fact]
    public void An_empty_label_renders_no_aria_label()
    {
        Assert.False(Render<TextInput>().Find("input").HasAttribute("aria-label"));
        Assert.False(Render<RadioInput>().Find("input").HasAttribute("aria-label"));
        Assert.False(Render<CheckboxInput>().Find("input").HasAttribute("aria-label"));
        Assert.False(Render<Form>().Find("form").HasAttribute("aria-label"));
        Assert.False(Render<Table>().Find("table").HasAttribute("aria-label"));
    }

    [Fact]
    public void A_label_still_names_the_table()
    {
        var table = Render<Table>(p => p.Add(x => x.Label, "Clinics")).Find("table");
        Assert.Equal("Clinics", table.GetAttribute("aria-label"));
    }
}
