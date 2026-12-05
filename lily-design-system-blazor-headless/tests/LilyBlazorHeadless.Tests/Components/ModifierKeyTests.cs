using Bunit;
using LilyBlazorHeadless.Components;
using Microsoft.AspNetCore.Components.Web;
using Xunit;

namespace LilyBlazorHeadless.Tests.Components;

/// <summary>With Alt, Ctrl or Meta held a key is the browser's (tasks.md P69-T2); the plain key shows the setup bites.</summary>
public class ModifierKeyTests : TestContext
{
    private static readonly KeyboardEventArgs[] Right =
    [
        new() { Key = "ArrowRight", AltKey = true },
        new() { Key = "ArrowRight", CtrlKey = true },
        new() { Key = "ArrowRight", MetaKey = true },
    ];

    public ModifierKeyTests() => JSInterop.Mode = JSRuntimeMode.Loose;

    private static void Unmoved(Func<AngleSharp.Dom.IElement> element, string attribute)
    {
        var before = element().GetAttribute(attribute);
        foreach (var key in Right) element().KeyDown(key);
        Assert.Equal(before, element().GetAttribute(attribute));
        element().KeyDown("ArrowRight");
        Assert.NotEqual(before, element().GetAttribute(attribute));
    }

    [Fact]
    public void Dial_leaves_modified_arrows()
    {
        var cut = RenderComponent<Dial>(p => p.Add(x => x.Label, "Dial").Add(x => x.Value, 50));
        Unmoved(() => cut.Find("[role=slider]"), "aria-valuenow");
    }

    [Fact]
    public void ScrollBar_leaves_modified_arrows()
    {
        var cut = RenderComponent<ScrollBar>(p => p
            .Add(x => x.Label, "Scroll").Add(x => x.Orientation, "horizontal").Add(x => x.Value, 50));
        Unmoved(() => cut.Find("[role=scrollbar]"), "aria-valuenow");
    }

    [Fact]
    public void SliderButton_leaves_modified_arrows()
    {
        var cut = RenderComponent<SliderButton>(p => p.Add(x => x.Label, "Slide"));
        Unmoved(() => cut.Find("[role=slider]"), "aria-valuenow");
    }

    [Fact]
    public void WheelPicker_leaves_modified_arrows()
    {
        var cut = RenderComponent<WheelPicker>(p => p
            .Add(x => x.Label, "Letter")
            .Add(x => x.Options, new WheelPickerOption[] { new("a", "A"), new("b", "B") })
            .Add(x => x.Value, "a"));
        var list = () => cut.Find("[role=listbox]");
        var before = list().GetAttribute("aria-activedescendant");
        foreach (var modified in new KeyboardEventArgs[]
                 {
                     new() { Key = "ArrowDown", AltKey = true },
                     new() { Key = "ArrowDown", CtrlKey = true },
                     new() { Key = "ArrowDown", MetaKey = true },
                 })
            list().KeyDown(modified);
        Assert.Equal(before, list().GetAttribute("aria-activedescendant"));
        list().KeyDown("ArrowDown");
        Assert.NotEqual(before, list().GetAttribute("aria-activedescendant"));
    }

    [Fact]
    public void PinInput_leaves_modified_arrows()
    {
        var cut = RenderComponent<PinInputDiv>(p => p.Add(x => x.Label, "PIN"));
        int Moves() => JSInterop.Invocations.Count(i => i.Identifier.Contains("focus"));
        foreach (var key in Right) cut.FindAll("input")[0].KeyDown(key);
        Assert.Equal(0, Moves());
        cut.FindAll("input")[0].KeyDown("ArrowRight");
        Assert.Equal(1, Moves());
    }

    [Fact]
    public void Autosuggest_leaves_Ctrl_Meta_and_Alt_with_Home()
    {
        var cut = RenderComponent<Autosuggest>(p => p
            .Add(x => x.Label, "Fruit")
            .Add(x => x.Suggestions, new AutosuggestSuggestion[] { new("a", "Apple"), new("b", "Banana") }));
        var input = () => cut.Find("input");
        input().KeyDown(new KeyboardEventArgs { Key = "ArrowDown", CtrlKey = true });
        input().KeyDown(new KeyboardEventArgs { Key = "ArrowDown", MetaKey = true });
        Assert.Equal("false", input().GetAttribute("aria-expanded"));
        input().KeyDown("ArrowDown");
        input().KeyDown("ArrowDown");
        var second = input().GetAttribute("aria-activedescendant");
        input().KeyDown(new KeyboardEventArgs { Key = "Home", AltKey = true });
        Assert.Equal(second, input().GetAttribute("aria-activedescendant"));
        input().KeyDown("Home");
        Assert.NotEqual(second, input().GetAttribute("aria-activedescendant"));
    }
}
