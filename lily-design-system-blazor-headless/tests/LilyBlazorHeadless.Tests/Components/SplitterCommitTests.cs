using Bunit;
using LilyBlazorHeadless.Components;
using Xunit;

namespace LilyBlazorHeadless.Tests.Components;

// Splitter Step and OnCommit (tasks.md P85-T9, finding 33). The drag and the keys are ActionBar.razor.js, generated from
// shared/widget-keys.ts and tested there.
public class SplitterCommitTests : TestContext
{
    public SplitterCommitTests() => JSInterop.Mode = JSRuntimeMode.Loose;

    [Fact]
    public void The_keys_attach_with_Step()
    {
        var module = JSInterop.SetupModule(KeyedComponentBase.ModulePath);
        RenderComponent<Splitter>(p => p.Add(x => x.Label, "Resize").Add(x => x.Step, 5));
        var attach = Assert.Single(module.Invocations, i => i.Identifier == "attach");
        var options = attach.Arguments[2]!;
        Assert.Equal(5.0, options.GetType().GetProperty("step")!.GetValue(options));
    }

    [Fact]
    public async Task OnKeyedCommit_reports_the_settled_value_to_OnCommit()
    {
        double? committed = null;
        var cut = RenderComponent<Splitter>(p => p.Add(x => x.Label, "Resize").Add(x => x.OnCommit, (double v) => committed = v));
        await cut.InvokeAsync(() => cut.Instance.OnKeyedCommit(42));
        Assert.Equal(42, committed);
    }

    [Fact]
    public async Task A_keyed_component_that_does_not_commit_ignores_it()
    {
        var cut = RenderComponent<ActionBar>();
        await cut.InvokeAsync(() => cut.Instance.OnKeyedCommit(1));
    }

    [Fact]
    public void The_keys_attach_with_UnitSize()
    {
        var module = JSInterop.SetupModule(KeyedComponentBase.ModulePath);
        RenderComponent<Splitter>(p => p.Add(x => x.Label, "Width").Add(x => x.UnitSize, 1));
        var options = Assert.Single(module.Invocations, i => i.Identifier == "attach").Arguments[2]!;
        Assert.Equal(1.0, options.GetType().GetProperty("unitSize")!.GetValue(options));
    }
}
