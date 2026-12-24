using Bunit;
using LilyBlazorHeadless.Components;
using Microsoft.AspNetCore.Components;
using Xunit;

namespace LilyBlazorHeadless.Tests.Components;

public class TagInputDivTests : TestContext
{
    public TagInputDivTests() => JSInterop.Mode = JSRuntimeMode.Loose;

    private IRenderedComponent<TagInputDiv> Make(Action<ComponentParameterCollectionBuilder<TagInputDiv>>? more = null) =>
        RenderComponent<TagInputDiv>(p =>
        {
            p
            .Add(x => x.Label, "Tags");
            more?.Invoke(p);
        });

    [Fact]
    public void Renders_with_kebab_base_class() => Assert.NotNull(Make().Find("div.tag-input-div"));

    [Fact]
    public void CssClass_is_appended_to_kebab_base_class() =>
        Assert.Contains("extra", Make(p => p.Add(x => x.CssClass, "extra")).Find("div.tag-input-div").GetAttribute("class"));

    [Fact]
    public void AdditionalAttributes_pass_through_to_root() =>
        Assert.Equal("value", Make(p => p.AddUnmatched("data-test", "value")).Find("div.tag-input-div").GetAttribute("data-test"));

    [Fact]
    public void The_group_and_the_field_are_named()
    {
        var cut = Make();
        Assert.Equal("group", cut.Find("div").GetAttribute("role"));
        Assert.Equal("Tags", cut.Find("div").GetAttribute("aria-label"));
        Assert.Equal("Tags", cut.Find("input.tag-input-div-field").GetAttribute("aria-label"));
    }

    [Fact]
    public void The_field_takes_placeholder_name_and_required()
    {
        var field = Make(p => p.Add(x => x.Placeholder, "P").Add(x => x.Name, "n").Add(x => x.Required, true))
            .Find("input.tag-input-div-field");
        Assert.Equal("P", field.GetAttribute("placeholder"));
        Assert.Equal("n", field.GetAttribute("name"));
        Assert.True(field.HasAttribute("required"));
    }

    [Fact]
    public void ChildContent_holds_the_tags()
    {
        var cut = Make(p => p.AddChildContent("<span class=\"tag\">one</span>"));
        Assert.NotNull(cut.Find("div.tag-input-div > span.tag"));
    }

    [Fact]
    public void The_module_attaches_to_the_field()
    {
        Make();
        Assert.Contains(JSInterop.Invocations, i => i.Identifier == "import" && (string?)i.Arguments[0] == TagInputDiv.ModulePath);
    }

    [Fact]
    public async Task Adding_passes_the_text_and_clears_the_field()
    {
        string? added = null, value = null;
        var cut = Make(p => p
            .Add(x => x.Value, "one")
            .Add(x => x.ValueChanged, (string v) => value = v)
            .Add(x => x.OnAdd, (string v) => added = v));
        await cut.InvokeAsync(() => cut.Instance.OnTagAdd("one"));
        Assert.Equal("one", added);
        Assert.Equal("", value);
        Assert.Equal("", cut.Find("input").GetAttribute("value") ?? "");
    }

    [Fact]
    public void Disabled_reaches_the_field() =>
        Assert.True(Make(p => p.Add(x => x.Disabled, true)).Find("input").HasAttribute("disabled"));

    // P96-T16: a controlled tag input whose draft survives a rejection.
    [Fact]
    public async Task A_CanAdd_that_returns_false_rejects_the_tag_and_keeps_the_text()
    {
        string? added = null, value = null, asked = null;
        var cut = Make(p => p
            .Add(x => x.Value, "too long")
            .Add(x => x.ValueChanged, (string v) => value = v)
            .Add(x => x.CanAdd, (Func<string, bool>)(v => { asked = v; return false; }))
            .Add(x => x.OnAdd, (string v) => added = v));
        var accepted = await cut.InvokeAsync(() => cut.Instance.OnTagAdd("too long"));
        Assert.False(accepted);
        Assert.Equal("too long", asked);
        Assert.Null(added);
        Assert.Null(value);
        Assert.Equal("too long", cut.Find("input").GetAttribute("value"));
    }

    [Fact]
    public async Task Disabled_or_obsolete_interop_calls_preserve_the_draft()
    {
        var module = JSInterop.SetupModule(TagInputDiv.ModulePath);
        var handle = module.SetupModule("attach", _ => true);
        handle.Mode = JSRuntimeMode.Loose;
        var added = new List<string>();
        var cut = Make(p => p.Add(x => x.Value, "draft")
            .Add(x => x.Disabled, true)
            .Add(x => x.Parse, text => text.Split(','))
            .Add(x => x.OnAdd, (string tag) => added.Add(tag)));
        Assert.False(await cut.InvokeAsync(() => cut.Instance.OnTagAdd("one")));
        Assert.Equal("a,b", await cut.InvokeAsync(() => cut.Instance.OnTagsAdd("a,b")));
        Assert.Equal("a,b", await cut.InvokeAsync(() => cut.Instance.OnTagsPaste("a,b")));
        cut.SetParametersAndRender(p => p.Add(x => x.Disabled, false).Add(x => x.Parse, null));
        Assert.Equal("a,b", await cut.InvokeAsync(() => cut.Instance.OnTagsAdd("a,b")));
        Assert.Equal("a,b", await cut.InvokeAsync(() => cut.Instance.OnTagsPaste("a,b")));
        Assert.False(Assert.IsType<bool>(Assert.Single(handle.Invocations, i => i.Identifier == "set").Arguments[0]));
        Assert.Equal("draft", cut.Instance.Value);
        Assert.Empty(added);
    }

    [Fact]
    public async Task A_slow_tag_callback_does_not_replace_a_newer_edit()
    {
        var started = new TaskCompletionSource();
        var done = new TaskCompletionSource();
        var cut = Make(p => p.Add(x => x.Value, "a,b")
            .Add(x => x.Parse, text => text.Split(','))
            .Add(x => x.OnAdd, EventCallback.Factory.Create<string>(this, (string _) =>
            {
                started.TrySetResult();
                return done.Task;
            })));
        var adding = cut.InvokeAsync(() => cut.Instance.OnTagsAdd("a,b"));
        await started.Task.WaitAsync(TimeSpan.FromSeconds(5));
        cut.Find("input").Input("next");
        done.SetResult();
        await adding;
        Assert.Equal("next", cut.Instance.Value);
    }

    [Theory]
    [InlineData(true)]
    [InlineData(false)]
    public async Task Restoring_the_same_text_during_a_callback_stops_the_old_tag_batch(bool paste)
    {
        var added = new List<string>();
        var started = new TaskCompletionSource();
        var done = new TaskCompletionSource();
        async Task OnAdd(string tag)
        {
            added.Add(tag);
            started.TrySetResult();
            await done.Task;
        }
        var cut = Make(p => p.Add(x => x.Value, "a,b")
            .Add(x => x.Parse, text => text.Split(','))
            .Add(x => x.OnAdd, EventCallback.Factory.Create<string>(this, OnAdd)));
        var adding = cut.InvokeAsync(() => paste ? cut.Instance.OnTagsPaste("a,b") : cut.Instance.OnTagsAdd("a,b"));
        await started.Task.WaitAsync(TimeSpan.FromSeconds(5));
        cut.Find("input").Input("a,b");
        done.SetResult();
        await adding;
        Assert.Equal(["a"], added);
        Assert.Equal("a,b", cut.Instance.Value);
    }

    [Theory]
    [InlineData(true)]
    [InlineData(false)]
    public async Task Disabling_during_a_callback_stops_the_remaining_tags(bool paste)
    {
        var added = new List<string>();
        var started = new TaskCompletionSource();
        var done = new TaskCompletionSource();
        async Task OnAdd(string tag)
        {
            added.Add(tag);
            started.TrySetResult();
            await done.Task;
        }
        var cut = Make(p => p.Add(x => x.Value, "a,b")
            .Add(x => x.Parse, text => text.Split(','))
            .Add(x => x.OnAdd, EventCallback.Factory.Create<string>(this, OnAdd)));
        var adding = cut.InvokeAsync(() => paste ? cut.Instance.OnTagsPaste("a,b") : cut.Instance.OnTagsAdd("a,b"));
        await started.Task.WaitAsync(TimeSpan.FromSeconds(5));
        cut.SetParametersAndRender(p => p.Add(x => x.Disabled, true));
        done.SetResult();
        await adding;
        Assert.Equal(["a"], added);
        Assert.Equal("a,b", cut.Instance.Value);
    }

    [Theory]
    [InlineData(null, "")]
    [InlineData("draft", "draft")]
    public void The_script_is_given_the_text_the_field_started_with(string? value, string given)
    {
        var module = JSInterop.SetupModule(TagInputDiv.ModulePath);
        module.SetupModule("attach", _ => true);
        Make(p => p.Add(x => x.Value, value!));
        Assert.Equal(given, Assert.Single(module.Invocations, i => i.Identifier == "attach").Arguments[^1]);
    }

    // P85-T9: Parse, as offerTags in shared/tag-entry.ts.
    [Theory]
    [InlineData("a, b ,c,d", "b,d", "b ,d", "a,c")]
    [InlineData("a,b", "", "", "a,b")]
    [InlineData(" a, b ", "a,b", " a, b ", "")]
    [InlineData("a;a,b", "b", "b", "a,a")]
    [InlineData(" , ", "", " , ", "")]
    public async Task With_Parse_Enter_adds_every_tag_and_keeps_the_rejected(string text, string refused, string kept, string added)
    {
        var adds = new List<string>();
        var cut = Make(p => p
            .Add(x => x.Value, text)
            .Add(x => x.Parse, (Func<string, IEnumerable<string>>)(t => t.Split(',', ';')))
            .Add(x => x.CanAdd, (Func<string, bool>)(tag => !refused.Split(',').Contains(tag)))
            .Add(x => x.OnAdd, (string tag) => adds.Add(tag)));
        Assert.Equal(kept, await cut.InvokeAsync(() => cut.Instance.OnTagsAdd(text)));
        Assert.Equal(added, string.Join(",", adds));
        Assert.Equal(kept, cut.Find("input").GetAttribute("value") ?? "");
    }

    [Fact]
    public async Task A_tag_Parse_changed_falls_back_to_the_rejected_joined_by_a_space()
    {
        var cut = Make(p => p
            .Add(x => x.Parse, (Func<string, IEnumerable<string>>)(t => t.ToUpperInvariant().Split(',')))
            .Add(x => x.CanAdd, (Func<string, bool>)(tag => tag == "A")));
        Assert.Equal("B C", await cut.InvokeAsync(() => cut.Instance.OnTagsAdd("a,b,c")));
    }

    [Fact]
    public async Task With_Parse_a_paste_of_one_comes_back_and_a_paste_of_two_is_added()
    {
        var adds = new List<string>();
        var cut = Make(p => p
            .Add(x => x.Parse, (Func<string, IEnumerable<string>>)(t => t.Split(',')))
            .Add(x => x.OnAdd, (string tag) => adds.Add(tag)));
        Assert.Equal("a ", await cut.InvokeAsync(() => cut.Instance.OnTagsPaste("a ")));
        Assert.Empty(adds);
        Assert.Equal("", await cut.InvokeAsync(() => cut.Instance.OnTagsPaste("a,b")));
        Assert.Equal(new[] { "a", "b" }, adds);
    }

    [Fact]
    public void InputAttributes_go_on_the_field()
    {
        var field = Make(p => p.Add(x => x.InputAttributes, new Dictionary<string, object> { ["id"] = "draft", ["maxlength"] = 30 })).Find("input.tag-input-div-field");
        Assert.Equal("draft", field.GetAttribute("id"));
        Assert.Equal("30", field.GetAttribute("maxlength"));
    }
}
