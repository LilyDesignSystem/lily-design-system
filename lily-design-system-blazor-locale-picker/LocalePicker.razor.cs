// LocalePicker — code-behind. See spec/index.md for the contract.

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
public sealed class LocalePickerContext
{
    /// <summary>Currently selected locale code (consumer form, not BCP 47).</summary>
    public required string Value { get; init; }

    /// <summary>Is the listbox open?</summary>
    public required bool Open { get; init; }

    /// <summary>Resolve a locale code to its display label.</summary>
    public required Func<string, string> LabelFor { get; init; }
}

public partial class LocalePicker : ComponentBase
{
    // Default button icon: a bundled SVG (globe outline), not a Unicode
    // character. Reversed 2026-09-16 from the font-dependent-glyph
    // convention (was U+1F310 GLOBE WITH MERIDIANS + U+FE0E, exposed as
    // the constant GlobeWithMeridians -- removed, not renamed). See
    // LocalePicker.razor.

    /// <summary>Monotonic instance counter; SSR-safe (no randomness, no clock).</summary>
    private static int _uid;

    // -------------------------------------------------------------------
    // Parameters — see spec/index.md §4.1.
    // -------------------------------------------------------------------

    /// <summary>Accessible name for the button and the listbox. Required.</summary>
    [Parameter, EditorRequired] public string Label { get; set; } = "";

    /// <summary>Available locale codes.</summary>
    [Parameter, EditorRequired] public IReadOnlyList<string> Locales { get; set; } = Array.Empty<string>();

    /// <summary>Currently selected locale code. Bindable via <c>@bind-Value</c>.</summary>
    [Parameter] public string Value { get; set; } = "";

    /// <summary>Two-way binding callback for <see cref="Value"/>.</summary>
    [Parameter] public EventCallback<string> ValueChanged { get; set; }

    /// <summary>Initial locale when nothing else is supplied.</summary>
    [Parameter] public string? DefaultValue { get; set; }

    /// <summary>If set, persist the selection to <c>localStorage</c>.</summary>
    [Parameter] public string? StorageKey { get; set; }

    /// <summary>Resolve <c>navigator.languages</c> on first visit.</summary>
    [Parameter] public bool DetectFromNavigator { get; set; }

    /// <summary><c>name</c> attribute of the hidden input that carries the value.</summary>
    [Parameter] public string Name { get; set; } = "locale";

    /// <summary>If false, the control only writes <c>lang</c> and never touches <c>dir</c>.</summary>
    [Parameter] public bool ApplyDir { get; set; } = true;

    /// <summary>Optional pretty labels per locale code.</summary>
    [Parameter]
    public IReadOnlyDictionary<string, string> LocaleLabels { get; set; }
        = new Dictionary<string, string>();

    /// <summary>Replaces the default globe icon inside the button.</summary>
    [Parameter] public RenderFragment<LocalePickerContext>? ChildContent { get; set; }

    /// <summary>Called after the control applies a new locale (consumer-form code, not BCP 47).</summary>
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

    private readonly string _baseId = $"locale-picker-{Interlocked.Increment(ref _uid)}";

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

    private string RootClass => $"locale-picker {CssClass}".Trim();

    internal string LabelFor(string locale)
    {
        if (LocaleLabels.TryGetValue(locale, out var pretty)) return pretty;
        // Endonym first: a language menu names each language in itself,
        // because the user who needs the menu is the one who cannot read
        // the page's language. The English table is the fallback for
        // cultures the runtime has no data for.
        var endonym = Helpers.Locales.LocaleEndonym(locale);
        if (endonym.Length > 0) return endonym;
        if (Helpers.Locales.DefaultLocaleLabels.TryGetValue(locale, out var built)) return built;
        return locale;
    }

    /// <summary>
    /// The <c>lang</c> attribute for one option — a claim about the language
    /// of the option's TEXT, made only when the text is the endonym we
    /// derived ourselves. A consumer label or the English fallback is in
    /// whatever language the consumer's UI speaks, and claiming otherwise
    /// sends a screen reader's speech engine to the wrong voice: the
    /// English word "Arabic" read out by an Arabic synthesizer.
    /// </summary>
    internal string? OptionLang(string locale)
    {
        if (LocaleLabels.ContainsKey(locale)) return null;
        return Helpers.Locales.LocaleEndonym(locale).Length > 0 ? TagFor(locale) : null;
    }

    internal string TagFor(string locale) => Helpers.Locales.Bcp47LocaleTag(locale);

    private LocalePickerContext BuildContext() => new()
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
                await ApplyLocaleAsync(initial);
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
                if (!string.IsNullOrEmpty(stored) && Locales.Contains(stored)) return stored!;
            }
            catch { /* prerender / interop unavailable */ }
        }

        if (DetectFromNavigator)
        {
            try
            {
                var langs = await JS.InvokeAsync<string[]?>(
                    "eval",
                    "(function(){try{if(navigator.languages&&navigator.languages.length>0)return Array.from(navigator.languages);if(navigator.language)return [navigator.language];return [];}catch(e){return [];}})()");
                if (langs is not null)
                {
                    var match = Helpers.Locales.MatchNavigatorLanguage(langs, Locales);
                    if (!string.IsNullOrEmpty(match)) return match;
                }
            }
            catch { /* prerender / interop unavailable */ }
        }

        if (!string.IsNullOrEmpty(DefaultValue)) return DefaultValue!;
        if (Locales.Count == 0) return "";

        foreach (var l in Locales)
        {
            if (l == "en") return "en";
        }
        return Locales[0];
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
        _activeIndex = Locales.Count == 0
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
        for (var i = 0; i < Locales.Count; i++)
        {
            if (Locales[i] == Value) return i;
        }
        return -1;
    }

    private async Task ChooseAsync(int index)
    {
        if (index >= 0 && index < Locales.Count)
        {
            var code = Locales[index];
            CloseList();
            if (!string.IsNullOrEmpty(code)) await SetLocaleAsync(code);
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
                OpenList(Locales.Count - 1);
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

    /// <summary>Apply a locale imperatively. Public so consumers can drive the
    /// control from their own UI.</summary>
    public async Task SetLocaleAsync(string code)
    {
        if (string.IsNullOrEmpty(code)) return;
        if (code == Value)
        {
            await ApplyLocaleAsync(code);
            return;
        }
        Value = code;
        await ValueChanged.InvokeAsync(Value);
        await ApplyLocaleAsync(code);
        StateHasChanged();
    }

    private async Task ApplyLocaleAsync(string code)
    {
        // Stored only when the choice changes (tasks.md P48-T14b), as the theme picker: the starting value is not written,
        // so a first visit stores nothing until the person chooses.
        var keep = code != _keptValue;
        if (keep) _keptValue = code;
        var script = BuildApplyScript(code, ApplyDir, keep ? StorageKey : null);
        try
        {
            await JS.InvokeVoidAsync("eval", script);
        }
        catch
        {
            // ignore prerender / interop failure
        }
        await OnChange.InvokeAsync(code);
    }

    /// <summary>Build the JS snippet that mutates the DOM. Exposed for tests.</summary>
    internal static string BuildApplyScript(string code, bool applyDir, string? storageKey)
    {
        var tag = Helpers.Locales.Bcp47LocaleTag(code);
        var dir = Helpers.Locales.IsRtlLocale(code) ? "rtl" : "ltr";

        var tagLit = JsonString(tag);
        var codeLit = JsonString(code);
        var dirLine = applyDir
            ? $"document.documentElement.setAttribute('dir',{JsonString(dir)});"
            : "";
        var storageLine = string.IsNullOrEmpty(storageKey)
            ? ""
            : $"try{{localStorage.setItem({JsonString(storageKey!)},{codeLit});}}catch(e){{}}";

        return "(function(){"
            + $"document.documentElement.setAttribute('lang',{tagLit});"
            + dirLine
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
