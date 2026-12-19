using Bunit;
using LilyBlazorHeadless.Components;
using Microsoft.AspNetCore.Components;
using Xunit;

namespace LilyBlazorHeadless.Tests.Components;

// tasks.md P14-T4: the dialog is opened with showModal() through Drawer.razor.js (ModalDialogBase). bUnit mocks the
// JS, so these tests assert the markup, the open/close state and the module call; the Tab trap and inert page are the
// browser's part.
public class AlertDialogTests : TestContext
{
    public AlertDialogTests()
    {
        JSInterop.Mode = JSRuntimeMode.Loose;
    }

    private IRenderedComponent<AlertDialog> Render(Action<ComponentParameterCollectionBuilder<AlertDialog>>? more = null, bool open = true) =>
        RenderComponent<AlertDialog>(p =>
        {
            p.Add(x => x.Title, "Delete file?").Add(x => x.Open, open).AddChildContent("<button>Inside</button>");
            more?.Invoke(p);
        });

    [Fact]
    public void Renders_with_kebab_base_class()
    {
        Assert.NotNull(Render().Find("dialog.alert-dialog"));
    }

    [Fact]
    public void CssClass_is_appended_to_kebab_base_class()
    {
        Assert.Contains("extra", Render(p => p.Add(x => x.CssClass, "extra")).Find(".alert-dialog").GetAttribute("class"));
    }

    [Fact]
    public void AdditionalAttributes_pass_through_to_root()
    {
        Assert.Equal("value", Render(p => p.AddUnmatched("data-test", "value")).Find(".alert-dialog").GetAttribute("data-test"));
    }

    [Fact]
    public void Open_dialog_is_opened_through_the_modal_module()
    {
        Render();
        var import = Assert.Single(JSInterop.Invocations, i => i.Identifier == "import");
        Assert.Equal(Drawer.ModulePath, import.Arguments[0]);
        var open = Assert.Single(JSInterop.Invocations, i => i.Identifier == "open");
        Assert.Equal(true, open.Arguments[1]);
    }

    [Fact]
    public void Closed_it_is_not_rendered_and_loads_no_module()
    {
        var cut = Render(open: false);
        Assert.Empty(cut.FindAll("dialog"));
        Assert.Empty(JSInterop.Invocations);
    }

    [Fact]
    public void The_native_cancel_event_closes_it_and_raises_OpenChanged()
    {
        bool? changed = null;
        var cut = Render(p => p.Add(x => x.OpenChanged, (bool v) => changed = v));
        cut.Find("dialog").TriggerEvent("oncancel", new EventArgs());
        Assert.Equal(false, changed);
        Assert.Empty(cut.FindAll("dialog"));
    }

    [Fact]
    public void Is_an_alertdialog_named_by_its_title_and_described_by_its_description()
    {
        var cut = Render(p => p.Add(x => x.Description, "This cannot be undone."));
        var el = cut.Find("dialog");
        Assert.Equal("alertdialog", el.GetAttribute("role"));
        Assert.Equal("true", el.GetAttribute("aria-modal"));
        Assert.Equal("Delete file?", cut.Find($"#{el.GetAttribute("aria-labelledby")}").TextContent);
        Assert.Equal("This cannot be undone.", cut.Find($"#{el.GetAttribute("aria-describedby")}").TextContent);
    }

    [Fact]
    public void Without_a_description_there_is_no_aria_describedby()
    {
        Assert.False(Render().Find("dialog").HasAttribute("aria-describedby"));
    }

    // Focus targets (tasks.md P85-T16): a function, because a reference has a value only once it is rendered.
    private ElementReference _cancel;

    private RenderFragment CancelButton => builder =>
    {
        builder.OpenElement(0, "button");
        builder.AddElementReferenceCapture(1, element => _cancel = element);
        builder.CloseElement();
    };

    [Fact]
    public void InitialFocus_and_ReturnFocus_go_to_the_module_once_rendered()
    {
        var cut = Render(p => p.Add(x => x.ChildContent, CancelButton)
            .Add(x => x.InitialFocus, () => _cancel)
            .Add(x => x.ReturnFocus, () => _cancel));
        Assert.NotNull(_cancel.Id);
        var open = Assert.Single(JSInterop.Invocations, i => i.Identifier == "open");
        Assert.Equal(_cancel, open.Arguments[2]);
        Assert.Equal(_cancel, open.Arguments[3]);
        cut.SetParametersAndRender(p => p.Add(x => x.Open, false));
        var close = Assert.Single(JSInterop.Invocations, i => i.Identifier == "close");
        Assert.Equal(_cancel, Assert.Single(close.Arguments));
    }

    [Fact]
    public void A_focus_target_not_rendered_yet_is_left_out()
    {
        var cut = Render(p => p.Add(x => x.InitialFocus, () => default(ElementReference)).Add(x => x.ReturnFocus, () => null));
        var open = Assert.Single(JSInterop.Invocations, i => i.Identifier == "open");
        Assert.Null(open.Arguments[2]);
        Assert.Null(open.Arguments[3]);
        cut.SetParametersAndRender(p => p.Add(x => x.Open, false));
        Assert.Empty(Assert.Single(JSInterop.Invocations, i => i.Identifier == "close").Arguments);
    }

    [Theory]
    [InlineData(null, "P")]
    [InlineData(1, "H1")]
    [InlineData(2, "H2")]
    [InlineData(3, "H3")]
    [InlineData(4, "H4")]
    [InlineData(5, "H5")]
    [InlineData(6, "H6")]
    public void The_title_is_a_paragraph_or_the_heading_asked_for_and_names_it_either_way(int? level, string tag)
    {
        var cut = Render(p => p.Add(x => x.HeadingLevel, level).Add(x => x.Description, "This cannot be undone."));
        var title = cut.Find(".alert-dialog-content > .alert-dialog-title");
        Assert.Equal(tag, title.TagName);
        Assert.Equal("Delete file?", title.TextContent);
        Assert.Equal(title.Id, cut.Find("dialog").GetAttribute("aria-labelledby"));
        Assert.NotNull(cut.Find(".alert-dialog-content > .alert-dialog-description"));
    }

    [Fact]
    public void Escape_closes_it_and_another_key_does_not()
    {
        bool? changed = null;
        var cut = Render(p => p.Add(x => x.OpenChanged, (bool v) => changed = v));
        cut.Find("dialog").KeyDown("Enter");
        Assert.Null(changed);
        cut.Find("dialog").KeyDown("Escape");
        Assert.Equal(false, changed);
    }

    [Fact]
    public void Dismissible_false_keeps_it_open_on_Escape_and_cancel()
    {
        bool? changed = null;
        var cut = Render(p => p.Add(x => x.Dismissible, false).Add(x => x.OpenChanged, (bool v) => changed = v));
        cut.Find("dialog").KeyDown("Escape");
        cut.Find("dialog").TriggerEvent("oncancel", new EventArgs());
        Assert.Null(changed);
        Assert.Single(cut.FindAll("dialog"));
    }
}
