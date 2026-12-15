using Bunit;
using LilyBlazorHeadless.Components;
using Microsoft.AspNetCore.Components;
using Xunit;

namespace LilyBlazorHeadless.Tests.Components;

// DropdownMenu's trigger content and positioning hooks (tasks.md P85-T8, finding 26). The opening focus policy is in
// Popover.razor.js and tested in tests/js/menu-open-focus.test.mjs.
public class DropdownMenuTriggerTests : TestContext
{
    public DropdownMenuTriggerTests() => JSInterop.Mode = JSRuntimeMode.Loose;

    [Fact]
    public void Trigger_replaces_the_label_text_and_Label_still_names_the_button()
    {
        RenderFragment endonym = b => { b.OpenElement(0, "span"); b.AddAttribute(1, "lang", "cy"); b.AddContent(2, "Cymraeg"); b.CloseElement(); };
        var cut = RenderComponent<DropdownMenu>(p => p.Add(x => x.Label, "Language").Add(x => x.Trigger, endonym));
        var button = cut.Find("button");
        Assert.Equal("Language", button.GetAttribute("aria-label"));
        Assert.Equal("Cymraeg", button.QuerySelector("span[lang=cy]")!.TextContent);
        Assert.DoesNotContain("Language", button.TextContent);
    }

    [Fact]
    public void Without_Trigger_the_button_shows_Label_and_the_hooks_are_there()
    {
        var cut = RenderComponent<DropdownMenu>(p => p.Add(x => x.Label, "Language"));
        Assert.Equal("Language", cut.Find("button.dropdown-menu-trigger").TextContent);
        var menu = cut.Find("[role=menu].dropdown-menu-popup");
        Assert.Equal("-1", menu.GetAttribute("tabindex"));
    }

    [Fact]
    public void The_menu_attaches_with_the_opening_focus_policy()
    {
        var module = JSInterop.SetupModule(Popover.ModulePath);
        RenderComponent<DropdownMenu>(p => p.Add(x => x.Label, "Language"));
        var attach = Assert.Single(module.Invocations, i => i.Identifier == "attach");
        var options = attach.Arguments[4]!;
        Assert.Equal(true, options.GetType().GetProperty("openFocus")!.GetValue(options));
    }
}
