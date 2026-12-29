using Bunit;
using LilyBlazorHeadless.Components;
using Xunit;

namespace LilyBlazorHeadless.Tests.Components;

// Live regions from the Roadmaps integration (tasks.md P85-T5, findings 16 and 20): an empty region has no text at all, so a
// note added later is announced; Live="none" keeps the role and leaves aria-live out, so a modal manager can hide it.
public class LiveRegionEmptyTests : BunitContext
{
    [Fact]
    public void Empty_regions_have_no_text()
    {
        Assert.Equal("", Render<Alert>().Find(".alert").TextContent);
        Assert.Equal("", Render<Notification>().Find(".notification").TextContent);
        Assert.Equal("", Render<Toast>().Find(".toast").TextContent);
    }

    [Fact]
    public void Live_none_keeps_the_role_and_renders_no_aria_live()
    {
        var alert = Render<Alert>(p => p.Add(x => x.Live, "none")).Find(".alert");
        Assert.Equal("alert", alert.GetAttribute("role"));
        Assert.False(alert.HasAttribute("aria-live"));
        var notification = Render<Notification>(p => p.Add(x => x.Live, "none")).Find(".notification");
        Assert.Equal("status", notification.GetAttribute("role"));
        Assert.False(notification.HasAttribute("aria-live"));
        var toast = Render<Toast>(p => p.Add(x => x.Live, "none")).Find(".toast");
        Assert.Equal("status", toast.GetAttribute("role"));
        Assert.False(toast.HasAttribute("aria-live"));
    }
}
