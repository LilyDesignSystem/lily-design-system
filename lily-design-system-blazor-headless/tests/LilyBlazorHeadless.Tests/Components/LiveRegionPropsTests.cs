using AngleSharp.Dom;
using Bunit;
using LilyBlazorHeadless.Components;
using Microsoft.AspNetCore.Components;
using Xunit;

namespace LilyBlazorHeadless.Tests.Components;

// The live-region parameters (2026-12-14): every component that renders aria-live takes Live ("polite", "assertive" or
// "off") and Atomic (aria-atomic). The default is unchanged: each keeps the aria-live it had, and only Alert and
// StreamingText render aria-atomic="true" unless Atomic is set.
public class LiveRegionPropsTests : TestContext
{
    public LiveRegionPropsTests() => JSInterop.Mode = JSRuntimeMode.Loose;

    private IElement Render<T>(params ComponentParameter[] parameters) where T : IComponent =>
        RenderComponent<T>(parameters).Find("[aria-live]");

    [Fact]
    public void Alert_keeps_its_defaults_and_renders_live_and_atomic()
    {
        var plain = Render<Alert>();
        Assert.Equal("assertive", plain.GetAttribute("aria-live"));
        Assert.Equal("true", plain.GetAttribute("aria-atomic"));
        var set = Render<Alert>(ComponentParameter.CreateParameter("Live", "off"), ComponentParameter.CreateParameter("Atomic", false));
        Assert.Equal("off", set.GetAttribute("aria-live"));
        Assert.Equal("false", set.GetAttribute("aria-atomic"));
        var whole = Render<Alert>(ComponentParameter.CreateParameter("Atomic", true));
        Assert.Equal("true", whole.GetAttribute("aria-atomic"));
    }

    [Fact]
    public void Banner_keeps_its_defaults_and_renders_live_and_atomic()
    {
        var plain = Render<Banner>(ComponentParameter.CreateParameter("Label", "Notice"));
        Assert.Equal("polite", plain.GetAttribute("aria-live"));
        Assert.Null(plain.GetAttribute("aria-atomic"));
        var set = Render<Banner>(ComponentParameter.CreateParameter("Label", "Notice"), ComponentParameter.CreateParameter("Live", "off"), ComponentParameter.CreateParameter("Atomic", false));
        Assert.Equal("off", set.GetAttribute("aria-live"));
        Assert.Equal("false", set.GetAttribute("aria-atomic"));
        var whole = Render<Banner>(ComponentParameter.CreateParameter("Label", "Notice"), ComponentParameter.CreateParameter("Atomic", true));
        Assert.Equal("true", whole.GetAttribute("aria-atomic"));
    }

    [Fact]
    public void BeachBall_keeps_its_defaults_and_renders_live_and_atomic()
    {
        var plain = Render<BeachBall>(ComponentParameter.CreateParameter("Label", "Busy"));
        Assert.Equal("polite", plain.GetAttribute("aria-live"));
        Assert.Null(plain.GetAttribute("aria-atomic"));
        var set = Render<BeachBall>(ComponentParameter.CreateParameter("Label", "Busy"), ComponentParameter.CreateParameter("Live", "off"), ComponentParameter.CreateParameter("Atomic", false));
        Assert.Equal("off", set.GetAttribute("aria-live"));
        Assert.Equal("false", set.GetAttribute("aria-atomic"));
        var whole = Render<BeachBall>(ComponentParameter.CreateParameter("Label", "Busy"), ComponentParameter.CreateParameter("Atomic", true));
        Assert.Equal("true", whole.GetAttribute("aria-atomic"));
    }

    [Fact]
    public void FileUpload_keeps_its_defaults_and_renders_live_and_atomic()
    {
        var plain = Render<FileUpload>(ComponentParameter.CreateParameter("Label", "Upload"));
        Assert.Equal("polite", plain.GetAttribute("aria-live"));
        Assert.Null(plain.GetAttribute("aria-atomic"));
        var set = Render<FileUpload>(ComponentParameter.CreateParameter("Label", "Upload"), ComponentParameter.CreateParameter("Live", "off"), ComponentParameter.CreateParameter("Atomic", false));
        Assert.Equal("off", set.GetAttribute("aria-live"));
        Assert.Equal("false", set.GetAttribute("aria-atomic"));
        var whole = Render<FileUpload>(ComponentParameter.CreateParameter("Label", "Upload"), ComponentParameter.CreateParameter("Atomic", true));
        Assert.Equal("true", whole.GetAttribute("aria-atomic"));
    }

    [Fact]
    public void Loading_keeps_its_defaults_and_renders_live_and_atomic()
    {
        var plain = Render<Loading>(ComponentParameter.CreateParameter("Label", "Busy"));
        Assert.Equal("polite", plain.GetAttribute("aria-live"));
        Assert.Null(plain.GetAttribute("aria-atomic"));
        var set = Render<Loading>(ComponentParameter.CreateParameter("Label", "Busy"), ComponentParameter.CreateParameter("Live", "off"), ComponentParameter.CreateParameter("Atomic", false));
        Assert.Equal("off", set.GetAttribute("aria-live"));
        Assert.Equal("false", set.GetAttribute("aria-atomic"));
        var whole = Render<Loading>(ComponentParameter.CreateParameter("Label", "Busy"), ComponentParameter.CreateParameter("Atomic", true));
        Assert.Equal("true", whole.GetAttribute("aria-atomic"));
    }

    [Fact]
    public void MedicalBanner_keeps_its_defaults_and_renders_live_and_atomic()
    {
        var plain = Render<MedicalBanner>(ComponentParameter.CreateParameter("Label", "Notice"));
        Assert.Equal("polite", plain.GetAttribute("aria-live"));
        Assert.Null(plain.GetAttribute("aria-atomic"));
        var set = Render<MedicalBanner>(ComponentParameter.CreateParameter("Label", "Notice"), ComponentParameter.CreateParameter("Live", "off"), ComponentParameter.CreateParameter("Atomic", false));
        Assert.Equal("off", set.GetAttribute("aria-live"));
        Assert.Equal("false", set.GetAttribute("aria-atomic"));
        var whole = Render<MedicalBanner>(ComponentParameter.CreateParameter("Label", "Notice"), ComponentParameter.CreateParameter("Atomic", true));
        Assert.Equal("true", whole.GetAttribute("aria-atomic"));
    }

    [Fact]
    public void NewsletterSignup_keeps_its_defaults_and_renders_live_and_atomic()
    {
        var plain = Render<NewsletterSignup>(ComponentParameter.CreateParameter("Label", "Newsletter"), ComponentParameter.CreateParameter("EmailLabel", "Email"), ComponentParameter.CreateParameter("SubmitLabel", "Subscribe"));
        Assert.Equal("polite", plain.GetAttribute("aria-live"));
        Assert.Null(plain.GetAttribute("aria-atomic"));
        var set = Render<NewsletterSignup>(ComponentParameter.CreateParameter("Label", "Newsletter"), ComponentParameter.CreateParameter("EmailLabel", "Email"), ComponentParameter.CreateParameter("SubmitLabel", "Subscribe"), ComponentParameter.CreateParameter("Live", "off"), ComponentParameter.CreateParameter("Atomic", false));
        Assert.Equal("off", set.GetAttribute("aria-live"));
        Assert.Equal("false", set.GetAttribute("aria-atomic"));
        var whole = Render<NewsletterSignup>(ComponentParameter.CreateParameter("Label", "Newsletter"), ComponentParameter.CreateParameter("EmailLabel", "Email"), ComponentParameter.CreateParameter("SubmitLabel", "Subscribe"), ComponentParameter.CreateParameter("Atomic", true));
        Assert.Equal("true", whole.GetAttribute("aria-atomic"));
    }

    [Fact]
    public void Notification_keeps_its_defaults_and_renders_live_and_atomic()
    {
        var plain = Render<Notification>(ComponentParameter.CreateParameter("Label", "Notice"));
        Assert.Equal("polite", plain.GetAttribute("aria-live"));
        Assert.Null(plain.GetAttribute("aria-atomic"));
        var set = Render<Notification>(ComponentParameter.CreateParameter("Label", "Notice"), ComponentParameter.CreateParameter("Live", "off"), ComponentParameter.CreateParameter("Atomic", false));
        Assert.Equal("off", set.GetAttribute("aria-live"));
        Assert.Equal("false", set.GetAttribute("aria-atomic"));
        var whole = Render<Notification>(ComponentParameter.CreateParameter("Label", "Notice"), ComponentParameter.CreateParameter("Atomic", true));
        Assert.Equal("true", whole.GetAttribute("aria-atomic"));
    }

    [Fact]
    public void ProgressSpinner_keeps_its_defaults_and_renders_live_and_atomic()
    {
        var plain = Render<ProgressSpinner>(ComponentParameter.CreateParameter("Label", "Busy"));
        Assert.Equal("polite", plain.GetAttribute("aria-live"));
        Assert.Null(plain.GetAttribute("aria-atomic"));
        var set = Render<ProgressSpinner>(ComponentParameter.CreateParameter("Label", "Busy"), ComponentParameter.CreateParameter("Live", "off"), ComponentParameter.CreateParameter("Atomic", false));
        Assert.Equal("off", set.GetAttribute("aria-live"));
        Assert.Equal("false", set.GetAttribute("aria-atomic"));
        var whole = Render<ProgressSpinner>(ComponentParameter.CreateParameter("Label", "Busy"), ComponentParameter.CreateParameter("Atomic", true));
        Assert.Equal("true", whole.GetAttribute("aria-atomic"));
    }

    [Fact]
    public void Scroller_keeps_its_defaults_and_renders_live_and_atomic()
    {
        var plain = Render<Scroller>(ComponentParameter.CreateParameter("Label", "Story"), ComponentParameter.CreateParameter("Background", (RenderFragment)(b => b.AddContent(0, "BG"))));
        Assert.Equal("polite", plain.GetAttribute("aria-live"));
        Assert.Null(plain.GetAttribute("aria-atomic"));
        var set = Render<Scroller>(ComponentParameter.CreateParameter("Label", "Story"), ComponentParameter.CreateParameter("Background", (RenderFragment)(b => b.AddContent(0, "BG"))), ComponentParameter.CreateParameter("Live", "off"), ComponentParameter.CreateParameter("Atomic", false));
        Assert.Equal("off", set.GetAttribute("aria-live"));
        Assert.Equal("false", set.GetAttribute("aria-atomic"));
        var whole = Render<Scroller>(ComponentParameter.CreateParameter("Label", "Story"), ComponentParameter.CreateParameter("Background", (RenderFragment)(b => b.AddContent(0, "BG"))), ComponentParameter.CreateParameter("Atomic", true));
        Assert.Equal("true", whole.GetAttribute("aria-atomic"));
    }

    [Fact]
    public void Sonner_keeps_its_defaults_and_renders_live_and_atomic()
    {
        var plain = Render<Sonner>(ComponentParameter.CreateParameter("Label", "Notices"));
        Assert.Equal("polite", plain.GetAttribute("aria-live"));
        Assert.Null(plain.GetAttribute("aria-atomic"));
        var set = Render<Sonner>(ComponentParameter.CreateParameter("Label", "Notices"), ComponentParameter.CreateParameter("Live", "off"), ComponentParameter.CreateParameter("Atomic", false));
        Assert.Equal("off", set.GetAttribute("aria-live"));
        Assert.Equal("false", set.GetAttribute("aria-atomic"));
        var whole = Render<Sonner>(ComponentParameter.CreateParameter("Label", "Notices"), ComponentParameter.CreateParameter("Atomic", true));
        Assert.Equal("true", whole.GetAttribute("aria-atomic"));
    }

    [Fact]
    public void StreamingText_keeps_its_defaults_and_renders_live_and_atomic()
    {
        var plain = Render<StreamingText>(ComponentParameter.CreateParameter("Label", "Answer"));
        Assert.Equal("polite", plain.GetAttribute("aria-live"));
        Assert.Equal("true", plain.GetAttribute("aria-atomic"));
        var set = Render<StreamingText>(ComponentParameter.CreateParameter("Label", "Answer"), ComponentParameter.CreateParameter("Live", "off"), ComponentParameter.CreateParameter("Atomic", false));
        Assert.Equal("off", set.GetAttribute("aria-live"));
        Assert.Equal("false", set.GetAttribute("aria-atomic"));
        var whole = Render<StreamingText>(ComponentParameter.CreateParameter("Label", "Answer"), ComponentParameter.CreateParameter("Atomic", true));
        Assert.Equal("true", whole.GetAttribute("aria-atomic"));
    }

    [Fact]
    public void SuperBanner_keeps_its_defaults_and_renders_live_and_atomic()
    {
        var plain = Render<SuperBanner>(ComponentParameter.CreateParameter("Label", "Notice"));
        Assert.Equal("assertive", plain.GetAttribute("aria-live"));
        Assert.Null(plain.GetAttribute("aria-atomic"));
        var set = Render<SuperBanner>(ComponentParameter.CreateParameter("Label", "Notice"), ComponentParameter.CreateParameter("Live", "off"), ComponentParameter.CreateParameter("Atomic", false));
        Assert.Equal("off", set.GetAttribute("aria-live"));
        Assert.Equal("false", set.GetAttribute("aria-atomic"));
        var whole = Render<SuperBanner>(ComponentParameter.CreateParameter("Label", "Notice"), ComponentParameter.CreateParameter("Atomic", true));
        Assert.Equal("true", whole.GetAttribute("aria-atomic"));
    }

    [Fact]
    public void TimerButton_keeps_its_defaults_and_renders_live_and_atomic()
    {
        var plain = Render<TimerButton>(ComponentParameter.CreateParameter("Label", "Auto"), ComponentParameter.CreateParameter("Duration", 5));
        Assert.Equal("polite", plain.GetAttribute("aria-live"));
        Assert.Null(plain.GetAttribute("aria-atomic"));
        var set = Render<TimerButton>(ComponentParameter.CreateParameter("Label", "Auto"), ComponentParameter.CreateParameter("Duration", 5), ComponentParameter.CreateParameter("Live", "off"), ComponentParameter.CreateParameter("Atomic", false));
        Assert.Equal("off", set.GetAttribute("aria-live"));
        Assert.Equal("false", set.GetAttribute("aria-atomic"));
        var whole = Render<TimerButton>(ComponentParameter.CreateParameter("Label", "Auto"), ComponentParameter.CreateParameter("Duration", 5), ComponentParameter.CreateParameter("Atomic", true));
        Assert.Equal("true", whole.GetAttribute("aria-atomic"));
    }

    [Fact]
    public void Toast_keeps_its_defaults_and_renders_live_and_atomic()
    {
        var plain = Render<Toast>(ComponentParameter.CreateParameter("Label", "Notice"));
        Assert.Equal("polite", plain.GetAttribute("aria-live"));
        Assert.Null(plain.GetAttribute("aria-atomic"));
        var set = Render<Toast>(ComponentParameter.CreateParameter("Label", "Notice"), ComponentParameter.CreateParameter("Live", "off"), ComponentParameter.CreateParameter("Atomic", false));
        Assert.Equal("off", set.GetAttribute("aria-live"));
        Assert.Equal("false", set.GetAttribute("aria-atomic"));
        var whole = Render<Toast>(ComponentParameter.CreateParameter("Label", "Notice"), ComponentParameter.CreateParameter("Atomic", true));
        Assert.Equal("true", whole.GetAttribute("aria-atomic"));
    }

    [Fact]
    public void ValidationList_keeps_its_defaults_and_renders_live_and_atomic()
    {
        var plain = Render<ValidationList>(ComponentParameter.CreateParameter("Label", "Rules"));
        Assert.Equal("polite", plain.GetAttribute("aria-live"));
        Assert.Null(plain.GetAttribute("aria-atomic"));
        var set = Render<ValidationList>(ComponentParameter.CreateParameter("Label", "Rules"), ComponentParameter.CreateParameter("Live", "off"), ComponentParameter.CreateParameter("Atomic", false));
        Assert.Equal("off", set.GetAttribute("aria-live"));
        Assert.Equal("false", set.GetAttribute("aria-atomic"));
        var whole = Render<ValidationList>(ComponentParameter.CreateParameter("Label", "Rules"), ComponentParameter.CreateParameter("Atomic", true));
        Assert.Equal("true", whole.GetAttribute("aria-atomic"));
    }
}
