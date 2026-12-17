// TextSizePicker — code-behind. See spec/index.md for the contract.

using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading;
using System.Threading.Tasks;
using LilyBlazorHeadless.Components;
using Microsoft.AspNetCore.Components;
using Microsoft.AspNetCore.Components.Web;
using Microsoft.JSInterop;

namespace LilyDesignSystem.Blazor.Helpers;

/// <summary>
/// Context passed to a custom <c>ChildContent</c> render fragment. The
/// fragment replaces the default icon inside the button; it does not
/// render options. See <c>spec/index.md §4.2</c>.
/// </summary>
public sealed class TextSizePickerContext
{
    /// <summary>Currently selected size slug.</summary>
    public required string Value { get; init; }

    /// <summary>Is the listbox open?</summary>
    public required bool Open { get; init; }

    /// <summary>Resolve a slug to its display label.</summary>
    public required Func<string, string> LabelFor { get; init; }
}

public partial class TextSizePicker : ComponentBase
{
    // Default button icon: a bundled SVG (a stroke-drawn "A"), not a
    // Unicode character. Reversed 2026-09-16 from the font-dependent-glyph
    // convention (was the plain letter U+0041, exposed as the constant
    // LatinCapitalLetterA -- removed, not renamed). See TextSizePicker.razor.

    /// <summary>Monotonic instance counter; SSR-safe (no randomness, no clock).</summary>
    private static int _uid;

    // -------------------------------------------------------------------
    // Parameters — see spec/index.md §4.1.
    // -------------------------------------------------------------------

    /// <summary>Accessible name for the button and the listbox. Required.</summary>
    [Parameter, EditorRequired] public string Label { get; set; } = "";

    /// <summary>Available text-size slugs.</summary>
    [Parameter, EditorRequired] public IReadOnlyList<string> Sizes { get; set; } = Array.Empty<string>();

    /// <summary>Currently selected size slug. Bindable via <c>@bind-Value</c>.</summary>
    [Parameter] public string Value { get; set; } = "";

    /// <summary>Two-way binding callback for <see cref="Value"/>.</summary>
    [Parameter] public EventCallback<string> ValueChanged { get; set; }

    /// <summary>Initial size when nothing else is supplied.</summary>
    [Parameter] public string? DefaultValue { get; set; }

    /// <summary>If set, persist the selection to <c>localStorage</c>.</summary>
    [Parameter] public string? StorageKey { get; set; }

    /// <summary>Shared <c>name</c> attribute for the hidden input.</summary>
    [Parameter] public string Name { get; set; } = "text-size";

    /// <summary>Optional pretty labels per size slug.</summary>
    [Parameter]
    public IReadOnlyDictionary<string, string> SizeLabels { get; set; }
        = new Dictionary<string, string>();

    /// <summary>Replaces the default "A" icon inside the button.</summary>
    [Parameter] public RenderFragment<TextSizePickerContext>? ChildContent { get; set; }

    /// <summary>Called after the control applies a new size.</summary>
    [Parameter] public EventCallback<string> OnChange { get; set; }

    /// <summary>Extra CSS class merged into the root &lt;div&gt;.</summary>
    [Parameter] public string CssClass { get; set; } = "";

    /// <summary>Is the popup open? Bindable: <c>@bind-Open</c>. Setting it from the parent opens or closes the popup without moving focus.</summary>
    [Parameter] public bool Open { get; set; }

    /// <summary>Raised with the new open state whenever the picker changes it (the user's action, or <c>Disabled</c> closing it).</summary>
    [Parameter] public EventCallback<bool> OpenChanged { get; set; }

    /// <summary>Disables the button; an open popup closes.</summary>
    [Parameter] public bool Disabled { get; set; }

    /// <summary>Captures all unmatched attributes; spread onto the root.</summary>
    [Parameter(CaptureUnmatchedValues = true)]
    public Dictionary<string, object>? AdditionalAttributes { get; set; }

    [Inject] private IJSRuntime JS { get; set; } = default!;

    // -------------------------------------------------------------------
    // Instance state.
    // -------------------------------------------------------------------

    private readonly string _baseId = $"text-size-picker-{Interlocked.Increment(ref _uid)}";

    private bool _initialised;

    private string _keptValue = "";
    private bool _open;

    /// <summary>Records an open or close the picker made, for <c>@bind-Open</c>.</summary>
    private void ReportOpen(bool open)
    {
        Open = open;
        _ = OpenChanged.InvokeAsync(open);
    }

    /// <summary>Applies <c>Open</c> and <c>Disabled</c> from the parent: state only, focus stays put.</summary>
    protected override void OnParametersSet()
    {
        // An author's default below 1rem is refused when the picker is built, on the server as in the browser
        // (tasks.md P96-T40).
        if (!string.IsNullOrEmpty(DefaultValue)) InitialSize(Sizes, DefaultValue);

        if (Disabled && Open)
        {
            Open = false;
            _ = OpenChanged.InvokeAsync(false);
        }
        var wanted = Open && !Disabled;
        if (wanted != _open) _open = wanted;
    }
    private int _activeIndex = -1;

    private IconButton? _buttonComponent;
    private Listbox? _listComponent;

    private bool _focusListPending;
    private bool _focusButtonPending;

    /// <summary>Set while the component itself is moving focus, so the root's
    /// focusout handler does not read the move as "focus left the control".</summary>
    private bool _suppressFocusOut;

    /// <summary>Set when a keydown already handled activation, so the click that
    /// the browser synthesises for Enter / Space does not toggle a second time.</summary>
    private bool _suppressNextClick;

    // -------------------------------------------------------------------
    // Ids and view helpers used by the .razor markup.
    // -------------------------------------------------------------------

    private string ListId => $"{_baseId}-list";

    private string OptionId(int index) => $"{_baseId}-option-{index}";

    private string RootClass => $"text-size-picker {CssClass}".Trim();

    // -------------------------------------------------------------------
    // Helpers — exposed for tests and consumers.
    // -------------------------------------------------------------------

    /// <summary>
    /// Resolve a size slug to its display label: each hyphen-separated
    /// word title-cased, so <c>"x-large"</c> renders as <c>"X Large"</c>.
    /// Mirrors <c>ThemePicker.ThemeName</c> and <c>Locales.LocaleName</c>.
    /// </summary>
    /// <remarks>
    /// Public and pure, so consumers driving the control from their own
    /// UI can render matching labels without duplicating the rule.
    /// </remarks>
    public static string SizeName(string slug)
    {
        if (string.IsNullOrEmpty(slug)) return slug;
        return string.Join(" ", slug.Split('-')
            .Select(word => word.Length == 0 ? word : char.ToUpperInvariant(word[0]) + word[1..]));
    }

    /// <summary>
    /// The reference themes' text-size scale, largest first (tasks.md P96-T40). <c>normal</c> is the browser's own
    /// size (100%); the three steps after <c>smallest</c> (75%, 62.5% and 50%) are for people who want extreme
    /// density, and the themes map each slug to a percentage of the browser's size, so browser zoom keeps working.
    /// </summary>
    public static readonly IReadOnlyList<string> TextSizeSteps = Array.AsReadOnly(new[]
    {
        "largest", "larger", "large", "normal", "small", "smaller", "smallest", "tiny", "tinier", "tiniest",
    });

    /// <summary>
    /// Steps a person may choose for themselves but an author may never make the default (tasks.md P96-T40): text
    /// below 1rem is the reader's choice, never the page's. A <see cref="DefaultValue"/> among them throws an
    /// <see cref="ArgumentOutOfRangeException"/>, and the fallback when nothing is chosen skips them. A stored or
    /// bound choice of one of them is kept like any other.
    /// </summary>
    public static readonly IReadOnlyList<string> UserChosenSizes = Array.AsReadOnly(new[] { "tiny", "tinier", "tiniest" });

    /// <summary>
    /// The size used when the person has chosen none: <paramref name="defaultValue"/>, else "medium", else "normal",
    /// else the first size that is not one of <see cref="UserChosenSizes"/>, else none ("": no
    /// <c>data-text-size</c>, the browser's own size).
    /// </summary>
    /// <exception cref="ArgumentOutOfRangeException">The default is a user-chosen size.</exception>
    public static string InitialSize(IReadOnlyList<string> sizes, string? defaultValue = null)
    {
        if (!string.IsNullOrEmpty(defaultValue))
        {
            if (UserChosenSizes.Contains(defaultValue))
                throw new ArgumentOutOfRangeException(
                    nameof(DefaultValue),
                    defaultValue,
                    $"TextSizePicker: DefaultValue \"{defaultValue}\" is a user-chosen size; an author never sets text below 1rem");
            return defaultValue;
        }
        if (sizes.Contains("medium")) return "medium";
        if (sizes.Contains("normal")) return "normal";
        return sizes.FirstOrDefault(size => !UserChosenSizes.Contains(size)) ?? "";
    }

    /// <summary>Instance label resolution: consumer override first, then
    /// the shared <see cref="SizeName"/> rule.</summary>
    private string LabelFor(string slug)
    {
        if (SizeLabels.TryGetValue(slug, out var pretty)) return pretty;
        return SizeName(slug);
    }

    private TextSizePickerContext BuildContext() => new()
    {
        Value = Value ?? "",
        Open = _open,
        LabelFor = LabelFor,
    };

    // -------------------------------------------------------------------
    // Lifecycle.
    // -------------------------------------------------------------------

    protected override async Task OnAfterRenderAsync(bool firstRender)
    {
        if (firstRender && !_initialised)
        {
            _initialised = true;

            var initial = await ResolveInitialAsync();
            _keptValue = initial;
            if (!string.IsNullOrEmpty(initial))
            {
                if (initial != Value)
                {
                    Value = initial;
                    await ValueChanged.InvokeAsync(Value);
                    StateHasChanged();
                }
                await ApplySizeAsync(initial);
            }
        }

        // Focus moves are deferred to after render: the listbox cannot take
        // focus while it still carries `hidden`.
        if (_focusListPending)
        {
            _focusListPending = false;
            if (_listComponent is not null) await TryFocusAsync(_listComponent.Element);
        }
        if (_focusButtonPending)
        {
            _focusButtonPending = false;
            if (_buttonComponent is not null) await TryFocusAsync(_buttonComponent.Element);
        }
    }

    // preventScroll stops the browser's default scroll-into-view: the
    // listbox/list is positioned by CSS (see AGENTS/theme.md), and without
    // a consumer override for a right-edge header it can render partly
    // off-screen, and focusing it then auto-scrolled the whole page --
    // which reads as the page jumping sideways the instant the picker
    // opens.
    private static async Task TryFocusAsync(ElementReference element)
    {
        try
        {
            await element.FocusAsync(preventScroll: true);
        }
        catch
        {
            // ignore prerender / interop failure
        }
    }

    private async Task<string> ResolveInitialAsync()
    {
        if (!string.IsNullOrEmpty(Value)) return Value;

        if (!string.IsNullOrEmpty(StorageKey))
        {
            try
            {
                var stored = await JS.InvokeAsync<string?>(
                    "eval",
                    $"(function(){{try{{return localStorage.getItem({JsonString(StorageKey!)});}}catch(e){{return null;}}}})()");
                if (!string.IsNullOrEmpty(stored) && Sizes.Contains(stored)) return stored!;
            }
            catch { /* prerender / interop unavailable */ }
        }

        return InitialSize(Sizes, DefaultValue);
    }

    // -------------------------------------------------------------------
    // Open / close.
    // -------------------------------------------------------------------

    /// <summary>Open the listbox. The active option defaults to the selected
    /// one (or the first), unless <paramref name="startIndex"/> overrides it.</summary>
    private void OpenList(int? startIndex = null)
    {
        if (Disabled) return;
        var selected = IndexOfValue();
        // An empty list has no option to activate; -1 keeps
        // aria-activedescendant off rather than pointing at an id that
        // does not exist.
        _activeIndex = Sizes.Count == 0
            ? -1
            : startIndex ?? (selected >= 0 ? selected : 0);
        _open = true;
        ReportOpen(true);
        _focusListPending = true;
        _suppressFocusOut = true;
        StateHasChanged();
    }

    /// <summary>Close the listbox, optionally returning focus to the button.</summary>
    private void CloseList(bool refocus = true)
    {
        if (!_open) return;
        _open = false;
        ReportOpen(false);
        _activeIndex = -1;
        if (refocus)
        {
            _focusButtonPending = true;
            _suppressFocusOut = true;
        }
        StateHasChanged();
    }

    private int IndexOfValue()
    {
        for (var i = 0; i < Sizes.Count; i++)
        {
            if (Sizes[i] == Value) return i;
        }
        return -1;
    }

    private async Task ChooseAsync(int index)
    {
        if (index >= 0 && index < Sizes.Count)
        {
            var slug = Sizes[index];
            CloseList();
            if (!string.IsNullOrEmpty(slug)) await SetSizeAsync(slug);
            return;
        }
        CloseList();
    }

    // -------------------------------------------------------------------
    // Event handlers.
    //
    // Arrow/Home/End/PageUp/PageDown/typeahead/Escape/Tab keyboard
    // handling inside the open list is owned by the composed `Listbox`'s
    // `Navigation="active-descendant"` mode (see
    // LilyBlazorHeadless.Components); this component only decides what
    // open/close/choose mean.
    // -------------------------------------------------------------------

    private Task OnButtonClickAsync()
    {
        TipOnClick();
        if (_suppressNextClick)
        {
            _suppressNextClick = false;
            return Task.CompletedTask;
        }
        if (_open) CloseList();
        else OpenList();
        return Task.CompletedTask;
    }

    private Task OnButtonKeyDownAsync(KeyboardEventArgs args)
    {
        TipOnKeyDown(args);
        switch (args.Key)
        {
            case "ArrowDown":
            case "Enter":
            case " ":
                // Enter and Space also synthesise a click on a <button>;
                // swallow it so the listbox is not toggled twice.
                _suppressNextClick = true;
                OpenList();
                break;
            case "ArrowUp":
                _suppressNextClick = true;
                OpenList(Sizes.Count - 1);
                break;
        }
        return Task.CompletedTask;
    }

    /// <summary>
    /// Focus leaving the root closes the listbox. Blazor's
    /// <see cref="FocusEventArgs"/> does not expose <c>relatedTarget</c>, so
    /// focus moves the component made itself are flagged instead.
    /// </summary>
    private Task OnRootFocusOutAsync()
    {
        if (_suppressFocusOut)
        {
            _suppressFocusOut = false;
            return Task.CompletedTask;
        }
        CloseList(false);
        return Task.CompletedTask;
    }

    // -------------------------------------------------------------------
    // Test seams (InternalsVisibleTo). bUnit has no live focus model, so
    // the suite asserts which element a FocusAsync interop call targeted
    // by comparing ElementReference ids — the same technique the
    // DateTimePicker suite uses.
    // -------------------------------------------------------------------

    /// <summary>The trigger button's ElementReference id, once rendered.</summary>
    internal string? ButtonReferenceId => _buttonComponent?.Element.Id;

    /// <summary>The listbox's ElementReference id, once rendered.</summary>
    internal string? ListReferenceId => _listComponent?.Element.Id;

    // -------------------------------------------------------------------
    // Apply / set.
    // -------------------------------------------------------------------

    /// <summary>Apply a size imperatively. Public so consumers can drive the
    /// control from their own UI.</summary>
    public async Task SetSizeAsync(string slug)
    {
        if (string.IsNullOrEmpty(slug)) return;
        if (slug == Value)
        {
            await ApplySizeAsync(slug);
            return;
        }
        Value = slug;
        await ValueChanged.InvokeAsync(Value);
        await ApplySizeAsync(slug);
        StateHasChanged();
    }

    private async Task ApplySizeAsync(string slug)
    {
        // Stored only when the choice changes (tasks.md P48-T14b), as the theme picker: the starting value is not written,
        // so a first visit stores nothing until the person chooses.
        var keep = slug != _keptValue;
        if (keep) _keptValue = slug;
        var script = BuildApplyScript(slug, keep ? StorageKey : null);
        try
        {
            await JS.InvokeVoidAsync("eval", script);
        }
        catch
        {
            // ignore prerender / interop failure
        }
        await OnChange.InvokeAsync(slug);
    }

    /// <summary>Build the JS snippet that mutates the DOM. Exposed for tests.</summary>
    internal static string BuildApplyScript(string slug, string? storageKey)
    {
        var slugLit = JsonString(slug);
        var storageLine = string.IsNullOrEmpty(storageKey)
            ? ""
            : $"try{{localStorage.setItem({JsonString(storageKey!)},{slugLit});}}catch(e){{}}";

        return "(function(){"
            + $"document.documentElement.setAttribute('data-text-size',{slugLit});"
            + storageLine
            + "})();";
    }

    private static string JsonString(string s)
    {
        var sb = new System.Text.StringBuilder(s.Length + 2);
        sb.Append('"');
        foreach (var c in s)
        {
            switch (c)
            {
                case '"': sb.Append("\\\""); break;
                case '\\': sb.Append("\\\\"); break;
                case '\n': sb.Append("\\n"); break;
                case '\r': sb.Append("\\r"); break;
                case '\t': sb.Append("\\t"); break;
                default:
                    if (c < 0x20) sb.Append($"\\u{(int)c:X4}");
                    else sb.Append(c);
                    break;
            }
        }
        sb.Append('"');
        return sb.ToString();
    }

    // -------------------------------------------------------------------
    // Tooltip — spec/index.md §4.2 "Tooltip". Purely visual; the text is
    // the button's Label, so it is NOT linked with aria-describedby.
    // Blazor deviation (spec §9): no JS interop, so keyboard focus cannot
    // be told apart with matches(':focus-visible'). A mousedown on the
    // button immediately before its focus event marks the focus as
    // pointer-induced (no tooltip); any other focus counts as keyboard.
    // -------------------------------------------------------------------

    private bool _tipHoverButton;
    private bool _tipHoverTooltip;
    private bool _tipFocusButton;
    private bool _tipDismissed;
    private bool _tipPointerDown;

    private string TooltipId => $"{_baseId}-tooltip";

    private bool TooltipVisible
        => !_open && !_tipDismissed && (_tipHoverButton || _tipHoverTooltip || _tipFocusButton);

    private void OnTipButtonEnter() { _tipHoverButton = true; _tipDismissed = false; }

    private void OnTipButtonLeave() => _tipHoverButton = false;

    private void OnTipButtonMouseDown() => _tipPointerDown = true;

    private void OnTipButtonFocus()
    {
        _tipFocusButton = !_tipPointerDown;
        _tipPointerDown = false;
    }

    private void OnTipButtonBlur()
    {
        _tipFocusButton = false;
        _tipDismissed = false;
        _tipPointerDown = false;
    }

    private void OnTipTooltipEnter() => _tipHoverTooltip = true;

    private void OnTipTooltipLeave() => _tipHoverTooltip = false;

    /// <summary>Clicking the button clears hover (the popup toggle follows).</summary>
    private void TipOnClick() => _tipHoverButton = false;

    /// <summary>Escape pressed anywhere inside the root (focus on any child while the
    /// tooltip is visible by hover) dismisses it. Blazor deviation: no document-level
    /// listener without JS interop, so Escape with focus outside the root is not
    /// handled. Never moves focus, never prevents default.</summary>
    private void OnTipRootKeyDown(KeyboardEventArgs args)
    {
        if (args.Key == "Escape" && TooltipVisible) _tipDismissed = true;
    }

    /// <summary>Escape dismisses a visible tooltip without moving focus.</summary>
    private void TipOnKeyDown(KeyboardEventArgs args)
    {
        _tipPointerDown = false;
        if (args.Key == "Escape" && TooltipVisible) _tipDismissed = true;
    }
}
