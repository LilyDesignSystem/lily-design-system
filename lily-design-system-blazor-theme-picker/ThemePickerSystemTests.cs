// ThemePicker — spec §5.6 "Follow this device" and §5.7 the theme cookie (ported from the Svelte reference, 2026-11-16).

using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using Bunit;
using Bunit.JSInterop;
using Microsoft.AspNetCore.Components;
using Xunit;

namespace LilyDesignSystem.Blazor.Helpers.Tests;

public class ThemePickerSystemTests : BunitContext
{
    // In the order the picker lists them: alphabetical by the name shown (spec/theme-picker, "Order of themes").
    private static readonly string[] Themes = { "abyss", "dark", "light" };

    private readonly BunitJSModuleInterop Module;

    public ThemePickerSystemTests()
    {
        JSInterop.Mode = JSRuntimeMode.Loose;
        Module = JSInterop.SetupModule(ThemePicker.ModulePath);
        Module.Mode = JSRuntimeMode.Loose;
    }

    /// <summary>The device's answer to <c>prefers-color-scheme: dark</c>.</summary>
    private void Device(bool dark) => Module.Setup<bool?>("prefersDark", _ => true).SetResult(dark);

    /// <summary>What <c>document.cookie</c> and <c>localStorage</c> return.</summary>
    private void Stored(string? cookie, string? storage)
    {
        Module.Setup<string?>("readCookies", _ => true).SetResult(cookie);
        Module.Setup<string?>("readStorage", _ => true).SetResult(storage);
    }

    /// <summary>The themes applied so far, oldest first.</summary>
    private IReadOnlyList<AppliedTheme> Applied() => AppliedTheme.In(Module);

    private static bool Sets(AppliedTheme applied, string theme) => applied.Theme == theme;

    private IRenderedComponent<ThemePicker> Render(Action<ComponentParameterCollectionBuilder<ThemePicker>>? more = null)
        => Render<ThemePicker>(p =>
        {
            p.Add(x => x.Label, "Theme").Add(x => x.ThemesUrl, "/assets/themes/").Add(x => x.Themes, Themes);
            more?.Invoke(p);
        });

    private static Action<ComponentParameterCollectionBuilder<ThemePicker>> WithSystem(
        Action<ComponentParameterCollectionBuilder<ThemePicker>>? more = null)
        => p =>
        {
            p.Add(x => x.SystemLabel, "Follow this device");
            more?.Invoke(p);
        };

    private static void Choose(IRenderedComponent<ThemePicker> cut, string name)
    {
        cut.Find(".theme-picker-button").Click();
        cut.FindAll(".theme-picker-option").First(o => o.TextContent.Trim() == name).Click();
    }

    [Fact(DisplayName = "§7.35 SystemLabel adds a first option, value system, with its own class hook")]
    public void SystemOptionFirst()
    {
        var cut = Render(WithSystem());
        var options = cut.FindAll(".theme-picker-option");
        Assert.Equal(new[] { "Follow this device", "Abyss", "Dark", "Light" }, options.Select(o => o.TextContent.Trim()));
        Assert.Contains("theme-picker-option-system", options[0].ClassList);
        Assert.DoesNotContain("theme-picker-option-system", options[1].ClassList);
    }

    [Fact(DisplayName = "§7.35 without SystemLabel there is no such option")]
    public void NoSystemOptionWithoutLabel()
    {
        var cut = Render();
        Assert.Equal(3, cut.FindAll(".theme-picker-option").Count);
        Assert.Empty(cut.FindAll(".theme-picker-option-system"));
    }

    [Fact(DisplayName = "§7.36 with SystemLabel and nothing kept, the picker follows the device")]
    public void StartsFollowingTheDevice()
    {
        Device(true);
        string? bound = null;
        var cut = Render(WithSystem(p => p
            .Add(x => x.ValueChanged, EventCallback.Factory.Create<string>(this, v => bound = v))));
        cut.WaitForAssertion(() => Assert.Equal(ThemePicker.SystemTheme, bound));
        Assert.True(Sets(Applied().Last(), "dark"));
        Assert.Single(Module.Invocations, i => i.Identifier == "watchColorScheme");
    }

    [Fact(DisplayName = "§7.37 while following, a device switch changes the theme")]
    public async Task FollowsADeviceSwitch()
    {
        Device(false);
        var changed = new List<string>();
        var cut = Render(WithSystem(p => p
            .Add(x => x.Value, ThemePicker.SystemTheme)
            .Add(x => x.OnChange, EventCallback.Factory.Create<string>(this, v => changed.Add(v)))));
        cut.WaitForAssertion(() => Assert.True(Sets(Applied().Last(), "light")));
        await cut.InvokeAsync(() => cut.Instance.OnColorSchemeChanged(true));
        Assert.True(Sets(Applied().Last(), "dark"));
        Assert.Equal("dark", changed.Last());
    }

    [Fact(DisplayName = "§7.37 choosing a theme stops following the device, and so does disposing")]
    public async Task ChoosingStopsFollowing()
    {
        Device(false);
        var cut = Render(WithSystem());
        cut.WaitForAssertion(() => Assert.Single(Module.Invocations, i => i.Identifier == "watchColorScheme"));
        Choose(cut, "Abyss");
        cut.WaitForAssertion(() => Assert.True(Sets(Applied().Last(), "abyss")));
        Assert.Single(Module.Invocations, i => i.Identifier == "unwatchColorScheme");
        await cut.InvokeAsync(() => cut.Instance.OnColorSchemeChanged(true));
        Assert.True(Sets(Applied().Last(), "abyss"));

        Choose(cut, "Follow this device");
        cut.WaitForAssertion(() => Assert.Equal(2, Module.Invocations.Count(i => i.Identifier == "watchColorScheme")));
        await cut.Instance.DisposeAsync();
        Assert.Equal(2, Module.Invocations.Count(i => i.Identifier == "unwatchColorScheme"));
    }

    [Fact(DisplayName = "§7.38 SystemThemes chooses which themes the device maps to")]
    public void SystemThemesMap()
    {
        Device(true);
        var cut = Render(WithSystem(p => p.Add(x => x.SystemThemes, new ThemePickerSystemThemes("light", "abyss"))));
        cut.WaitForAssertion(() => Assert.True(Sets(Applied().Last(), "abyss")));
    }

    [Fact(DisplayName = "§7.39 the native select variant offers it too, followed by a separator")]
    public void SelectVariantHasIt()
    {
        var cut = Render(WithSystem(p => p.Add(x => x.Variant, "select")));
        var first = cut.FindAll("option")[0];
        Assert.Equal(ThemePicker.SystemTheme, first.GetAttribute("value"));
        Assert.Equal("Follow this device", first.TextContent.Trim());
        // AngleSharp (bUnit's parser) follows the older rule that drops <hr> inside <select>; browsers keep it, so the
        // rendered markup is what is checked.
        Assert.Contains("Follow this device</option><hr class=\"theme-picker-separator\"", cut.Markup.Replace("\n", "").Replace("  ", ""));
    }

    [Fact(DisplayName = "§7.40 a choice is written to the cookie: the choice, not the theme it applies")]
    public void CookieKeepsTheChoice()
    {
        Device(true);
        var cut = Render(WithSystem(p => p.Add(x => x.CookieName, "theme")));
        cut.WaitForAssertion(() => Assert.True(Sets(Applied().Last(), "dark")));
        // The starting choice is not written: a first visit sets no cookie.
        Assert.Null(Applied().Last().Cookie);
        Choose(cut, "Dark");
        cut.WaitForAssertion(() => Assert.Equal("theme=dark; Path=/; Max-Age=34560000; SameSite=Lax", Applied().Last().Cookie));
        Choose(cut, "Follow this device");
        cut.WaitForAssertion(() => Assert.StartsWith("theme=system; Path=/", Applied().Last().Cookie));
    }

    [Fact(DisplayName = "§7.44 with no StorageKey or CookieName, a choice is kept in localStorage under lily-{Name} and sets no cookie (P41-T5c)")]
    public void KeptInLocalStorageByDefaultWithNoCookie()
    {
        var cut = Render();
        cut.WaitForAssertion(() => Assert.True(Sets(Applied().Last(), "light")));
        Choose(cut, "Abyss");
        cut.WaitForAssertion(() => Assert.True(Sets(Applied().Last(), "abyss")));
        Assert.Equal(("lily-theme", "abyss"), (Applied().Last().StorageKey, Applied().Last().Choice));
        Assert.All(Applied(), a => Assert.Null(a.Cookie));

        var brand = Render(p => p.Add(x => x.Name, "brand"));
        Choose(brand, "Dark");
        brand.WaitForAssertion(() => Assert.Equal(("lily-brand", "dark"), (Applied().Last().StorageKey, Applied().Last().Choice)));
        Assert.All(Applied(), a => Assert.Null(a.Cookie));
    }

    [Fact(DisplayName = "§7.45 the first load stores nothing until the choice changes")]
    public void FirstLoadStoresNothing()
    {
        Device(true);
        var cut = Render(WithSystem());
        cut.WaitForAssertion(() => Assert.True(Sets(Applied().Last(), "dark")));
        Assert.All(Applied(), a => Assert.Null(a.StorageKey));
        Assert.All(Applied(), a => Assert.Null(a.Cookie));
        // A device switch while following is not a new choice either.
        cut.InvokeAsync(() => cut.Instance.OnColorSchemeChanged(false)).Wait();
        Assert.True(Sets(Applied().Last(), "light"));
        Assert.True(string.IsNullOrEmpty(Applied().Last().StorageKey));
    }

    [Fact(DisplayName = "§7.46 an empty string turns either store off")]
    public void EmptyStringTurnsAStoreOff()
    {
        var cut = Render(p => p.Add(x => x.StorageKey, "").Add(x => x.CookieName, ""));
        cut.WaitForAssertion(() => Assert.True(Sets(Applied().Last(), "light")));
        Choose(cut, "Abyss");
        cut.WaitForAssertion(() => Assert.True(Sets(Applied().Last(), "abyss")));
        Assert.True(string.IsNullOrEmpty(Applied().Last().StorageKey));
        Assert.Null(Applied().Last().Cookie);
    }

    [Fact(DisplayName = "§7.41 the cookie sets the starting choice, above localStorage")]
    public void CookieAboveStorage()
    {
        Stored("a=1; theme=abyss", "dark");
        var cut = Render(p => p.Add(x => x.CookieName, "theme").Add(x => x.StorageKey, "lily-theme"));
        cut.WaitForAssertion(() => Assert.True(Sets(Applied().Last(), "abyss")));
    }

    [Fact(DisplayName = "§7.42 a cookie that is not one of the choices is ignored")]
    public void ForgedCookieIgnored()
    {
        Stored("theme=..%2F..%2Fevil", null);
        var cut = Render(p => p.Add(x => x.CookieName, "theme"));
        cut.WaitForAssertion(() => Assert.True(Sets(Applied().Last(), "light")));
        Assert.DoesNotContain(Applied(), a => a.Href.Contains("evil"));
    }

    [Fact(DisplayName = "§7.43 ThemeCookie and ReadThemeCookie")]
    public void CookieHelpers()
    {
        Assert.Equal("theme=dark; Path=/; Max-Age=34560000; SameSite=Lax", ThemePicker.ThemeCookie("theme", "dark"));
        Assert.EndsWith("; Secure", ThemePicker.ThemeCookie("theme", "dark", secure: true));
        Assert.Equal("dark", ThemePicker.ReadThemeCookie("a=1; theme=dark; b=2", "theme"));
        Assert.Equal("", ThemePicker.ReadThemeCookie("a=1; theme=dark", "theme", new[] { "light" }));
        Assert.Equal("", ThemePicker.ReadThemeCookie("mytheme=dark", "theme"));
        Assert.Equal("", ThemePicker.ReadThemeCookie(null, "theme"));
        Assert.Equal("dark", ThemePicker.ResolveTheme("system", true, new ThemePickerSystemThemes("light", "dark")));
        Assert.Equal("abyss", ThemePicker.ResolveTheme("abyss", false, new ThemePickerSystemThemes("light", "dark")));
    }
}
