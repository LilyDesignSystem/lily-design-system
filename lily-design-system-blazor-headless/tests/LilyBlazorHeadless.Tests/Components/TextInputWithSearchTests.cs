using Bunit;
using LilyBlazorHeadless.Components;
using Xunit;

namespace LilyBlazorHeadless.Tests.Components;

public class TextInputWithSearchTests : TestContext
{
    public TextInputWithSearchTests() => JSInterop.Mode = JSRuntimeMode.Loose;

    private IRenderedComponent<TextInputWithSearch> Make(Action<ComponentParameterCollectionBuilder<TextInputWithSearch>>? more = null) =>
        RenderComponent<TextInputWithSearch>(p =>
        {
            p.Add(x => x.Label, "Site").Add(x => x.InputLabel, "Terms").Add(x => x.SearchLabel, "Search");
            more?.Invoke(p);
        });

    [Fact]
    public void Renders_with_kebab_base_class() => Assert.NotNull(Make().Find("div.text-input-with-search"));

    [Fact]
    public void CssClass_is_appended_to_kebab_base_class() =>
        Assert.Contains("extra", Make(p => p.Add(x => x.CssClass, "extra")).Find("div.text-input-with-search").GetAttribute("class"));

    [Fact]
    public void AdditionalAttributes_pass_through_to_root() =>
        Assert.Equal("value", Make(p => p.AddUnmatched("data-test", "value")).Find("div.text-input-with-search").GetAttribute("data-test"));

    [Fact]
    public void Is_a_named_search_landmark()
    {
        var cut = Make();
        Assert.Equal("search", cut.Find("div").GetAttribute("role"));
        Assert.Equal("Site", cut.Find("div").GetAttribute("aria-label"));
        Assert.Equal("Terms", cut.Find("input").GetAttribute("aria-label"));
        Assert.Equal("Search", cut.Find("button").TextContent);
    }

    [Fact]
    public async Task The_button_and_Enter_search()
    {
        var seen = new List<string>();
        var cut = Make(p => p.Add(x => x.OnSearch, (string v) => seen.Add(v)));
        cut.Find("input").Input("lily");
        cut.Find("button").Click();
        await cut.InvokeAsync(() => cut.Instance.OnEnter("lily2"));
        Assert.Equal(new[] { "lily", "lily2" }, seen);
        Assert.Equal("lily2", cut.Instance.Value);
    }

    [Fact]
    public async Task Empty_required_or_disabled_fields_ignore_late_actions()
    {
        var seen = new List<string>();
        var cut = Make(p => p.Add(x => x.Required, true).Add(x => x.OnSearch, (string v) => seen.Add(v)));
        cut.Find("button").Click();
        await cut.InvokeAsync(() => cut.Instance.OnEnter(""));
        cut.SetParametersAndRender(p => p.Add(x => x.Disabled, true).Add(x => x.Value, "kept"));
        await cut.InvokeAsync(() => cut.Instance.OnEnter("stale"));
        Assert.Empty(seen);
        Assert.Equal("kept", cut.Instance.Value);
    }

    [Theory]
    [InlineData("edit")]
    [InlineData("disable")]
    [InlineData("dispose")]
    [InlineData("retry")]
    public async Task An_awaited_value_change_cannot_resume_an_obsolete_search(string action)
    {
        var started = new TaskCompletionSource();
        var done = new TaskCompletionSource();
        var seen = new List<string>();
        async Task Change(string value)
        {
            if (value != "Old") return;
            started.TrySetResult();
            await done.Task;
        }
        var cut = Make(p => p.Add(x => x.OnSearch, (string query) => seen.Add(query))
            .Add(x => x.ValueChanged, Microsoft.AspNetCore.Components.EventCallback.Factory.Create<string>(this, Change)));
        var pending = cut.InvokeAsync(() => cut.Instance.OnEnter("Old"));
        await started.Task.WaitAsync(TimeSpan.FromSeconds(5));
        if (action == "edit") cut.Find("input").Input("New");
        if (action == "disable") cut.SetParametersAndRender(p => p.Add(x => x.Disabled, true));
        if (action == "dispose") await cut.InvokeAsync(() => cut.Instance.DisposeAsync().AsTask());
        if (action == "retry") cut.Find("button").Click();
        done.SetResult();
        await pending;
        if (action == "retry") Assert.Equal(["Old"], seen);
        else Assert.Empty(seen);
    }

    [Theory]
    [InlineData(null, "")]
    [InlineData("lily", "lily")]
    public void The_script_is_given_the_text_the_field_started_with(string? value, string given)
    {
        var module = JSInterop.SetupModule(TextInputWithSearch.ModulePath);
        module.SetupModule("attach", _ => true);
        Make(p => p.Add(x => x.Value, value!));
        Assert.Equal(given, Assert.Single(module.Invocations, i => i.Identifier == "attach").Arguments[^1]);
    }

    [Fact]
    public void Disabled_reaches_both_controls()
    {
        var cut = Make(p => p.Add(x => x.Disabled, true));
        Assert.True(cut.Find("input").HasAttribute("disabled"));
        Assert.True(cut.Find("button").HasAttribute("disabled"));
    }
}
