using Bunit;
using LilyBlazorHeadless.Components;
using Microsoft.AspNetCore.Components;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.JSInterop;
using Xunit;

namespace LilyBlazorHeadless.Tests;

/// <summary>
/// Branch and line coverage for overlay, dialog, popover, and JS-module component lifecycles:
/// pending first-render handles, idempotent toggle callbacks, pre-render disposal,
/// re-render (!firstRender) early exits, and JSDisconnectedException resilience.
/// </summary>
public class OverlayLifecycleBranchTests : BunitContext
{
#pragma warning disable BL0016
    private sealed class PendingJsRuntime : IJSRuntime
    {
        private readonly TaskCompletionSource<IJSObjectReference> _pending = new();
        private readonly bool _resolveNonPopover;

        public PendingJsRuntime(bool resolveNonPopover = false) => _resolveNonPopover = resolveNonPopover;

        public ValueTask<TValue> InvokeAsync<TValue>(string identifier, object?[]? args) =>
            InvokeAsync<TValue>(identifier, CancellationToken.None, args);

        public ValueTask<TValue> InvokeAsync<TValue>(string identifier, CancellationToken cancellationToken, object?[]? args)
        {
            if (typeof(TValue) == typeof(IJSObjectReference))
            {
                if (_resolveNonPopover && !(identifier == "import" && args is [string path] && path == Popover.ModulePath))
                    return ValueTask.FromResult((TValue)(object)new DisconnectingModule());
                return new ValueTask<TValue>(_pending.Task.ContinueWith(t => (TValue)(object)t.Result));
            }
            return ValueTask.FromResult(default(TValue)!);
        }
    }

    private sealed class DisconnectingModule : IJSObjectReference
    {
        public ValueTask<TValue> InvokeAsync<TValue>(string identifier, object?[]? args) =>
            InvokeAsync<TValue>(identifier, CancellationToken.None, args);

        public ValueTask<TValue> InvokeAsync<TValue>(string identifier, CancellationToken cancellationToken, object?[]? args)
        {
            if (identifier is "dispose" or "close")
                throw new JSDisconnectedException("disconnected");
            if (typeof(TValue) == typeof(IJSObjectReference))
                return ValueTask.FromResult((TValue)(object)new DisconnectingModule());
            return ValueTask.FromResult(default(TValue)!);
        }

        public ValueTask DisposeAsync() => ValueTask.CompletedTask;
    }

    private sealed class DisconnectingJsRuntime : IJSRuntime
    {
        public ValueTask<TValue> InvokeAsync<TValue>(string identifier, object?[]? args) =>
            InvokeAsync<TValue>(identifier, CancellationToken.None, args);

        public ValueTask<TValue> InvokeAsync<TValue>(string identifier, CancellationToken cancellationToken, object?[]? args)
        {
            if (typeof(TValue) == typeof(IJSObjectReference))
                return ValueTask.FromResult((TValue)(object)new DisconnectingModule());
            return ValueTask.FromResult(default(TValue)!);
        }
    }
#pragma warning restore BL0016

    [Fact]
    public async Task Popover_family_idempotent_toggle_and_prerender_dispose()
    {
        JSInterop.Mode = JSRuntimeMode.Loose;

        // ContextMenu
        var cm = Render<ContextMenu>(p => p.Add(x => x.Label, "Menu").Add(x => x.Open, false));
        await cm.InvokeAsync(() => cm.Instance.OnPopoverToggle(false));
        await new ContextMenu().DisposeAsync();

        // ContextualHelp
        var ch = Render<ContextualHelp>(p => p.Add(x => x.Label, "Help").Add(x => x.TriggerLabel, "?").Add(x => x.Expanded, false));
        await ch.InvokeAsync(() => ch.Instance.OnPopoverToggle(false));
        await new ContextualHelp().DisposeAsync();

        // DropdownMenu
        var dm = Render<DropdownMenu>(p => p.Add(x => x.Label, "Actions").Add(x => x.Open, false));
        await dm.InvokeAsync(() => dm.Instance.OnPopoverToggle(false));
        await new DropdownMenu().DisposeAsync();

        // Popover
        var po = Render<Popover>(p => p.Add(x => x.Label, "Info").Add(x => x.Open, false));
        await po.InvokeAsync(() => po.Instance.OnPopoverToggle(false));
        await new Popover().DisposeAsync();

        // Popup
        var pu = Render<Popup>(p => p.Add(x => x.Label, "Info").Add(x => x.Open, false));
        await pu.InvokeAsync(() => pu.Instance.OnPopoverToggle(false));
        await new Popup().DisposeAsync();

        // SplitButton
        var sb = Render<SplitButton>(p => p.Add(x => x.Label, "Save").Add(x => x.PrimaryLabel, "Save").Add(x => x.MenuLabel, "More").Add(x => x.MenuOpen, false));
        await sb.InvokeAsync(() => sb.Instance.OnPopoverToggle(false));
        await new SplitButton().DisposeAsync();

        // ActionGroup (also covers TriggerContent non-null vs null)
        var ag = Render<ActionGroup>(p => p
            .Add(x => x.Label, "Tools")
            .Add(x => x.OverflowLabel, "More")
            .Add(x => x.Overflow, (RenderFragment)(b => b.AddContent(0, "Item")))
            .Add(x => x.TriggerContent, (RenderFragment)(b => b.AddContent(0, "MoreIcon")))
            .Add(x => x.OverflowOpen, false));
        Assert.Equal("MoreIcon", ag.Find(".action-group-overflow-trigger").TextContent);
        await ag.InvokeAsync(() => ag.Instance.OnPopoverToggle(false));
        await new ActionGroup().DisposeAsync();

        // KeyedPopoverBase, ManualPopoverBase, DetailsBase, KeyedComponentBase, ScrollerBase, TagInputDiv, TextInputWithSearch, Visible
        var mentions = Render<MentionsInput>(p => p.Add(x => x.Label, "Note"));
        await mentions.InvokeAsync(() => mentions.Instance.OnPopoverToggle(true));
        await new MentionsInput().DisposeAsync();

        var tooltip = Render<Tooltip>(p => p.Add(x => x.Label, "Tip"));
        await tooltip.InvokeAsync(() => tooltip.Instance.OnPopoverToggle(true));
        await new Tooltip().DisposeAsync();

        await new Details().DisposeAsync();
        await new ScrollerBase().DisposeAsync();
        await new TagInputDiv().DisposeAsync();
        await new TextInputWithSearch().DisposeAsync();
        await new Visible().DisposeAsync();
    }

    [Fact]
    public void Popover_family_rerender_while_first_attach_pending_skips_sync()
    {
        using var ctx = new BunitContext();
        ctx.Services.AddSingleton<IJSRuntime>(new PendingJsRuntime());

        var cb = ctx.Render<Combobox>(p => p.Add(x => x.Label, "Fruit").Add(x => x.Open, false));
        cb.Render(p => p.Add(x => x.Open, true));

        var cm = ctx.Render<ContextMenu>(p => p.Add(x => x.Label, "Menu").Add(x => x.Open, false));
        cm.Render(p => p.Add(x => x.Open, true));

        var ch = ctx.Render<ContextualHelp>(p => p.Add(x => x.Label, "Help").Add(x => x.TriggerLabel, "?").Add(x => x.Expanded, false));
        ch.Render(p => p.Add(x => x.Expanded, true));

        var dm = ctx.Render<DropdownMenu>(p => p.Add(x => x.Label, "Actions").Add(x => x.Open, false));
        dm.Render(p => p.Add(x => x.Open, true));

        var po = ctx.Render<Popover>(p => p.Add(x => x.Label, "Info").Add(x => x.Open, false));
        po.Render(p => p.Add(x => x.Open, true));

        var pu = ctx.Render<Popup>(p => p.Add(x => x.Label, "Info").Add(x => x.Open, false));
        pu.Render(p => p.Add(x => x.Open, true));

        var sb = ctx.Render<SplitButton>(p => p.Add(x => x.Label, "Save").Add(x => x.PrimaryLabel, "Save").Add(x => x.MenuLabel, "More").Add(x => x.MenuOpen, false));
        sb.Render(p => p.Add(x => x.MenuOpen, true));

        var ag = ctx.Render<ActionGroup>(p => p
            .Add(x => x.Label, "Tools")
            .Add(x => x.Overflow, (RenderFragment)(b => b.AddContent(0, "Item")))
            .Add(x => x.OverflowOpen, false));
        ag.Render(p => p.Add(x => x.OverflowOpen, true));

        // ActionGroup with keys module resolved so _self is set while popover _handle stays pending
        using var agCtx = new BunitContext();
        agCtx.Services.AddSingleton<IJSRuntime>(new PendingJsRuntime(resolveNonPopover: true));
        var ag2 = agCtx.Render<ActionGroup>(p => p
            .Add(x => x.Label, "Tools")
            .Add(x => x.Overflow, (RenderFragment)(b => b.AddContent(0, "Item")))
            .Add(x => x.OverflowOpen, false));
        ag2.Render(p => p.Add(x => x.OverflowOpen, true));

        var kp = ctx.Render<MentionsInput>(p => p.Add(x => x.Label, "Note").Add(x => x.Expanded, false));
        kp.Render(p => p.Add(x => x.Expanded, true));

        var mp = ctx.Render<Tooltip>(p => p.Add(x => x.Label, "Tip").Add(x => x.Visible, false));
        mp.Render(p => p.Add(x => x.Visible, true));
    }

    [Fact]
    public void Dialog_family_rerender_while_open_and_nested_close_are_idempotent()
    {
        JSInterop.Mode = JSRuntimeMode.Loose;

        // Drawer: re-render while already open + nested onclose inside OpenChanged
        IRenderedComponent<Drawer>? drawer = null;
        var drawerNested = false;
        drawer = Render<Drawer>(p => p
            .Add(x => x.Label, "Nav")
            .Add(x => x.Open, true)
            .Add(x => x.OpenChanged, (bool _) =>
            {
                if (!drawerNested) { drawerNested = true; drawer!.Find("dialog").TriggerEvent("onclose", EventArgs.Empty); }
            }));
        drawer.Render(p => p.Add(x => x.Side, "right"));
        drawer.Find("dialog").TriggerEvent("oncancel", EventArgs.Empty);
        Assert.True(drawerNested);

        // Sheet
        IRenderedComponent<Sheet>? sheet = null;
        var sheetNested = false;
        sheet = Render<Sheet>(p => p
            .Add(x => x.Label, "Details")
            .Add(x => x.Open, true)
            .Add(x => x.OpenChanged, (bool _) =>
            {
                if (!sheetNested) { sheetNested = true; sheet!.Find("dialog").TriggerEvent("onclose", EventArgs.Empty); }
            }));
        sheet.Render(p => p.Add(x => x.Side, "bottom"));
        sheet.Find("dialog").TriggerEvent("oncancel", EventArgs.Empty);
        Assert.True(sheetNested);

        // SlideOutDrawer
        IRenderedComponent<SlideOutDrawer>? slide = null;
        var slideNested = false;
        slide = Render<SlideOutDrawer>(p => p
            .Add(x => x.Label, "Panel")
            .Add(x => x.Open, true)
            .Add(x => x.OpenChanged, (bool _) =>
            {
                if (!slideNested) { slideNested = true; slide!.Find("dialog").TriggerEvent("onclose", EventArgs.Empty); }
            }));
        slide.Render(p => p.Add(x => x.CssClass, "extra"));
        slide.Find("dialog").TriggerEvent("oncancel", EventArgs.Empty);
        Assert.True(slideNested);

        // ModalDialogBase (via Dialog)
        IRenderedComponent<Dialog>? dialog = null;
        var dialogNested = false;
        dialog = Render<Dialog>(p => p
            .Add(x => x.Label, "Confirm")
            .Add(x => x.Open, true)
            .Add(x => x.OpenChanged, (bool _) =>
            {
                if (!dialogNested) { dialogNested = true; dialog!.Find("dialog").TriggerEvent("onclose", EventArgs.Empty); }
            }));
        dialog.Render(p => p.Add(x => x.CssClass, "extra"));
        dialog.Find("dialog").TriggerEvent("oncancel", EventArgs.Empty);
        Assert.True(dialogNested);
    }

    // A module whose own disposal finds the circuit gone, as the direction module's can.
    private sealed class GoneModule : IJSObjectReference
    {
        public ValueTask<TValue> InvokeAsync<TValue>(string identifier, object?[]? args) => ValueTask.FromResult(default(TValue)!);

        public ValueTask<TValue> InvokeAsync<TValue>(string identifier, CancellationToken cancellationToken, object?[]? args) =>
            ValueTask.FromResult(default(TValue)!);

        public ValueTask DisposeAsync() => throw new JSDisconnectedException("disconnected");
    }

#pragma warning disable BL0016
    private sealed class GoneJsRuntime : IJSRuntime
    {
        public ValueTask<TValue> InvokeAsync<TValue>(string identifier, object?[]? args) =>
            InvokeAsync<TValue>(identifier, CancellationToken.None, args);

        public ValueTask<TValue> InvokeAsync<TValue>(string identifier, CancellationToken cancellationToken, object?[]? args) =>
            ValueTask.FromResult((TValue)(object)new GoneModule());
    }
#pragma warning restore BL0016

    [Fact]
    public async Task A_direction_module_is_dropped_quietly_when_the_circuit_has_gone()
    {
        using var ctx = new BunitContext();
        ctx.Services.AddSingleton<IJSRuntime>(new GoneJsRuntime());
        var bar = ctx.Render<ScrollBar>(p => p.Add(x => x.Label, "Scroll").Add(x => x.Orientation, "horizontal"));

        // The first right-to-left question asks isRtl of this runtime's module, which answers false.
        var asked = bar.Find(".scroll-bar").KeyDownAsync(new Microsoft.AspNetCore.Components.Web.KeyboardEventArgs { Key = "ArrowLeft" });
        await asked;
        await bar.Instance.DisposeAsync();
    }

    [Fact]
    public async Task Disconnecting_JSRuntime_is_ignored_on_dispose_across_components()
    {
        using var ctx = new BunitContext();
        ctx.Services.AddSingleton<IJSRuntime>(new DisconnectingJsRuntime());

        var drawer = ctx.Render<Drawer>(p => p.Add(x => x.Label, "Nav").Add(x => x.Open, true));
        await drawer.Instance.DisposeAsync();

        var sheet = ctx.Render<Sheet>(p => p.Add(x => x.Label, "Details").Add(x => x.Open, true));
        await sheet.Instance.DisposeAsync();

        var slide = ctx.Render<SlideOutDrawer>(p => p.Add(x => x.Label, "Panel").Add(x => x.Open, true));
        await slide.Instance.DisposeAsync();

        var dialog = ctx.Render<Dialog>(p => p.Add(x => x.Label, "Confirm").Add(x => x.Open, true));
        await dialog.Instance.DisposeAsync();

        var menuBar = ctx.Render<MenuBar>(p => p.Add(x => x.Label, "Main"));
        menuBar.Render(p => p.Add(x => x.CssClass, "extra"));
        await menuBar.Instance.DisposeAsync();

        var navMenu = ctx.Render<NavigationMenu>(p => p.Add(x => x.Label, "Nav").Add(x => x.Overflow, true));
        navMenu.Render(p => p.Add(x => x.CssClass, "extra"));
        await navMenu.Instance.DisposeAsync();
    }

    [Fact]
    public void Rerender_after_first_render_returns_early_for_module_attached_components()
    {
        JSInterop.Mode = JSRuntimeMode.Loose;

        Render<ScrollerBase>(p => p.Add(x => x.Label, "Story"))
            .Render(p => p.Add(x => x.CssClass, "x"));

        Render<FileTree>(p => p.Add(x => x.Label, "Files"))
            .Render(p => p.Add(x => x.CssClass, "x"));

        Render<Menu>(p => p.Add(x => x.Label, "Menu"))
            .Render(p => p.Add(x => x.CssClass, "x"));

        Render<TabBar>(p => p.Add(x => x.Label, "Tabs"))
            .Render(p => p.Add(x => x.CssClass, "x"));

        Render<TileMap>(p => p.Add(x => x.Label, "Map"))
            .Render(p => p.Add(x => x.CssClass, "x"));

        Render<TransferList>(p => p.Add(x => x.Label, "Roles"))
            .Render(p => p.Add(x => x.CssClass, "x"));

        Render<TreeList>(p => p.Add(x => x.Label, "Tree"))
            .Render(p => p.Add(x => x.CssClass, "x"));

        Render<TreeMenu>(p => p.Add(x => x.Label, "Tree"))
            .Render(p => p.Add(x => x.CssClass, "x"));

        // ContentsNav: Spy=false re-render hits !Spy && _module is null; Spy=true re-render hits !Spy false
        var nav = Render<ContentsNav>(p => p.Add(x => x.Label, "Contents").Add(x => x.Spy, false));
        nav.Render(p => p.Add(x => x.CssClass, "x"));
        var spyNav = Render<ContentsNav>(p => p.Add(x => x.Label, "Contents").Add(x => x.Spy, true));
        spyNav.Render(p => p.Add(x => x.CssClass, "x"));
    }
}
