using AngleSharp.Dom;
using Bunit;
using LilyBlazorHeadless.Components;
using Microsoft.AspNetCore.Components;
using Xunit;

namespace LilyBlazorHeadless.Tests.Components;

// The live-region parameters (2026-12-14): every component that renders aria-live takes Live ("polite", "assertive" or
// "off") and Atomic (aria-atomic). The default is unchanged: each keeps the aria-live it had, and only Alert and
// StreamingText render aria-atomic="true" unless Atomic is set.
public class LiveRegionPropsTests : BunitContext
{
    public LiveRegionPropsTests() => JSInterop.Mode = JSRuntimeMode.Loose;

    private IElement Live<T>(params (string Name, object Value)[] parameters) where T : IComponent =>
        Render<T>(builder =>
        {
            foreach (var (name, value) in parameters)
                if (!builder.TryAdd(name, value)) builder.AddUnmatched(name, value);
        }).Find("[aria-live]");

    [Fact]
    public void Alert_keeps_its_defaults_and_renders_live_and_atomic()
    {
        var plain = Live<Alert>();
        Assert.Equal("assertive", plain.GetAttribute("aria-live"));
        Assert.Equal("true", plain.GetAttribute("aria-atomic"));
        var set = Live<Alert>(("Live", "off"), ("Atomic", false));
        Assert.Equal("off", set.GetAttribute("aria-live"));
        Assert.Equal("false", set.GetAttribute("aria-atomic"));
        var whole = Live<Alert>(("Atomic", true));
        Assert.Equal("true", whole.GetAttribute("aria-atomic"));
    }

    [Fact]
    public void Banner_keeps_its_defaults_and_renders_live_and_atomic()
    {
        var plain = Live<Banner>(("Label", "Notice"));
        Assert.Equal("polite", plain.GetAttribute("aria-live"));
        Assert.Null(plain.GetAttribute("aria-atomic"));
        var set = Live<Banner>(("Label", "Notice"), ("Live", "off"), ("Atomic", false));
        Assert.Equal("off", set.GetAttribute("aria-live"));
        Assert.Equal("false", set.GetAttribute("aria-atomic"));
        var whole = Live<Banner>(("Label", "Notice"), ("Atomic", true));
        Assert.Equal("true", whole.GetAttribute("aria-atomic"));
    }

    [Fact]
    public void BeachBall_keeps_its_defaults_and_renders_live_and_atomic()
    {
        var plain = Live<BeachBall>(("Label", "Busy"));
        Assert.Equal("polite", plain.GetAttribute("aria-live"));
        Assert.Null(plain.GetAttribute("aria-atomic"));
        var set = Live<BeachBall>(("Label", "Busy"), ("Live", "off"), ("Atomic", false));
        Assert.Equal("off", set.GetAttribute("aria-live"));
        Assert.Equal("false", set.GetAttribute("aria-atomic"));
        var whole = Live<BeachBall>(("Label", "Busy"), ("Atomic", true));
        Assert.Equal("true", whole.GetAttribute("aria-atomic"));
    }

    [Fact]
    public void FileUpload_keeps_its_defaults_and_renders_live_and_atomic()
    {
        var plain = Live<FileUpload>(("Label", "Upload"));
        Assert.Equal("polite", plain.GetAttribute("aria-live"));
        Assert.Null(plain.GetAttribute("aria-atomic"));
        var set = Live<FileUpload>(("Label", "Upload"), ("Live", "off"), ("Atomic", false));
        Assert.Equal("off", set.GetAttribute("aria-live"));
        Assert.Equal("false", set.GetAttribute("aria-atomic"));
        var whole = Live<FileUpload>(("Label", "Upload"), ("Atomic", true));
        Assert.Equal("true", whole.GetAttribute("aria-atomic"));
    }

    [Fact]
    public void Loading_keeps_its_defaults_and_renders_live_and_atomic()
    {
        var plain = Live<Loading>(("Label", "Busy"));
        Assert.Equal("polite", plain.GetAttribute("aria-live"));
        Assert.Null(plain.GetAttribute("aria-atomic"));
        var set = Live<Loading>(("Label", "Busy"), ("Live", "off"), ("Atomic", false));
        Assert.Equal("off", set.GetAttribute("aria-live"));
        Assert.Equal("false", set.GetAttribute("aria-atomic"));
        var whole = Live<Loading>(("Label", "Busy"), ("Atomic", true));
        Assert.Equal("true", whole.GetAttribute("aria-atomic"));
    }

    [Fact]
    public void MedicalBanner_keeps_its_defaults_and_renders_live_and_atomic()
    {
        var plain = Live<MedicalBanner>(("Label", "Notice"));
        Assert.Equal("polite", plain.GetAttribute("aria-live"));
        Assert.Null(plain.GetAttribute("aria-atomic"));
        var set = Live<MedicalBanner>(("Label", "Notice"), ("Live", "off"), ("Atomic", false));
        Assert.Equal("off", set.GetAttribute("aria-live"));
        Assert.Equal("false", set.GetAttribute("aria-atomic"));
        var whole = Live<MedicalBanner>(("Label", "Notice"), ("Atomic", true));
        Assert.Equal("true", whole.GetAttribute("aria-atomic"));
    }

    [Fact]
    public void NewsletterSignup_keeps_its_defaults_and_renders_live_and_atomic()
    {
        var plain = Live<NewsletterSignup>(("Label", "Newsletter"), ("EmailLabel", "Email"), ("SubmitLabel", "Subscribe"));
        Assert.Equal("polite", plain.GetAttribute("aria-live"));
        Assert.Null(plain.GetAttribute("aria-atomic"));
        var set = Live<NewsletterSignup>(("Label", "Newsletter"), ("EmailLabel", "Email"), ("SubmitLabel", "Subscribe"), ("Live", "off"), ("Atomic", false));
        Assert.Equal("off", set.GetAttribute("aria-live"));
        Assert.Equal("false", set.GetAttribute("aria-atomic"));
        var whole = Live<NewsletterSignup>(("Label", "Newsletter"), ("EmailLabel", "Email"), ("SubmitLabel", "Subscribe"), ("Atomic", true));
        Assert.Equal("true", whole.GetAttribute("aria-atomic"));
    }

    [Fact]
    public void Notification_keeps_its_defaults_and_renders_live_and_atomic()
    {
        var plain = Live<Notification>(("Label", "Notice"));
        Assert.Equal("polite", plain.GetAttribute("aria-live"));
        Assert.Null(plain.GetAttribute("aria-atomic"));
        var set = Live<Notification>(("Label", "Notice"), ("Live", "off"), ("Atomic", false));
        Assert.Equal("off", set.GetAttribute("aria-live"));
        Assert.Equal("false", set.GetAttribute("aria-atomic"));
        var whole = Live<Notification>(("Label", "Notice"), ("Atomic", true));
        Assert.Equal("true", whole.GetAttribute("aria-atomic"));
    }

    [Fact]
    public void ProgressSpinner_keeps_its_defaults_and_renders_live_and_atomic()
    {
        var plain = Live<ProgressSpinner>(("Label", "Busy"));
        Assert.Equal("polite", plain.GetAttribute("aria-live"));
        Assert.Null(plain.GetAttribute("aria-atomic"));
        var set = Live<ProgressSpinner>(("Label", "Busy"), ("Live", "off"), ("Atomic", false));
        Assert.Equal("off", set.GetAttribute("aria-live"));
        Assert.Equal("false", set.GetAttribute("aria-atomic"));
        var whole = Live<ProgressSpinner>(("Label", "Busy"), ("Atomic", true));
        Assert.Equal("true", whole.GetAttribute("aria-atomic"));
    }

    [Fact]
    public void Scroller_keeps_its_defaults_and_renders_live_and_atomic()
    {
        var plain = Live<Scroller>(("Label", "Story"), ("Background", (RenderFragment)(b => b.AddContent(0, "BG"))));
        Assert.Equal("polite", plain.GetAttribute("aria-live"));
        Assert.Null(plain.GetAttribute("aria-atomic"));
        var set = Live<Scroller>(("Label", "Story"), ("Background", (RenderFragment)(b => b.AddContent(0, "BG"))), ("Live", "off"), ("Atomic", false));
        Assert.Equal("off", set.GetAttribute("aria-live"));
        Assert.Equal("false", set.GetAttribute("aria-atomic"));
        var whole = Live<Scroller>(("Label", "Story"), ("Background", (RenderFragment)(b => b.AddContent(0, "BG"))), ("Atomic", true));
        Assert.Equal("true", whole.GetAttribute("aria-atomic"));
    }

    [Fact]
    public void Sonner_keeps_its_defaults_and_renders_live_and_atomic()
    {
        var plain = Live<Sonner>(("Label", "Notices"));
        Assert.Equal("polite", plain.GetAttribute("aria-live"));
        Assert.Null(plain.GetAttribute("aria-atomic"));
        var set = Live<Sonner>(("Label", "Notices"), ("Live", "off"), ("Atomic", false));
        Assert.Equal("off", set.GetAttribute("aria-live"));
        Assert.Equal("false", set.GetAttribute("aria-atomic"));
        var whole = Live<Sonner>(("Label", "Notices"), ("Atomic", true));
        Assert.Equal("true", whole.GetAttribute("aria-atomic"));
    }

    [Fact]
    public void StreamingText_keeps_its_defaults_and_renders_live_and_atomic()
    {
        var plain = Live<StreamingText>(("Label", "Answer"));
        Assert.Equal("polite", plain.GetAttribute("aria-live"));
        Assert.Equal("true", plain.GetAttribute("aria-atomic"));
        var set = Live<StreamingText>(("Label", "Answer"), ("Live", "off"), ("Atomic", false));
        Assert.Equal("off", set.GetAttribute("aria-live"));
        Assert.Equal("false", set.GetAttribute("aria-atomic"));
        var whole = Live<StreamingText>(("Label", "Answer"), ("Atomic", true));
        Assert.Equal("true", whole.GetAttribute("aria-atomic"));
    }

    [Fact]
    public void SuperBanner_keeps_its_defaults_and_renders_live_and_atomic()
    {
        var plain = Live<SuperBanner>(("Label", "Notice"));
        Assert.Equal("assertive", plain.GetAttribute("aria-live"));
        Assert.Null(plain.GetAttribute("aria-atomic"));
        var set = Live<SuperBanner>(("Label", "Notice"), ("Live", "off"), ("Atomic", false));
        Assert.Equal("off", set.GetAttribute("aria-live"));
        Assert.Equal("false", set.GetAttribute("aria-atomic"));
        var whole = Live<SuperBanner>(("Label", "Notice"), ("Atomic", true));
        Assert.Equal("true", whole.GetAttribute("aria-atomic"));
    }

    [Fact]
    public void TimerButton_keeps_its_defaults_and_renders_live_and_atomic()
    {
        var plain = Live<TimerButton>(("Label", "Auto"), ("Duration", 5));
        Assert.Equal("polite", plain.GetAttribute("aria-live"));
        Assert.Null(plain.GetAttribute("aria-atomic"));
        var set = Live<TimerButton>(("Label", "Auto"), ("Duration", 5), ("Live", "off"), ("Atomic", false));
        Assert.Equal("off", set.GetAttribute("aria-live"));
        Assert.Equal("false", set.GetAttribute("aria-atomic"));
        var whole = Live<TimerButton>(("Label", "Auto"), ("Duration", 5), ("Atomic", true));
        Assert.Equal("true", whole.GetAttribute("aria-atomic"));
    }

    [Fact]
    public void Toast_keeps_its_defaults_and_renders_live_and_atomic()
    {
        var plain = Live<Toast>(("Label", "Notice"));
        Assert.Equal("polite", plain.GetAttribute("aria-live"));
        Assert.Null(plain.GetAttribute("aria-atomic"));
        var set = Live<Toast>(("Label", "Notice"), ("Live", "off"), ("Atomic", false));
        Assert.Equal("off", set.GetAttribute("aria-live"));
        Assert.Equal("false", set.GetAttribute("aria-atomic"));
        var whole = Live<Toast>(("Label", "Notice"), ("Atomic", true));
        Assert.Equal("true", whole.GetAttribute("aria-atomic"));
    }

    [Fact]
    public void ValidationList_keeps_its_defaults_and_renders_live_and_atomic()
    {
        var plain = Live<ValidationList>(("Label", "Rules"));
        Assert.Equal("polite", plain.GetAttribute("aria-live"));
        Assert.Null(plain.GetAttribute("aria-atomic"));
        var set = Live<ValidationList>(("Label", "Rules"), ("Live", "off"), ("Atomic", false));
        Assert.Equal("off", set.GetAttribute("aria-live"));
        Assert.Equal("false", set.GetAttribute("aria-atomic"));
        var whole = Live<ValidationList>(("Label", "Rules"), ("Atomic", true));
        Assert.Equal("true", whole.GetAttribute("aria-atomic"));
    }
}
