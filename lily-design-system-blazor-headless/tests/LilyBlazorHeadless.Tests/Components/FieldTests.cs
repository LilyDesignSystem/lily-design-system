using Bunit;
using LilyBlazorHeadless.Components;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.JSInterop;
using Xunit;

namespace LilyBlazorHeadless.Tests.Components;

public class FieldTests : TestContext
{
    public FieldTests() => JSInterop.Mode = JSRuntimeMode.Loose;

    private IRenderedComponent<Field> Make(Action<ComponentParameterCollectionBuilder<Field>>? more = null) =>
        RenderComponent<Field>(p =>
        {
            p.Add(x => x.Label, "Name");
            more?.Invoke(p);
        });

    [Fact]
    public void Renders_with_kebab_base_class() => Assert.NotNull(Make().Find("div.field"));

    [Fact]
    public void CssClass_is_appended_to_kebab_base_class() =>
        Assert.Contains("extra", Make(p => p.Add(x => x.CssClass, "extra")).Find("div.field").GetAttribute("class"));

    [Fact]
    public void AdditionalAttributes_pass_through_to_root() =>
        Assert.Equal("value", Make(p => p.AddUnmatched("data-test", "value")).Find("div.field").GetAttribute("data-test"));

    [Fact]
    public void The_label_points_at_the_control()
    {
        var cut = Make(p => p.Add(x => x.InputId, "name").AddChildContent("<input id=\"name\" />"));
        Assert.Equal("name", cut.Find("label").GetAttribute("for"));
        Assert.Equal("Name", cut.Find("label").TextContent);
        Assert.NotNull(cut.Find("#name"));
    }

    [Fact]
    public void The_root_is_no_alert() => Assert.False(Make().Find("div").HasAttribute("role"));

    // tasks.md P86-T3 and P86-T10: the contract Svelte's Field set, the same in every catalog.
    private static string[] Order(AngleSharp.Dom.IElement root) =>
        root.Children.Select(el => string.IsNullOrEmpty(el.ClassName) ? el.LocalName : el.ClassName!).ToArray();

    [Fact]
    public void The_error_is_static_text_with_its_prefix_not_an_alert()
    {
        var cut = Make(p => p.Add(x => x.InputId, "n").Add(x => x.Description, "Help").Add(x => x.Error, "Bad")
            .Add(x => x.ErrorPrefix, "Error:").Add(x => x.DescribedBy, "count").AddChildContent("<input id=\"n\" />"));
        Assert.Empty(cut.FindAll("[role=alert], [aria-live]"));
        Assert.Equal("Help", cut.Find("#n-desc").TextContent);
        Assert.Equal("Error: Bad", cut.Find("#n-error").TextContent);
        Assert.Equal("n-desc n-error count", cut.Instance.DescribedByIds);
        Assert.True(cut.Find("div").HasAttribute("data-invalid"));
        Assert.Equal(["field-label", "field-description", "input", "field-error"], Order(cut.Find("div")));
        cut.SetParametersAndRender(p => p.Add(x => x.ErrorPosition, "before"));
        Assert.Equal(["field-label", "field-description", "field-error", "input"], Order(cut.Find("div")));
    }

    [Fact]
    public void Required_and_optional_are_the_consumers_words_and_there_is_no_asterisk()
    {
        var cut = Make(p => p.Add(x => x.Required, true));
        Assert.Equal("true", cut.Find("div").GetAttribute("data-required"));
        Assert.Equal("Name", cut.Find("label").TextContent);
        cut.SetParametersAndRender(p => p.Add(x => x.RequiredText, "(required)").Add(x => x.OptionalText, "(optional)"));
        Assert.Equal("Name (required)", cut.Find("label").TextContent);
        cut.SetParametersAndRender(p => p.Add(x => x.Required, false));
        Assert.Equal("Name (optional)", cut.Find("label").TextContent);
        Assert.False(cut.Find("div").HasAttribute("data-invalid"));
    }

    [Fact]
    public void As_fieldset_is_named_by_its_legend_and_described_as_a_whole()
    {
        var cut = Make(p => p.Add(x => x.As, "fieldset").Add(x => x.InputId, "n").Add(x => x.Error, "Bad"));
        var root = cut.Find("fieldset.field");
        Assert.Equal("Name", cut.Find("legend.field-label").TextContent);
        Assert.Empty(cut.FindAll("label"));
        Assert.Equal("n-error", root.GetAttribute("aria-describedby"));
        Assert.Empty(JSInterop.Invocations);
    }

    // P96-T46: Field links its description and error to the control through Field.razor.js, after each change.
    [Fact]
    public void As_fieldset_marks_itself_required_and_invalid_only_when_it_is()
    {
        var plain = RenderComponent<Field>(p => p.Add(x => x.Label, "Contact").Add(x => x.As, "fieldset")).Find("fieldset");
        Assert.False(plain.HasAttribute("data-required"));
        Assert.False(plain.HasAttribute("data-invalid"));

        var marked = RenderComponent<Field>(p => p.Add(x => x.Label, "Contact").Add(x => x.As, "fieldset")
            .Add(x => x.Required, true).Add(x => x.Error, "Choose one")).Find("fieldset");
        Assert.Equal("true", marked.GetAttribute("data-required"));
        Assert.True(marked.HasAttribute("data-invalid"));
    }

    [Fact]
    public void Links_the_description_and_error_to_the_control_and_again_when_the_error_goes()
    {
        var module = JSInterop.SetupModule(Field.ModulePath);
        var handle = module.SetupModule("attach", _ => true);
        handle.SetupVoid("set", _ => true);
        var cut = Make(p => p
            .Add(x => x.InputId, "medicine")
            .Add(x => x.Description, "As on the label")
            .Add(x => x.Error, "Choose a medicine"));
        var first = Assert.Single(handle.Invocations, i => i.Identifier == "set");
        Assert.Equal(new object?[] { "medicine", "medicine-desc medicine-error", true }, first.Arguments);

        cut.SetParametersAndRender(p => p.Add(x => x.Error, (string?)null));
        var calls = handle.Invocations.Where(i => i.Identifier == "set").ToList();
        Assert.Equal(2, calls.Count);
        Assert.Equal(new object?[] { "medicine", "medicine-desc", false }, calls[1].Arguments);
        Assert.Equal("medicine-desc", cut.Instance.DescribedByIds);
    }

    // A render with nothing new to link (a parent re-rendering) makes no second call.
    [Fact]
    public void A_render_with_nothing_new_to_link_does_not_link_again()
    {
        var module = JSInterop.SetupModule(Field.ModulePath);
        var handle = module.SetupModule("attach", _ => true);
        handle.SetupVoid("set", _ => true);
        var cut = Make(p => p.Add(x => x.InputId, "dose").Add(x => x.Error, "Enter a dose"));
        cut.Render();
        cut.SetParametersAndRender(p => p.Add(x => x.Label, "Dose"));
        Assert.Single(handle.Invocations, i => i.Identifier == "set");
    }

    // A change while the module is still loading waits for it, and the state it then links is the latest one.
    [Fact]
    public async Task A_change_while_the_module_loads_is_linked_once_it_has_loaded()
    {
        var attach = new TaskCompletionSource<IJSObjectReference>();
        Services.AddSingleton<IJSRuntime>(new PendingAttachRuntime(attach.Task));
        var handle = new RecordingHandle();
        var cut = Make(p => p.Add(x => x.InputId, "dose").Add(x => x.Error, "Enter a dose"));
        cut.SetParametersAndRender(p => p.Add(x => x.Error, (string?)null));
        Assert.Empty(handle.Sets);

        // Resolve on the renderer's dispatcher, then wait for its queue: the set call causes no render to wait for.
        await cut.InvokeAsync(() => attach.SetResult(handle));
        for (var i = 0; i < 100 && handle.Sets.Count == 0; i++) await cut.InvokeAsync(() => Task.Delay(10));
        Assert.Single(handle.Sets);
        Assert.Equal(new object?[] { "dose", "", false }, handle.Sets[0]);
    }

    [Fact]
    public void A_callers_aria_describedby_on_a_fieldset_is_read_last_not_instead()
    {
        var cut = Make(p => p.Add(x => x.InputId, "c").Add(x => x.Description, "Choose one").Add(x => x.Error, "Choose")
            .Add(x => x.As, "fieldset").AddUnmatched("aria-describedby", "extra"));
        Assert.Equal("c-desc c-error extra", cut.Find("fieldset").GetAttribute("aria-describedby"));
    }

    [Fact]
    public void A_callers_aria_describedby_goes_to_the_control_unless_the_wrapper_has_a_role()
    {
        var plain = Make(p => p.Add(x => x.InputId, "n").Add(x => x.Description, "Full name").AddUnmatched("aria-describedby", "extra"));
        Assert.Equal("n-desc extra", plain.Instance.DescribedByIds);
        Assert.False(plain.Find("div").HasAttribute("aria-describedby"));

        var grouped = Make(p => p.Add(x => x.InputId, "s").Add(x => x.Description, "In cm")
            .AddUnmatched("role", "group").AddUnmatched("aria-describedby", "extra"));
        Assert.Equal("s-desc", grouped.Instance.DescribedByIds);
        Assert.Equal("extra", grouped.Find("div").GetAttribute("aria-describedby"));
    }

#pragma warning disable BL0016
    // import resolves at once; the module's attach waits until the test resolves it.
    private sealed class PendingAttachRuntime(Task<IJSObjectReference> attach) : IJSRuntime, IJSObjectReference
    {
        public ValueTask<TValue> InvokeAsync<TValue>(string identifier, object?[]? args) =>
            InvokeAsync<TValue>(identifier, CancellationToken.None, args);

        public ValueTask<TValue> InvokeAsync<TValue>(string identifier, CancellationToken cancellationToken, object?[]? args) =>
            identifier == "attach"
                ? new ValueTask<TValue>((Task<TValue>)(object)attach)
                : ValueTask.FromResult((TValue)(object)this);

        public ValueTask DisposeAsync() => ValueTask.CompletedTask;
    }

    private sealed class RecordingHandle : IJSObjectReference
    {
        public List<object?[]?> Sets { get; } = new();

        public ValueTask<TValue> InvokeAsync<TValue>(string identifier, object?[]? args) =>
            InvokeAsync<TValue>(identifier, CancellationToken.None, args);

        public ValueTask<TValue> InvokeAsync<TValue>(string identifier, CancellationToken cancellationToken, object?[]? args)
        {
            if (identifier == "set") Sets.Add(args);
            return ValueTask.FromResult(default(TValue)!);
        }

        public ValueTask DisposeAsync() => ValueTask.CompletedTask;
    }
#pragma warning restore BL0016
}
