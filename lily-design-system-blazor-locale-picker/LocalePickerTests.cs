// LocalePicker tests — one [Fact] per spec/index.md §7 acceptance criterion.

using System;
using System.Collections.Generic;
using System.Threading.Tasks;
using Bunit;
using Bunit.JSInterop;
using LilyDesignSystem.Blazor.Helpers;
using Microsoft.AspNetCore.Components;
using Microsoft.AspNetCore.Components.Web;
using Xunit;

namespace LilyDesignSystem.Blazor.Helpers.Tests;

public class LocalePickerTests : BunitContext
{
    private static readonly string[] LocalesList = { "en", "en_US", "fr", "fr_CA", "ar" };

    private readonly BunitJSModuleInterop Module;

    public LocalePickerTests()
    {
        // Loose JSInterop: the applyLocale call, the localStorage /
        // navigator probes, and the FocusAsync interop should not block
        // render.
        JSInterop.Mode = JSRuntimeMode.Loose;
        Module = JSInterop.SetupModule(LocalePicker.ModulePath);
        Module.Mode = JSRuntimeMode.Loose;
    }

    // The stored choice is read after the first render. A choice made while that read is under way stands: the starting
    // value must not be applied, or kept, over it (tasks.md P108-T1).
    [Fact]
    public async Task A_Choice_Made_While_The_Stored_One_Is_Read_Stands()
    {
        DefaultWaitTimeout = System.TimeSpan.FromSeconds(60); // bUnit fails a pending read after 1s, under a cold first test
        var read = Module.Setup<string?>("readStorage", _ => true);
        var cut = Render<LocalePicker>(p => p
            .Add(x => x.Label, "Language")
            .Add(x => x.Locales, LocalesList)
            .Add(x => x.StorageKey, "kept"));

        cut.Find(".locale-picker-button").Click();
        cut.FindAll(".locale-picker-option")[1].Click();
        var chosen = Assert.Single(Module.Invocations["applyLocale"]);
        var value = cut.Instance.Value;

        await cut.InvokeAsync(() => read.SetResult(null));
        // Start-up resumes on the renderer's queue; nothing it does next is observable when it rightly does nothing.
        await Task.Delay(250);
        await cut.InvokeAsync(() => { });

        Assert.Same(chosen.Arguments, Assert.Single(Module.Invocations["applyLocale"]).Arguments);
        Assert.Equal(value, chosen.Arguments[2]?.ToString());
        Assert.NotNull(chosen.Arguments[3]);
        Assert.Equal(value, cut.Instance.Value);
    }

    private IRenderedComponent<LocalePicker> RenderDefault()
        => Render<LocalePicker>(p => p
            .Add(x => x.Label, "Language")
            .Add(x => x.Locales, LocalesList));

    private static void Key(IRenderedComponent<LocalePicker> cut, string selector, string key)
        => cut.Find(selector).KeyDown(new KeyboardEventArgs { Key = key });

    // =================================================================
    // Markup contract — §7.1–§7.9
    // =================================================================

    // -----------------------------------------------------------------
    // §7.1 — The root is a <div> carrying the class hook; inside it a
    //        <button> controls a <ul role="listbox">.
    // -----------------------------------------------------------------
    [Fact]
    public void Section_7_1_Renders_Button_Controlling_A_Listbox()
    {
        var cut = RenderDefault();

        Assert.NotNull(cut.Find("div.locale-picker"));
        Assert.Empty(cut.FindAll("select"));

        var button = cut.Find("button.locale-picker-button");
        Assert.Equal("button", button.GetAttribute("type"));
        Assert.Equal("listbox", button.GetAttribute("aria-haspopup"));
        Assert.Equal("false", button.GetAttribute("aria-expanded"));

        var listId = button.GetAttribute("aria-controls");
        Assert.False(string.IsNullOrEmpty(listId));

        var list = cut.Find("ul.locale-picker-list");
        Assert.Equal(listId, list.GetAttribute("id"));
        Assert.Equal("listbox", list.GetAttribute("role"));
        Assert.Equal("-1", list.GetAttribute("tabindex"));
    }

    // -----------------------------------------------------------------
    // §7.2 — The button renders the default SVG icon, hidden from
    //        assistive technology.
    // -----------------------------------------------------------------
    [Fact]
    public void Section_7_2_Button_Renders_Icon_Hidden_From_Assistive_Tech()
    {
        var cut = RenderDefault();

        var icon = cut.Find("svg.locale-picker-icon");
        Assert.Equal("true", icon.GetAttribute("aria-hidden"));
        Assert.NotNull(icon.QuerySelector("circle"));
    }

    // -----------------------------------------------------------------
    // §7.3 — aria-label names both the button and the listbox.
    // -----------------------------------------------------------------
    [Fact]
    public void Section_7_3_AriaLabel_Names_Button_And_Listbox()
    {
        var cut = Render<LocalePicker>(p => p
            .Add(x => x.Label, "Choose language")
            .Add(x => x.Locales, LocalesList));

        Assert.Equal("Choose language", cut.Find("button").GetAttribute("aria-label"));
        Assert.Equal("Choose language", cut.Find("ul").GetAttribute("aria-label"));
    }

    // -----------------------------------------------------------------
    // §7.4 — One option per locale; the hidden input carries the supplied
    //        Name and the resolved Value.
    // -----------------------------------------------------------------
    [Fact]
    public async Task Section_7_4_One_Option_Per_Locale_Hidden_Input_Carries_Name_And_Value()
    {
        var cut = Render<LocalePicker>(p => p
            .Add(x => x.Label, "Language")
            .Add(x => x.Locales, LocalesList)
            .Add(x => x.Name, "lang"));
        await Task.Yield();

        var options = cut.FindAll("li.locale-picker-option");
        Assert.Equal(LocalesList.Length, options.Count);
        foreach (var option in options)
        {
            Assert.Equal("option", option.GetAttribute("role"));
        }

        var hidden = cut.Find("input[type='hidden']");
        Assert.Equal("lang", hidden.GetAttribute("name"));
        Assert.Equal("en", hidden.GetAttribute("value"));
    }

    // -----------------------------------------------------------------
    // §7.5 — When an option's label is the derived endonym, its lang is
    //        the BCP 47 hyphen form; the button and the listbox never
    //        carry lang. (Options whose label is NOT the endonym make no
    //        lang claim at all — §7.31.)
    // -----------------------------------------------------------------
    [Fact]
    public void Section_7_5_Option_Lang_Is_Bcp47_Hyphen()
    {
        var cut = Render<LocalePicker>(p => p
            .Add(x => x.Label, "Language")
            .Add(x => x.Locales, new[] { "en", "en_US", "zh_Hant_TW" }));

        // All three cultures have runtime data, so all three labels are
        // endonyms and all three options claim their language.
        var options = cut.FindAll(".locale-picker-option");
        Assert.Equal("en", options[0].GetAttribute("lang"));
        Assert.Equal("en-US", options[1].GetAttribute("lang"));
        Assert.Equal("zh-Hant-TW", options[2].GetAttribute("lang"));

        Assert.Null(cut.Find("button").GetAttribute("lang"));
        Assert.Null(cut.Find("ul").GetAttribute("lang"));
    }

    // -----------------------------------------------------------------
    // §7.6 — The listbox is hidden until the button is activated;
    //        aria-expanded tracks the open state.
    // -----------------------------------------------------------------
    [Fact]
    public void Section_7_6_Listbox_Hidden_Until_Activated()
    {
        var cut = RenderDefault();

        Assert.True(cut.Find("ul").HasAttribute("hidden"));

        cut.Find("button").Click();
        Assert.False(cut.Find("ul").HasAttribute("hidden"));
        Assert.Equal("true", cut.Find("button").GetAttribute("aria-expanded"));

        cut.Find("button").Click();
        Assert.True(cut.Find("ul").HasAttribute("hidden"));
        Assert.Equal("false", cut.Find("button").GetAttribute("aria-expanded"));
    }

    // -----------------------------------------------------------------
    // §7.7 — The active locale is the single aria-selected option, and
    //        the open listbox points aria-activedescendant at it.
    // -----------------------------------------------------------------
    [Fact]
    public async Task Section_7_7_Active_Locale_Is_The_AriaSelected_Option()
    {
        var cut = RenderDefault();
        await Task.Yield();

        Assert.Null(cut.Find("ul").GetAttribute("aria-activedescendant"));

        cut.Find("button").Click();

        var selected = cut.FindAll("li[aria-selected='true']");
        Assert.Single(selected);
        Assert.Equal("en", selected[0].GetAttribute("lang"));

        Assert.Equal(cut.FindAll("li")[0].GetAttribute("id"),
            cut.Find("ul").GetAttribute("aria-activedescendant"));
        Assert.True(cut.FindAll("li")[0].HasAttribute("data-active"));
    }

    // -----------------------------------------------------------------
    // §7.8 — Visible option text resolves LocaleLabels override, then
    //        the derived endonym, then DefaultLocaleLabels, then the
    //        raw code. Endonym assertions go through the helper —
    //        CultureInfo.NativeName may format slightly differently
    //        from ICU's Intl.DisplayNames — except for stable
    //        well-known spellings.
    // -----------------------------------------------------------------
    [Fact]
    public void Section_7_8_Default_Labels_With_Fallback()
    {
        // Consumer labels win over everything.
        var cut = Render<LocalePicker>(p => p
            .Add(x => x.Label, "Language")
            .Add(x => x.Locales, new[] { "en", "fr" })
            .Add(x => x.LocaleLabels,
                (IReadOnlyDictionary<string, string>)new Dictionary<string, string>
                {
                    ["en"] = "English",
                    ["fr"] = "Français",
                }));
        Assert.Contains("English", cut.Markup);
        Assert.Contains("Français", cut.Markup);

        // Unlabelled: the endonym. For en_US it coincides with the old
        // English-table entry.
        var cut2 = Render<LocalePicker>(p => p
            .Add(x => x.Label, "Language")
            .Add(x => x.Locales, new[] { "en_US" }));
        Assert.Equal(Locales.LocaleEndonym("en_US"),
            cut2.Find(".locale-picker-option").TextContent.Trim());
        Assert.Contains("English (United States)", cut2.Markup);

        // The endonym BEATS the English table: "de" renders "Deutsch",
        // not the table's "German" — the user who needs a language menu
        // is the one who cannot read the page's language.
        var cut3 = Render<LocalePicker>(p => p
            .Add(x => x.Label, "Language")
            .Add(x => x.Locales, new[] { "de" }));
        var label = cut3.Find(".locale-picker-option").TextContent.Trim();
        Assert.Equal(Locales.LocaleEndonym("de"), label);
        Assert.Equal("Deutsch", label);
        Assert.NotEqual(Locales.LocaleName("de"), label);
    }

    // -----------------------------------------------------------------
    // §7.9 — Option and list ids are stable within an instance and
    //        unique across instances (monotonic counter, not randomness).
    // -----------------------------------------------------------------
    [Fact]
    public void Section_7_9_Option_Ids_Are_Stable_And_Unique_Per_Instance()
    {
        var a = RenderDefault();
        var b = RenderDefault();

        var aList = a.Find("ul").GetAttribute("id")!;
        var bList = b.Find("ul").GetAttribute("id")!;
        Assert.NotEqual(aList, bList);
        Assert.StartsWith("locale-picker-", aList);

        a.Find("button").Click();
        Assert.Equal(aList, a.Find("ul").GetAttribute("id"));

        var ids = new HashSet<string>();
        foreach (var option in a.FindAll("li"))
        {
            Assert.True(ids.Add(option.GetAttribute("id")!));
        }
    }

    // =================================================================
    // Keyboard contract (WAI-ARIA APG listbox) — §7.10–§7.18
    // =================================================================

    // -----------------------------------------------------------------
    // §7.10 — ArrowDown, Enter and Space on the button all open the
    //         listbox with the selected option active.
    // -----------------------------------------------------------------
    [Fact]
    public async Task Section_7_10_ArrowDown_Enter_And_Space_Open_The_Listbox()
    {
        foreach (var key in new[] { "ArrowDown", "Enter", " " })
        {
            var cut = RenderDefault();
            await Task.Yield();

            Key(cut, "button", key);

            Assert.False(cut.Find("ul").HasAttribute("hidden"));
            Assert.Equal("true", cut.Find("button").GetAttribute("aria-expanded"));
            // Opens on the currently-selected option ("en", index 0).
            Assert.Equal(cut.FindAll("li")[0].GetAttribute("id"),
                cut.Find("ul").GetAttribute("aria-activedescendant"));
        }
    }

    // -----------------------------------------------------------------
    // §7.11 — ArrowUp on the button opens with the LAST option active.
    // -----------------------------------------------------------------
    [Fact]
    public async Task Section_7_11_ArrowUp_Opens_With_Last_Option_Active()
    {
        var cut = RenderDefault();
        await Task.Yield();

        Key(cut, "button", "ArrowUp");

        Assert.False(cut.Find("ul").HasAttribute("hidden"));
        Assert.Equal(cut.FindAll("li")[LocalesList.Length - 1].GetAttribute("id"),
            cut.Find("ul").GetAttribute("aria-activedescendant"));
    }

    // -----------------------------------------------------------------
    // §7.12 — ArrowDown / ArrowUp move the active option and clamp at
    //         both ends (the APG listbox pattern does not wrap).
    // -----------------------------------------------------------------
    [Fact]
    public async Task Section_7_12_Arrows_Move_The_Active_Option_And_Clamp()
    {
        var cut = RenderDefault();
        await Task.Yield();
        Key(cut, "button", "ArrowDown");

        string Active() => cut.Find("ul").GetAttribute("aria-activedescendant")!;
        string OptionId(int i) => cut.FindAll("li")[i].GetAttribute("id")!;

        Assert.Equal(OptionId(0), Active());

        Key(cut, "ul", "ArrowDown");
        Assert.Equal(OptionId(1), Active());

        Key(cut, "ul", "ArrowUp");
        Key(cut, "ul", "ArrowUp");
        Key(cut, "ul", "ArrowUp");
        Assert.Equal(OptionId(0), Active());

        for (var i = 0; i < LocalesList.Length + 2; i++) Key(cut, "ul", "ArrowDown");
        Assert.Equal(OptionId(LocalesList.Length - 1), Active());
    }

    // -----------------------------------------------------------------
    // §7.13 — Home and End jump to the first and last option.
    // -----------------------------------------------------------------
    [Fact]
    public async Task Section_7_13_Home_And_End_Jump_To_First_And_Last()
    {
        var cut = RenderDefault();
        await Task.Yield();
        Key(cut, "button", "ArrowDown");

        Key(cut, "ul", "End");
        Assert.Equal(cut.FindAll("li")[LocalesList.Length - 1].GetAttribute("id"),
            cut.Find("ul").GetAttribute("aria-activedescendant"));

        Key(cut, "ul", "Home");
        Assert.Equal(cut.FindAll("li")[0].GetAttribute("id"),
            cut.Find("ul").GetAttribute("aria-activedescendant"));
    }

    // -----------------------------------------------------------------
    // §7.14 — Enter selects the active option, applies it, closes, and
    //         reports the CONSUMER-form code (not the BCP 47 tag).
    // -----------------------------------------------------------------
    [Fact]
    public async Task Section_7_14_Enter_Selects_The_Active_Option_Applies_And_Closes()
    {
        var changed = "";
        var valueChanged = "";
        var cut = Render<LocalePicker>(p => p
            .Add(x => x.Label, "Language")
            .Add(x => x.Locales, LocalesList)
            .Add(x => x.OnChange, EventCallback.Factory.Create<string>(this, v => changed = v))
            .Add(x => x.ValueChanged,
                EventCallback.Factory.Create<string>(this, v => valueChanged = v)));
        await Task.Yield();

        // Move to index 1 == "en_US".
        Key(cut, "button", "ArrowDown");
        Key(cut, "ul", "ArrowDown");
        Key(cut, "ul", "Enter");

        Assert.True(cut.Find("ul").HasAttribute("hidden"));
        Assert.Equal("false", cut.Find("button").GetAttribute("aria-expanded"));
        Assert.Equal("en_US", changed);
        Assert.Equal("en_US", valueChanged);
        Assert.True(Applied().Any(a => a.Lang == "en-US"),
            "Expected a module call setting lang=en-US");
        Assert.Equal("en_US", cut.Find("input[type='hidden']").GetAttribute("value"));
    }

    // -----------------------------------------------------------------
    // §7.14 — Space behaves the same as Enter inside the listbox.
    // -----------------------------------------------------------------
    [Fact]
    public async Task Section_7_14_Space_Selects_The_Active_Option()
    {
        var cut = RenderDefault();
        await Task.Yield();

        Key(cut, "button", "ArrowDown");
        Key(cut, "ul", "End");
        Key(cut, "ul", " ");

        Assert.True(cut.Find("ul").HasAttribute("hidden"));
        Assert.Equal("ar", cut.Find("input[type='hidden']").GetAttribute("value"));
        Assert.True(Applied().Any(a => a.Dir == "rtl"),
            "Expected the RTL locale to set dir=rtl");
    }

    // -----------------------------------------------------------------
    // §7.15 — Escape closes the listbox WITHOUT changing the value.
    // -----------------------------------------------------------------
    [Fact]
    public async Task Section_7_15_Escape_Closes_Without_Changing_The_Value()
    {
        var changed = "";
        var cut = Render<LocalePicker>(p => p
            .Add(x => x.Label, "Language")
            .Add(x => x.Locales, LocalesList)
            .Add(x => x.OnChange, EventCallback.Factory.Create<string>(this, v => changed = v)));
        await Task.Yield();
        changed = "";

        Key(cut, "button", "ArrowDown");
        Key(cut, "ul", "ArrowDown");
        Key(cut, "ul", "Escape");

        Assert.True(cut.Find("ul").HasAttribute("hidden"));
        Assert.Equal("", changed);
        Assert.Equal("en", cut.Find("input[type='hidden']").GetAttribute("value"));
        Assert.False(Applied().Any(a => a.Lang == "en-US"),
            "Escape must not apply the active option");
    }

    // -----------------------------------------------------------------
    // §7.16 — Printable characters run a typeahead over the labels.
    // -----------------------------------------------------------------
    [Fact]
    public async Task Section_7_16_Typeahead_Moves_The_Active_Option_By_Label_Prefix()
    {
        var cut = Render<LocalePicker>(p => p
            .Add(x => x.Label, "Language")
            .Add(x => x.Locales, LocalesList)
            .Add(x => x.LocaleLabels,
                (IReadOnlyDictionary<string, string>)new Dictionary<string, string>
                {
                    ["en"] = "English",
                    ["en_US"] = "English (United States)",
                    ["fr"] = "French",
                    ["fr_CA"] = "French (Canada)",
                    ["ar"] = "Arabic",
                }));
        await Task.Yield();
        Key(cut, "button", "ArrowDown");

        // "Arabic" is index 4.
        Key(cut, "ul", "a");
        Assert.Equal(cut.FindAll("li")[4].GetAttribute("id"),
            cut.Find("ul").GetAttribute("aria-activedescendant"));

        // "z" within the same buffer window makes "az", which matches
        // nothing, so the active option stays put.
        Key(cut, "ul", "z");
        Assert.Equal(cut.FindAll("li")[4].GetAttribute("id"),
            cut.Find("ul").GetAttribute("aria-activedescendant"));
    }

    // -----------------------------------------------------------------
    // §7.17 — Clicking an option selects it, applies it, and closes.
    // -----------------------------------------------------------------
    [Fact]
    public async Task Section_7_17_Clicking_An_Option_Selects_And_Closes()
    {
        var valueChanged = "";
        var cut = Render<LocalePicker>(p => p
            .Add(x => x.Label, "Language")
            .Add(x => x.Locales, LocalesList)
            .Add(x => x.ValueChanged,
                EventCallback.Factory.Create<string>(this, v => valueChanged = v)));
        await Task.Yield();

        cut.Find("button").Click();
        cut.FindAll("li")[3].Click();

        Assert.True(cut.Find("ul").HasAttribute("hidden"));
        // A pointer selection closes, exactly as Enter does. The
        // asymmetry would be invisible to a consumer reading the DOM: a
        // stale aria-expanded over a hidden list makes every later click
        // miss the options.
        Assert.Equal("false", cut.Find("button").GetAttribute("aria-expanded"));
        Assert.Equal("fr_CA", valueChanged);
        Assert.True(Applied().Any(a => a.Lang == "fr-CA"),
            "Expected the clicked locale to be applied");
        Assert.Equal("fr-CA", cut.Find("li[aria-selected='true']").GetAttribute("lang"));
    }

    // -----------------------------------------------------------------
    // §7.18 — Focus leaving the root closes the listbox without changing
    //         the value and without pulling focus back.
    // -----------------------------------------------------------------
    [Fact]
    public async Task Section_7_18_Focus_Leaving_The_Root_Closes_The_Listbox()
    {
        var cut = RenderDefault();
        await Task.Yield();

        cut.Find("button").Click();
        Assert.False(cut.Find("ul").HasAttribute("hidden"));

        // A browser emits one focusout for the component's own button →
        // listbox move; that one is swallowed. The next one is a real
        // departure and closes the control.
        cut.Find("div.locale-picker").FocusOut();
        cut.Find("div.locale-picker").FocusOut();

        Assert.True(cut.Find("ul").HasAttribute("hidden"));
        Assert.Equal("en", cut.Find("input[type='hidden']").GetAttribute("value"));
    }

    // =================================================================
    // Pure helpers — §7.19–§7.26 (unchanged by the icon-button rewrite)
    // =================================================================

    // §7.19 — Bcp47LocaleTag("en_US") == "en-US".
    [Fact]
    public void Section_7_19_Bcp47_EnUs()
        => Assert.Equal("en-US", Locales.Bcp47LocaleTag("en_US"));

    // §7.20 — Bcp47LocaleTag("zh_Hant_TW") == "zh-Hant-TW"; "en" unchanged.
    [Fact]
    public void Section_7_20_Bcp47_ZhHantTw_And_En()
    {
        Assert.Equal("zh-Hant-TW", Locales.Bcp47LocaleTag("zh_Hant_TW"));
        Assert.Equal("en", Locales.Bcp47LocaleTag("en"));
    }

    // §7.21 — RTL detection for ar, he_IL, uz_Arab_AF; LTR for en, fr_CA.
    [Fact]
    public void Section_7_21_Rtl_Detection()
    {
        Assert.True(Locales.IsRtlLocale("ar"));
        Assert.True(Locales.IsRtlLocale("he_IL"));
        Assert.True(Locales.IsRtlLocale("uz_Arab_AF"));
        Assert.True(Locales.IsRtlLocale("uz_arab_af"));
        Assert.True(Locales.IsRtlLocale("UZ_ARAB_AF"));

        Assert.False(Locales.IsRtlLocale("en"));
        Assert.False(Locales.IsRtlLocale("fr_CA"));
        Assert.False(Locales.IsRtlLocale(""));
    }

    // §7.22 — LocaleName resolves en_US via the built-in table.
    [Fact]
    public void Section_7_22_LocaleName_From_Builtin_Table()
        => Assert.Equal("English (United States)", Locales.LocaleName("en_US"));

    private IRenderedComponent<LocalePicker> RenderFor(string code, bool applyDir = true, string? storageKey = null)
        => Render<LocalePicker>(p => p
            .Add(x => x.Label, "Language")
            .Add(x => x.Locales, new[] { "en", code })
            .Add(x => x.Value, code)
            .Add(x => x.ApplyDir, applyDir)
            .Add(x => x.StorageKey, storageKey));

    // §7.23 — lang is the BCP 47 form.
    [Theory]
    [InlineData("en_US", "en-US")]
    [InlineData("zh_Hant_TW", "zh-Hant-TW")]
    public void Section_7_23_Sets_Lang_To_Bcp47_Tag(string code, string lang)
    {
        RenderFor(code);
        Assert.Equal(lang, Applied().Last().Lang);
    }

    // §7.24 — dir comes from RTL detection, and is left alone when ApplyDir is false.
    [Theory]
    [InlineData("ar", true, "rtl")]
    [InlineData("fr", true, "ltr")]
    [InlineData("ar", false, null)]
    public void Section_7_24_Dir_Handling(string code, bool applyDir, string? dir)
    {
        RenderFor(code, applyDir);
        Assert.Equal((code, dir), (Applied().Last().Lang, Applied().Last().Dir));
    }

    // §7.25 — When StorageKey is set, a choice is stored under it, as the locale code and not the language tag.
    [Fact]
    public async Task Section_7_25_StorageKey_Reaches_The_Script_When_A_Choice_Is_Made()
    {
        var cut = RenderFor("fr_CA", storageKey: "lily-locale");
        await cut.InvokeAsync(() => cut.Instance.SetLocaleAsync("en"));
        await cut.InvokeAsync(() => cut.Instance.SetLocaleAsync("fr_CA"));
        Assert.Equal(("fr_CA", "lily-locale"), (Applied().Last().Code, Applied().Last().StorageKey));
    }

    // §7.26 — Navigator detection: exact match, then language-only fallback.
    [Fact]
    public void Section_7_26_Navigator_Matching()
    {
        Assert.Equal("fr_CA",
            Locales.MatchNavigatorLanguage(new[] { "fr-CA" }, new[] { "en", "fr_CA" }));
        Assert.Equal("fr",
            Locales.MatchNavigatorLanguage(new[] { "fr-CA" }, new[] { "en", "fr" }));
        Assert.Equal("",
            Locales.MatchNavigatorLanguage(new[] { "xx-YY" }, new[] { "en", "fr" }));
    }

    // =================================================================
    // Lifecycle, spread, custom rendering — §7.27–§7.29
    // =================================================================

    // -----------------------------------------------------------------
    // §7.27 — A supplied non-empty Value wins over storage and defaults.
    // -----------------------------------------------------------------
    [Fact]
    public async Task Section_7_27_Explicit_Value_Wins()
    {
        Render<LocalePicker>(p => p
            .Add(x => x.Label, "Language")
            .Add(x => x.Locales, LocalesList)
            .Add(x => x.Value, "fr_CA")
            .Add(x => x.DefaultValue, "en")
            .Add(x => x.StorageKey, "lily-locale"));
        await Task.Yield();

        Assert.True(Applied().Any(a => a.Lang == "fr-CA"),
            "Expected Value=fr_CA to be applied as lang=fr-CA");
    }

    // -----------------------------------------------------------------
    // §7.28 — Extra attributes spread onto the root <div>.
    // -----------------------------------------------------------------
    [Fact]
    public void Section_7_28_AdditionalAttributes_Spread_Onto_The_Root()
    {
        var cut = Render<LocalePicker>(p => p
            .Add(x => x.Label, "Language")
            .Add(x => x.Locales, LocalesList)
            .AddUnmatched("data-testid", "ls"));

        Assert.Equal("ls", cut.Find("div.locale-picker").GetAttribute("data-testid"));
    }

    // -----------------------------------------------------------------
    // §7.29 — ChildContent replaces the glyph inside the button and
    //         receives Value / Open / LabelFor.
    // -----------------------------------------------------------------
    [Fact]
    public async Task Section_7_29_ChildContent_Replaces_The_Glyph_And_Receives_Context()
    {
        RenderFragment<LocalePickerContext> custom = ctx => builder =>
        {
            builder.OpenElement(0, "span");
            builder.AddAttribute(1, "data-testid", "custom");
            builder.AddAttribute(2, "data-open", ctx.Open.ToString());
            builder.AddAttribute(3, "data-label", ctx.LabelFor(ctx.Value));
            builder.AddContent(4, ctx.Value);
            builder.CloseElement();
        };

        var cut = Render<LocalePicker>(p => p
            .Add(x => x.Label, "Language")
            .Add(x => x.Locales, LocalesList)
            .Add(x => x.ChildContent, custom));
        await Task.Yield();

        // The default icon is replaced, not supplemented.
        Assert.Empty(cut.FindAll(".locale-picker-icon"));

        var fragment = cut.Find("[data-testid='custom']");
        Assert.Contains("locale-picker-button",
            fragment.ParentElement?.GetAttribute("class") ?? "");
        Assert.Equal("False", fragment.GetAttribute("data-open"));
        Assert.Equal("English", fragment.GetAttribute("data-label"));
        Assert.Equal("en", fragment.TextContent.Trim());

        cut.Find("button").Click();
        Assert.Equal("True", cut.Find("[data-testid='custom']").GetAttribute("data-open"));
    }

    // =================================================================
    // Accessibility hardening — §7.30–§7.34, mirroring the canonical
    // Svelte clauses §7.28–§7.32 (this port's §7 list was already
    // numbered through §7.29, so the new clauses continue from §7.30).
    //
    // Focus assertions read the FocusAsync interop invocations against
    // the component's internal reference-id seams (InternalsVisibleTo),
    // the same technique the DateTimePicker suite uses — bUnit has no
    // live focus model. bUnit also cannot run the browser's REAL
    // default-Tab move, so the Tab clause asserts the observable state
    // and the comment explains the platform difference.
    // =================================================================

    /// <summary>The interop identifier ElementReference.FocusAsync() uses.</summary>
    private const string FocusIdentifier = "Blazor._internal.domWrapper.focus";

    /// <summary>The ElementReference ids the component asked the browser to
    /// focus, oldest first.</summary>
    private IReadOnlyList<string> FocusedRefIds()
        => JSInterop.Invocations
            .Where(i => i.Identifier == FocusIdentifier)
            .Select(i => ((ElementReference)i.Arguments[0]!).Id)
            .ToList();

    // -----------------------------------------------------------------
    // §7.30 — Tab from the open list closes it and leaves focus where
    //         the browser's default Tab put it (canonical §7.28). The
    //         canonical Svelte fix refocuses the button BEFORE hiding
    //         the list because Svelte hides synchronously, ahead of the
    //         browser's default Tab; Blazor's async handler always runs
    //         AFTER the default Tab has proceeded from the still-visible
    //         list — the picker's own position — so the component must
    //         NOT issue a focus call, which would yank the user back to
    //         the trigger they just left. Both ports end with focus on
    //         the tab stop after the picker.
    // -----------------------------------------------------------------
    [Fact]
    public async Task Section_7_30_Tab_Closes_And_Does_Not_Fight_The_Default_Tab()
    {
        var cut = RenderDefault();
        await Task.Yield();

        cut.Find("button").Click();
        // Opening moved focus to the listbox.
        Assert.Equal(cut.Instance.ListReferenceId, FocusedRefIds()[^1]);
        var beforeTab = FocusedRefIds().Count;

        Key(cut, "ul", "Tab");

        Assert.True(cut.Find("ul").HasAttribute("hidden"));
        Assert.Equal("false", cut.Find("button").GetAttribute("aria-expanded"));
        // No focus interop was issued on Tab: focus stays where the
        // browser's uncancelled default Tab moved it.
        Assert.Equal(beforeTab, FocusedRefIds().Count);
        Assert.DoesNotContain(cut.Instance.ButtonReferenceId, FocusedRefIds());
    }

    // -----------------------------------------------------------------
    // §7.31 — lang is claimed only when the label is the endonym
    //         (canonical §7.29).
    // -----------------------------------------------------------------
    [Fact]
    public void Section_7_31_Lang_Is_Claimed_Only_When_The_Label_Is_The_Endonym()
    {
        var cut = Render<LocalePicker>(p => p
            .Add(x => x.Label, "Language")
            .Add(x => x.Locales, new[] { "cy", "ar" })
            .Add(x => x.LocaleLabels,
                (IReadOnlyDictionary<string, string>)new Dictionary<string, string>
                {
                    ["ar"] = "Arabic",
                }));

        var opts = cut.FindAll(".locale-picker-option");
        // Endonym label: the text really is Welsh, so lang="cy" is a true
        // claim and a screen reader may switch voice.
        Assert.Equal(Locales.LocaleEndonym("cy"), opts[0].TextContent.Trim());
        Assert.Equal("Cymraeg", opts[0].TextContent.Trim());
        Assert.Equal("cy", opts[0].GetAttribute("lang"));
        // Consumer label: its language is unknown, so no claim — the
        // English word "Arabic" must not be handed to an Arabic voice.
        Assert.Equal("Arabic", opts[1].TextContent.Trim());
        Assert.Null(opts[1].GetAttribute("lang"));
    }

    // -----------------------------------------------------------------
    // §7.31 — LocaleEndonym is the public helper behind the claim:
    //         real culture data yields the native name, anything the
    //         runtime cannot name yields "" (an echo of the tag is not
    //         a name).
    // -----------------------------------------------------------------
    [Fact]
    public void Section_7_31_LocaleEndonym_Returns_Native_Name_Or_Empty()
    {
        Assert.Equal("Deutsch", Locales.LocaleEndonym("de"));
        Assert.Equal("Cymraeg", Locales.LocaleEndonym("cy"));
        // Underscore form normalises before lookup.
        Assert.Equal(Locales.LocaleEndonym("en-US"), Locales.LocaleEndonym("en_US"));
        // Unknown / unavailable cultures are "" — never a fabricated name.
        Assert.Equal("", Locales.LocaleEndonym("xx"));
        Assert.Equal("", Locales.LocaleEndonym("not a tag"));
        Assert.Equal("", Locales.LocaleEndonym(""));
    }

    // -----------------------------------------------------------------
    // §7.32 — A repeated typeahead character cycles through its matches
    //         (canonical §7.30).
    // -----------------------------------------------------------------
    [Fact]
    public async Task Section_7_32_A_Repeated_Typeahead_Character_Cycles_Through_Its_Matches()
    {
        var cut = Render<LocalePicker>(p => p
            .Add(x => x.Label, "Language")
            .Add(x => x.Locales, new[] { "l1", "l2", "l3", "l4" })
            .Add(x => x.LocaleLabels,
                (IReadOnlyDictionary<string, string>)new Dictionary<string, string>
                {
                    ["l1"] = "Dark",
                    ["l2"] = "Dim",
                    ["l3"] = "Dracula",
                    ["l4"] = "Light",
                })
            .Add(x => x.DefaultValue, "l4"));
        await Task.Yield();
        cut.Find("button").Click();

        string Active() => cut.Find("[data-active]").TextContent.Trim();

        Key(cut, "ul", "d");
        Assert.Equal("Dark", Active());
        Key(cut, "ul", "d");
        Assert.Equal("Dim", Active());
        Key(cut, "ul", "d");
        Assert.Equal("Dracula", Active());
    }

    // -----------------------------------------------------------------
    // §7.33 — PageUp / PageDown move the cursor by ten, clamped
    //         (canonical §7.31).
    // -----------------------------------------------------------------
    [Fact]
    public async Task Section_7_33_PageUp_And_PageDown_Move_The_Cursor_By_Ten_Clamped()
    {
        var many = System.Linq.Enumerable.Range(0, 25)
            .Select(i => $"x{i:D2}").ToArray();
        var labels = many.ToDictionary(l => l, l => l.ToUpperInvariant());
        var cut = Render<LocalePicker>(p => p
            .Add(x => x.Label, "Language")
            .Add(x => x.Locales, many)
            .Add(x => x.LocaleLabels, (IReadOnlyDictionary<string, string>)labels));
        await Task.Yield();
        cut.Find("button").Click();

        string Active() => cut.Find("[data-active]").TextContent.Trim();

        Key(cut, "ul", "PageDown");
        Assert.Equal("X10", Active());
        Key(cut, "ul", "PageDown");
        Assert.Equal("X20", Active());
        Key(cut, "ul", "PageDown");
        Assert.Equal("X24", Active());
        Key(cut, "ul", "PageUp");
        Assert.Equal("X14", Active());
    }

    // -----------------------------------------------------------------
    // §7.34 — An empty list opens without aria-activedescendant
    //         (canonical §7.32).
    // -----------------------------------------------------------------
    [Fact]
    public async Task Section_7_34_An_Empty_List_Opens_Without_AriaActivedescendant()
    {
        var cut = Render<LocalePicker>(p => p
            .Add(x => x.Label, "Language")
            .Add(x => x.Locales, System.Array.Empty<string>()));
        await Task.Yield();

        cut.Find("button").Click();

        Assert.False(cut.Find("ul").HasAttribute("hidden"));
        Assert.Null(cut.Find("ul").GetAttribute("aria-activedescendant"));
    }

    // -----------------------------------------------------------------
    // §7.35 — Every FocusAsync interop call the component makes on its
    //         own passes preventScroll: true, so a listbox rendered
    //         partly off-screen by unstyled/un-overridden positioning
    //         CSS never forces the browser to scroll the whole page
    //         into view (mirrors the canonical Svelte §7.34).
    // -----------------------------------------------------------------
    [Fact]
    public async Task Section_7_35_Focus_Never_Scrolls_The_Page()
    {
        var cut = RenderDefault();
        await Task.Yield();

        cut.Find("button").Click();
        Key(cut, "ul", "Escape");
        cut.Find("button").Click();
        Key(cut, "ul", "Tab");

        var focusCalls = JSInterop.Invocations.Where(i => i.Identifier == FocusIdentifier);
        Assert.NotEmpty(focusCalls);
        Assert.All(focusCalls, i => Assert.True((bool)i.Arguments[1]!));
    }

    /// <summary>The locales applied so far, oldest first.</summary>
    private List<(string? Lang, string? Dir, string? Code, string? StorageKey)> Applied() => Module.Invocations
        .Where(i => i.Identifier == "applyLocale")
        .Select(i => ((string?)i.Arguments[0], (string?)i.Arguments[1], (string?)i.Arguments[2], (string?)i.Arguments[3]))
        .ToList();

    // =================================================================
    // Tooltip — §7.35–§7.40 (spec §4.2 "Tooltip"). Method names carry a
    // Tooltip_ prefix: this file's older Section_7_* numbering has drifted
    // from the spec's, so the prefix keeps the names collision-free.
    // =================================================================

    private IRenderedComponent<LocalePicker> TipRender() => RenderDefault();

    private static AngleSharp.Dom.IElement TipButton(IRenderedComponent<LocalePicker> cut)
        => cut.Find("button.locale-picker-button");

    private static AngleSharp.Dom.IElement TipEl(IRenderedComponent<LocalePicker> cut)
        => cut.Find("div.locale-picker-tooltip");

    private static bool TipHidden(IRenderedComponent<LocalePicker> cut)
        => TipEl(cut).HasAttribute("hidden");

    [Fact]
    public void Tooltip_Section_7_35_Renders_A_Hidden_Role_Tooltip_Holding_The_Label_Not_Described_By()
    {
        var cut = TipRender();
        var button = TipButton(cut);
        var tip = TipEl(cut);
        Assert.Equal("tooltip", tip.GetAttribute("role"));
        Assert.Equal(button.GetAttribute("aria-label"), tip.TextContent);
        Assert.True(tip.HasAttribute("hidden"));
        Assert.False(string.IsNullOrEmpty(tip.Id));
        // A sibling right after the icon button.
        Assert.Equal(button.ClassName, tip.PreviousElementSibling?.ClassName);
        // Purely visual: it duplicates aria-label, so it is not linked.
        Assert.False(button.HasAttribute("aria-describedby"));
    }

    [Fact]
    public void Tooltip_Section_7_36_Pointer_Over_The_Button_Shows_It_Leaving_Hides_It()
    {
        var cut = TipRender();
        TipButton(cut).TriggerEvent("onmouseenter", new MouseEventArgs());
        Assert.False(TipHidden(cut));
        TipButton(cut).TriggerEvent("onmouseleave", new MouseEventArgs());
        Assert.True(TipHidden(cut));
    }

    [Fact]
    public void Tooltip_Section_7_37_It_Stays_Visible_While_The_Pointer_Is_Over_The_Tooltip()
    {
        var cut = TipRender();
        TipButton(cut).TriggerEvent("onmouseenter", new MouseEventArgs());
        TipButton(cut).TriggerEvent("onmouseleave", new MouseEventArgs());
        TipEl(cut).TriggerEvent("onmouseenter", new MouseEventArgs());
        Assert.False(TipHidden(cut));
        TipEl(cut).TriggerEvent("onmouseleave", new MouseEventArgs());
        Assert.True(TipHidden(cut));
    }

    [Fact]
    public void Tooltip_Section_7_38_Keyboard_Focus_Shows_It_Blur_Hides_It_Mouse_Focus_Does_Not()
    {
        var cut = TipRender();
        TipButton(cut).Focus();
        Assert.False(TipHidden(cut));
        TipButton(cut).Blur();
        Assert.True(TipHidden(cut));

        // A mousedown immediately before focus marks the focus as
        // pointer-induced (Blazor stand-in for :focus-visible, spec §9).
        TipButton(cut).MouseDown();
        TipButton(cut).Focus();
        Assert.True(TipHidden(cut));
        TipButton(cut).Blur();

        // ... and the mark is consumed: the next focus is keyboard focus.
        TipButton(cut).Focus();
        Assert.False(TipHidden(cut));
    }

    [Fact]
    public void Tooltip_Section_7_39_Escape_Dismisses_It_Without_Moving_Focus_Reentering_Shows_It_Again()
    {
        var cut = TipRender();
        TipButton(cut).TriggerEvent("onmouseenter", new MouseEventArgs());
        TipButton(cut).KeyDown(new KeyboardEventArgs { Key = "Escape" });
        Assert.True(TipHidden(cut));
        // No focus request: dismissal never moves focus.
        Assert.DoesNotContain(JSInterop.Invocations,
            i => i.Identifier == "Blazor._internal.domWrapper.focus");
        TipButton(cut).TriggerEvent("onmouseleave", new MouseEventArgs());
        TipButton(cut).TriggerEvent("onmouseenter", new MouseEventArgs());
        Assert.False(TipHidden(cut));
    }

    [Fact]
    public void Tooltip_Section_7_40_It_Is_Never_Shown_While_The_Popup_Is_Open()
    {
        var cut = TipRender();
        TipButton(cut).TriggerEvent("onmouseenter", new MouseEventArgs());
        TipButton(cut).Click();
        Assert.Equal("true", TipButton(cut).GetAttribute("aria-expanded"));
        Assert.True(TipHidden(cut));
        TipButton(cut).TriggerEvent("onmouseenter", new MouseEventArgs());
        Assert.True(TipHidden(cut));
        TipButton(cut).Focus();
        Assert.True(TipHidden(cut));
    }

    [Fact]
    public void Tooltip_Section_7_41_Escape_From_Elsewhere_In_The_Root_Dismisses_A_Hover_Shown_Tooltip()
    {
        var cut = TipRender();
        TipButton(cut).TriggerEvent("onmouseenter", new MouseEventArgs());
        Assert.False(TipHidden(cut));
        // Escape arrives at the root (or tooltip), not at the button.
        cut.Find("div.locale-picker").KeyDown(new KeyboardEventArgs { Key = "Escape" });
        Assert.True(TipHidden(cut));
        Assert.DoesNotContain(JSInterop.Invocations,
            i => i.Identifier == "Blazor._internal.domWrapper.focus");
        TipButton(cut).TriggerEvent("onmouseleave", new MouseEventArgs());
        TipButton(cut).TriggerEvent("onmouseenter", new MouseEventArgs());
        Assert.False(TipHidden(cut));
        TipEl(cut).KeyDown(new KeyboardEventArgs { Key = "Escape" });
        Assert.True(TipHidden(cut));
    }

    [Fact]
    public void Tooltip_Section_7_41_Root_Escape_While_Hidden_Is_A_NoOp_And_Does_Not_Pre_Dismiss()
    {
        var cut = TipRender();
        TipButton(cut).TriggerEvent("onmouseenter", new MouseEventArgs());
        TipButton(cut).TriggerEvent("onmouseleave", new MouseEventArgs());
        Assert.True(TipHidden(cut));
        cut.Find("div.locale-picker").KeyDown(new KeyboardEventArgs { Key = "Escape" });
        Assert.True(TipHidden(cut));
        // Nothing lingers: a later keyboard focus still shows the tooltip.
        TipButton(cut).Focus();
        Assert.False(TipHidden(cut));
        Assert.DoesNotContain(JSInterop.Invocations,
            i => i.Identifier == "Blazor._internal.domWrapper.focus");
    }

    // P48-T14b: with a StorageKey, the starting value is not stored; a first visit writes nothing until a choice.
    [Fact]
    public async Task P48_T14b_Stores_Nothing_On_A_First_Visit_Until_A_Choice()
    {
        var cut = Render<LocalePicker>(p => p.Add(x => x.Label, "Language").Add(x => x.Locales, LocalesList).Add(x => x.StorageKey, "lily-locale"));
        await Task.Yield();
        Assert.False(Module.Invocations.Any(i => i.Identifier == "applyLocale" && i.Arguments[3] is not null), "a first visit wrote to localStorage");
        await cut.InvokeAsync(() => cut.Instance.SetLocaleAsync("fr"));
        Assert.True(Module.Invocations.Any(i => i.Identifier == "applyLocale" && i.Arguments[3] is not null), "a choice was not stored");
    }

}

public class LocalePickerOpenStateTests : BunitContext
{
    private readonly BunitJSModuleInterop Module;

    public LocalePickerOpenStateTests()
    {
        JSInterop.Mode = JSRuntimeMode.Loose;
        Module = JSInterop.SetupModule(LocalePicker.ModulePath);
        Module.Mode = JSRuntimeMode.Loose;
    }

    private IRenderedComponent<LocalePicker> Render(Action<ComponentParameterCollectionBuilder<LocalePicker>>? configure = null)
        => Render<LocalePicker>(p =>
        {
            p.Add(x => x.Label, "Language").Add(x => x.Locales, new[] { "en", "fr", "ar" });
            configure?.Invoke(p);
        });

    private static string? Expanded(IRenderedComponent<LocalePicker> cut)
        => cut.Find("button[aria-expanded]").GetAttribute("aria-expanded");

    [Fact]
    public void Open_Parameter_Renders_The_Popup_Open_Without_Raising_OpenChanged()
    {
        var changes = new List<bool>();
        var cut = Render(p => p
            .Add(x => x.Open, true)
            .Add(x => x.OpenChanged, EventCallback.Factory.Create<bool>(this, v => changes.Add(v))));
        Assert.Equal("true", Expanded(cut));
        Assert.Empty(changes);
    }

    [Fact]
    public void A_Click_Raises_OpenChanged_For_Each_Open_And_Close()
    {
        var changes = new List<bool>();
        var cut = Render(p => p.Add(x => x.OpenChanged, EventCallback.Factory.Create<bool>(this, v => changes.Add(v))));
        cut.Find("button[aria-expanded]").Click();
        Assert.Equal("true", Expanded(cut));
        cut.Find("button[aria-expanded]").Click();
        Assert.Equal("false", Expanded(cut));
        Assert.Equal(new[] { true, false }, changes.ToArray());
    }

    [Fact]
    public void Parent_Can_Open_And_Close_It_By_Changing_Open()
    {
        var cut = Render();
        cut.Render(p => p.Add(x => x.Open, true));
        Assert.Equal("true", Expanded(cut));
        cut.Render(p => p.Add(x => x.Open, false));
        Assert.Equal("false", Expanded(cut));
    }

    [Fact]
    public void Disabled_Disables_The_Button_And_It_Cannot_Open()
    {
        var changes = new List<bool>();
        var cut = Render(p => p
            .Add(x => x.Disabled, true)
            .Add(x => x.OpenChanged, EventCallback.Factory.Create<bool>(this, v => changes.Add(v))));
        var button = cut.Find("button[aria-expanded]");
        Assert.NotNull(button.GetAttribute("disabled"));
        Assert.Equal("false", Expanded(cut));
        Assert.Empty(changes);
    }

    [Fact]
    public void Disabled_Closes_A_Popup_That_Was_Open()
    {
        var cut = Render(p => p.Add(x => x.Open, true).Add(x => x.Disabled, true));
        Assert.Equal("false", Expanded(cut));
        Assert.NotNull(cut.Find("button[aria-expanded]").GetAttribute("disabled"));
    }
}
