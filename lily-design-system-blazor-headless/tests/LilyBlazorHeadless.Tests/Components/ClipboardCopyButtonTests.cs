using Bunit;
using LilyBlazorHeadless.Components;
using Microsoft.JSInterop;
using Xunit;

namespace LilyBlazorHeadless.Tests.Components;

public class ClipboardCopyButtonTests : BunitContext
{
    public ClipboardCopyButtonTests() => JSInterop.Mode = JSRuntimeMode.Loose;

    private IRenderedComponent<ClipboardCopyButton> Make(Action<ComponentParameterCollectionBuilder<ClipboardCopyButton>>? more = null) =>
        Render<ClipboardCopyButton>(p =>
        {
            p.Add(x => x.Text, "copy me").Add(x => x.Label, "Copy");
            more?.Invoke(p);
        });

    [Fact]
    public void Renders_with_kebab_base_class() => Assert.NotNull(Make().Find("button.clipboard-copy-button"));

    [Fact]
    public void CssClass_is_appended_to_kebab_base_class() =>
        Assert.Contains("extra", Make(p => p.Add(x => x.CssClass, "extra")).Find("button.clipboard-copy-button").GetAttribute("class"));

    [Fact]
    public void AdditionalAttributes_pass_through_to_root() =>
        Assert.Equal("value", Make(p => p.AddUnmatched("data-test", "value")).Find("button.clipboard-copy-button").GetAttribute("data-test"));

    [Fact]
    public void A_copy_writes_the_text_reports_and_marks_it_then_clears()
    {
        var plan = JSInterop.SetupVoid("navigator.clipboard.writeText", "copy me");
        plan.SetVoidResult();
        var success = 0;
        var cut = Make(p => p.Add(x => x.OnSuccess, () => success++));
        Assert.Equal("button", cut.Find("button").GetAttribute("type"));
        Assert.Equal("false", cut.Find("button").GetAttribute("data-copied"));
        cut.Find("button").Click();
        cut.WaitForAssertion(() => Assert.Equal("true", cut.Find("button").GetAttribute("data-copied")));
        Assert.Equal("Copy", cut.Find("button").GetAttribute("aria-label"));
        Assert.Equal(1, success);
        cut.WaitForAssertion(() => Assert.Equal("false", cut.Find("button").GetAttribute("data-copied")));
    }

    [Fact]
    public void A_refused_copy_reports_and_marks_nothing()
    {
        JSInterop.SetupVoid("navigator.clipboard.writeText", "copy me").SetException(new JSException("denied"));
        string? error = null;
        var cut = Make(p => p.Add(x => x.OnError, (string e) => error = e));
        cut.Find("button").Click();
        cut.WaitForAssertion(() => Assert.Equal("denied", error));
        Assert.Equal("false", cut.Find("button").GetAttribute("data-copied"));
    }

    [Fact]
    public void Copy_gives_the_text_at_click_time_and_wins_over_Text()
    {
        var plan = JSInterop.SetupVoid("navigator.clipboard.writeText", "new");
        plan.SetVoidResult();
        var cut = Make(p => p.Add(x => x.Copy, () => Task.FromResult("new")).Add(x => x.Duration, 60000));
        cut.Find("button").Click();
        cut.WaitForAssertion(() => Assert.Equal("true", cut.Find("button").GetAttribute("data-copied")));
        Assert.Single(plan.Invocations);
    }

    [Fact]
    public void A_Copy_that_throws_copies_nothing_selects_the_fallback_and_reports()
    {
        var module = JSInterop.SetupModule(ClipboardCopyButton.ModulePath);
        var select = module.SetupVoid("selectText", _ => true);
        select.SetVoidResult();
        string? error = null;
        var field = new Microsoft.AspNetCore.Components.ElementReference("field");
        var cut = Make(p => p.Add(x => x.Copy, () => Task.FromException<string>(new InvalidOperationException("offline")))
            .Add(x => x.Fallback, () => field).Add(x => x.OnError, (string e) => error = e));
        cut.Find("button").Click();
        cut.WaitForAssertion(() => Assert.Equal("offline", error));
        Assert.Equal(field, Assert.Single(select.Invocations).Arguments[0]);
        Assert.DoesNotContain(JSInterop.Invocations, i => i.Identifier == "navigator.clipboard.writeText");
    }

    [Fact]
    public async Task Only_the_latest_provider_can_write_or_report_success()
    {
        var first = new TaskCompletionSource<string>(TaskCreationOptions.RunContinuationsAsynchronously);
        var calls = 0;
        var success = 0;
        var cut = Make(p => p.Add(x => x.Copy, () => ++calls == 1 ? first.Task : Task.FromResult("latest"))
            .Add(x => x.OnSuccess, () => success++));
        var pending = cut.Find("button").ClickAsync(new());
        await cut.Find("button").ClickAsync(new());
        first.SetResult("stale");
        await pending;
        Assert.Equal("latest", Assert.Single(JSInterop.Invocations).Arguments[0]);
        Assert.Equal(1, success);
    }

    // The timer can finish while the renderer is busy, so the cancellation that follows comes too late to stop it.
    [Fact]
    public async Task A_finished_timer_cannot_clear_the_mark_after_disposal()
    {
        JSInterop.SetupVoid("navigator.clipboard.writeText", "copy me").SetVoidResult();
        var cut = Make(p => p.Add(x => x.Duration, 1));
        await cut.InvokeAsync(() =>
        {
            _ = cut.Find("button").ClickAsync(new());
            Thread.Sleep(200);
            cut.Instance.Dispose();
        });
        await cut.InvokeAsync(() => { });
        Assert.Equal("true", cut.Find("button").GetAttribute("data-copied"));
    }

    [Fact]
    public async Task Disposal_invalidates_pending_text()
    {
        var text = new TaskCompletionSource<string>(TaskCreationOptions.RunContinuationsAsynchronously);
        var cut = Make(p => p.Add(x => x.Copy, () => text.Task));
        var pending = cut.Find("button").ClickAsync(new());
        await DisposeComponentsAsync();
        text.SetResult("stale");
        await pending;
        Assert.Empty(JSInterop.Invocations);
    }

    [Fact]
    public async Task Late_write_failure_cannot_select_a_fallback_or_report_an_error()
    {
        var plan = JSInterop.SetupVoid("navigator.clipboard.writeText", "first");
        var calls = 0;
        var errors = 0;
        var selections = 0;
        var cut = Make(p => p.Add(x => x.Copy, () => Task.FromResult(++calls == 1 ? "first" : "latest"))
            .Add(x => x.Fallback, () => { selections++; return null; })
            .Add(x => x.OnError, (string _) => errors++));
        var pending = cut.Find("button").ClickAsync(new());
        await cut.Find("button").ClickAsync(new());
        plan.SetException(new JSException("denied"));
        await pending;
        Assert.Equal(0, errors);
        Assert.Equal(0, selections);
        Assert.Equal("true", cut.Find("button").GetAttribute("data-copied"));
    }

    [Fact]
    public async Task Selection_failure_preserves_the_original_error()
    {
        JSInterop.SetupModule(ClipboardCopyButton.ModulePath).SetupVoid("selectText", _ => true)
            .SetException(new JSException("selection failed"));
        JSInterop.SetupVoid("navigator.clipboard.writeText", "copy me").SetException(new JSException("denied"));
        string? error = null;
        var cut = Make(p => p.Add(x => x.Fallback, () => new Microsoft.AspNetCore.Components.ElementReference("field"))
            .Add(x => x.OnError, (string message) => error = message));
        await cut.Find("button").ClickAsync(new());
        Assert.Equal("denied", error);
    }

    [Fact]
    public async Task Invalid_duration_fails_before_requesting_text()
    {
        var calls = 0;
        var errors = 0;
        var cut = Make(p => p.Add(x => x.Duration, -1)
            .Add(x => x.Copy, () => { calls++; return Task.FromResult("unused"); })
            .Add(x => x.OnError, (string _) => errors++));
        await cut.Find("button").ClickAsync(new());
        Assert.Equal(0, calls);
        Assert.Equal(1, errors);
        Assert.Empty(JSInterop.Invocations);
    }

    [Fact]
    public async Task Aria_disabled_prevents_a_write()
    {
        var cut = Make(p => p.AddUnmatched("aria-disabled", "true"));
        await cut.Find("button").ClickAsync(new());
        Assert.Empty(JSInterop.Invocations);
    }
}
