// A composite input given name (and form) puts it on the control that holds the value, so a form submits what was typed
// (tasks.md P96-T58).
using Bunit;
using LilyBlazorHeadless.Components;
using Xunit;

namespace LilyBlazorHeadless.Tests.Components;

public class CompositeFormTests : TestContext
{
    public CompositeFormTests() => JSInterop.Mode = JSRuntimeMode.Loose;

    private static void Named(AngleSharp.Dom.IElement control)
    {
        Assert.Equal("n", control.GetAttribute("name"));
        Assert.Equal("owner", control.GetAttribute("form"));
    }

    [Fact]
    public void InputWithMask_names_its_input() =>
        Named(RenderComponent<InputWithMask>(p => p.Add(x => x.Mask, "(___)").AddUnmatched("name", "n").AddUnmatched("form", "owner")).Find("input"));

    [Fact]
    public void MentionsInput_names_its_input() =>
        Named(RenderComponent<MentionsInput>(p => p.Add(x => x.Name, "n").Add(x => x.Form, "owner")).Find("input"));

    [Fact]
    public void PasswordInputOrTextInputDiv_names_its_input() =>
        Named(RenderComponent<PasswordInputOrTextInputDiv>(p => p.Add(x => x.ToggleLabel, "Show").Add(x => x.Name, "n").Add(x => x.Form, "owner")).Find("input"));

    [Fact]
    public void TextAreaInputWithCharacterCounter_names_its_textarea() =>
        Named(RenderComponent<TextAreaInputWithCharacterCounter>(p => p.Add(x => x.MaxLength, 200).Add(x => x.CounterTemplate, "{count} / {max}").Add(x => x.Name, "n").Add(x => x.Form, "owner")).Find("textarea"));

    [Fact]
    public void TextInputWithSearch_names_its_input() =>
        Named(RenderComponent<TextInputWithSearch>(p => p.Add(x => x.InputLabel, "Terms").Add(x => x.SearchLabel, "Search").Add(x => x.Name, "n").Add(x => x.Form, "owner")).Find("input"));
}
