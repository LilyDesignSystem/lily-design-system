using Bunit;
using LilyBlazorHeadless.Components;
using Microsoft.AspNetCore.Components;
using Microsoft.AspNetCore.Components.Web;
using Xunit;

namespace LilyBlazorHeadless.Tests.Components;

// LightboxDialog is a <dialog> opened with showModal() through ModalDialogBase's interop, as Sheet is; bUnit has no
// browser, so these tests assert the interop calls, the buttons and the keys.
public class LightboxDialogTests : TestContext
{
    private const string DirectionPath = "./_content/LilyDesignSystem.Blazor.Headless/direction.js";
    private readonly BunitJSModuleInterop _module;
    private readonly List<string> _log = new();

    public LightboxDialogTests()
    {
        _module = JSInterop.SetupModule(Drawer.ModulePath);
        var handle = _module.SetupModule(i => i.Identifier == "open");
        handle.SetupVoid("close").SetVoidResult();
    }

    private IRenderedComponent<LightboxDialog> Open(Action<ComponentParameterCollectionBuilder<LightboxDialog>>? extra = null) =>
        RenderComponent<LightboxDialog>(p =>
        {
            p.Add(x => x.Label, "Harbour, photo 2 of 3")
                .Add(x => x.CloseLabel, "Close")
                .Add(x => x.Open, true)
                .AddChildContent("<p>PICTURE</p>")
                .Add(x => x.OnPrevious, EventCallback.Factory.Create(this, () => _log.Add("previous")))
                .Add(x => x.OnNext, EventCallback.Factory.Create(this, () => _log.Add("next")));
            extra?.Invoke(p);
        });

    private void Direction(bool rtl) =>
        JSInterop.SetupModule(DirectionPath).Setup<bool>("isRtl", _ => true).SetResult(rtl);

    [Fact]
    public void Renders_nothing_and_calls_no_interop_while_closed()
    {
        var cut = RenderComponent<LightboxDialog>(p => p.Add(x => x.Label, "L").Add(x => x.CloseLabel, "Close"));
        Assert.Empty(cut.FindAll("dialog"));
        Assert.Empty(JSInterop.Invocations);
    }

    [Fact]
    public void Is_a_labelled_modal_dialog_with_the_close_button_first()
    {
        var cut = Open(p => p.Add(x => x.CssClass, "extra").AddUnmatched("data-test", "value")
            .Add(x => x.Caption, "<span>At dawn</span>"));
        var dialog = cut.Find("dialog.lightbox-dialog.extra");
        Assert.Equal("Harbour, photo 2 of 3", dialog.GetAttribute("aria-label"));
        Assert.Equal("true", dialog.GetAttribute("aria-modal"));
        Assert.Equal("value", dialog.GetAttribute("data-test"));
        Assert.Equal("lightbox-dialog-close", dialog.FirstElementChild!.ClassName);
        Assert.Equal("Close", dialog.FirstElementChild!.TextContent);
        Assert.Equal("PICTURE", cut.Find("figure.lightbox-dialog-figure p").TextContent);
        Assert.Equal("At dawn", cut.Find("figcaption.lightbox-dialog-caption").TextContent);
        Assert.Empty(cut.FindAll(".lightbox-dialog-previous"));
        Assert.Empty(cut.FindAll(".lightbox-dialog-next"));
        Assert.Single(_module.Invocations, i => i.Identifier == "open");
    }

    [Fact]
    public void Without_a_caption_there_is_no_figcaption()
    {
        Assert.Empty(Open().FindAll("figcaption"));
    }

    [Fact]
    public void The_close_button_and_Escape_close_it()
    {
        var closed = new List<bool>();
        var cut = Open(p => p.Add(x => x.OpenChanged, EventCallback.Factory.Create<bool>(this, closed.Add)));
        cut.Find(".lightbox-dialog-close").Click();
        Assert.Empty(cut.FindAll("dialog"));
        var second = Open(p => p.Add(x => x.OpenChanged, EventCallback.Factory.Create<bool>(this, closed.Add)));
        second.Find("dialog").KeyDown(new KeyboardEventArgs { Key = "Escape" });
        Assert.Empty(second.FindAll("dialog"));
        Assert.Equal(new[] { false, false }, closed);
    }

    [Fact]
    public void Previous_and_next_buttons_and_the_arrows_report_and_modifier_arrows_do_not()
    {
        Direction(false);
        var cut = Open(p => p.Add(x => x.PreviousLabel, "Previous").Add(x => x.NextLabel, "Next"));
        cut.Find(".lightbox-dialog-previous").Click();
        cut.Find(".lightbox-dialog-next").Click();
        var dialog = cut.Find("dialog");
        dialog.KeyDown(new KeyboardEventArgs { Key = "ArrowLeft" });
        dialog.KeyDown(new KeyboardEventArgs { Key = "ArrowRight" });
        dialog.KeyDown(new KeyboardEventArgs { Key = "ArrowRight", AltKey = true });
        dialog.KeyDown(new KeyboardEventArgs { Key = "ArrowLeft", CtrlKey = true });
        dialog.KeyDown(new KeyboardEventArgs { Key = "ArrowUp" });
        Assert.Equal(new[] { "previous", "next", "previous", "next" }, _log);
    }

    [Fact]
    public void Right_to_left_swaps_the_arrows()
    {
        Direction(true);
        var cut = Open(p => p.Add(x => x.PreviousLabel, "Previous").Add(x => x.NextLabel, "Next"));
        cut.Find("dialog").KeyDown(new KeyboardEventArgs { Key = "ArrowLeft" });
        Assert.Equal(new[] { "next" }, _log);
    }

    [Fact]
    public void An_arrow_without_its_button_does_nothing()
    {
        Direction(false);
        var cut = Open(p => p.Add(x => x.NextLabel, "Next"));
        cut.Find("dialog").KeyDown(new KeyboardEventArgs { Key = "ArrowLeft" });
        Assert.Empty(_log);
        Assert.NotEmpty(cut.FindAll("dialog"));
    }

    [Fact]
    public void ArrowRight_without_a_next_button_does_nothing()
    {
        Direction(false);
        var cut = Open(p => p.Add(x => x.PreviousLabel, "Previous"));
        cut.Find("dialog").KeyDown(new KeyboardEventArgs { Key = "ArrowRight" });
        Assert.Empty(_log);
        Assert.NotEmpty(cut.FindAll("dialog"));
    }
}
