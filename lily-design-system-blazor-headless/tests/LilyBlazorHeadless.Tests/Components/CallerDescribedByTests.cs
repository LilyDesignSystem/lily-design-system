using AngleSharp.Dom;
using Bunit;
using LilyBlazorHeadless.Components;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.JSInterop;
using Xunit;

namespace LilyBlazorHeadless.Tests.Components;

// Components with a description or error of their own keep it when the caller adds one (tasks.md P96-T46).
public class CallerDescribedByTests : TestContext
{
    public CallerDescribedByTests() => JSInterop.Mode = JSRuntimeMode.Loose;

    private static void AssertBoth(IElement root)
    {
        var ids = root.GetAttribute("aria-describedby")!.Split(' ');
        Assert.Equal(2, ids.Length);
        Assert.Equal("extra", ids[1]);
        Assert.Equal("Gone", root.QuerySelector($"#{ids[0]}")!.TextContent.Trim());
    }

    [Fact]
    public void AlertDialog_keeps_its_description() =>
        AssertBoth(RenderComponent<AlertDialog>(p => p.Add(x => x.Open, true).Add(x => x.Title, "Delete?")
            .Add(x => x.Description, "Gone").AddUnmatched("aria-describedby", "extra")).Find(".alert-dialog"));

    [Fact]
    public void Coachmark_keeps_its_description() =>
        AssertBoth(RenderComponent<Coachmark>(p => p.Add(x => x.Open, true).Add(x => x.Title, "New")
            .Add(x => x.Description, "Gone").Add(x => x.DismissLabel, "Close").AddUnmatched("aria-describedby", "extra")).Find(".coachmark"));

    [Fact]
    public void PopconfirmDialog_keeps_its_description() =>
        AssertBoth(RenderComponent<PopconfirmDialog>(p => p.Add(x => x.Open, true).Add(x => x.Title, "Delete?")
            .Add(x => x.Description, "Gone").Add(x => x.ConfirmLabel, "Yes").Add(x => x.CancelLabel, "No")
            .AddUnmatched("aria-describedby", "extra")).Find(".popconfirm-dialog"));

    [Fact]
    public void DateField_keeps_its_error() =>
        AssertBoth(RenderComponent<DateField>(p => p.Add(x => x.Label, "Born").Add(x => x.DayLabel, "Day").Add(x => x.MonthLabel, "Month")
            .Add(x => x.YearLabel, "Year").Add(x => x.Error, "Gone").AddUnmatched("aria-describedby", "extra")).Find(".date-field"));

    [Fact]
    public void SignaturePad_keeps_its_attestation() =>
        AssertBoth(RenderComponent<SignaturePad>(p => p.Add(x => x.Label, "Sign").Add(x => x.Attestation, "Gone")
            .AddUnmatched("aria-describedby", "extra")).Find(".signature-pad"));
}
