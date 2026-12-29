using AngleSharp.Dom;
using Bunit;
using LilyBlazorHeadless.Components;
using Microsoft.AspNetCore.Components;
using Microsoft.JSInterop;
using Xunit;

namespace LilyBlazorHeadless.Tests.Components;

// A caller's aria-* attributes belong to the control that takes focus, not to the wrapper (shared/composite-aria.ts).
public class CallerFieldAttributesTests : BunitContext
{
    public CallerFieldAttributesTests() => JSInterop.Mode = JSRuntimeMode.Loose;

    public static TheoryData<string> Names => new()
    {
        "Autosuggest",
        "Cascader",
        "Combobox",
        "Editable",
        "InputWithMask",
        "MentionsInput",
        "MultiSelectWithExtras",
        "PasswordInputOrTextInputDiv",
        "SelectWithExtras",
        "TextAreaInputWithCharacterCounter",
        "TreeSelect",
    };

    private static readonly (string, object)[] Field =
        [("aria-describedby", "hint"), ("aria-invalid", "true"), ("aria-errormessage", "err"), ("data-own", "kept")];

    private Func<string, IElement> Show<T>(params (string Name, object Value)[] parameters) where T : IComponent =>
        Render<T>(builder =>
        {
            foreach (var (name, value) in parameters)
                if (!builder.TryAdd(name, value)) builder.AddUnmatched(name, value);
        }).Find;

    private Func<string, IElement> Named(string name, params (string, object)[] parameters) => name switch
    {
        "Autosuggest" => Show<Autosuggest>(parameters),
        "Cascader" => Show<Cascader>(parameters),
        "Combobox" => Show<Combobox>(parameters),
        "Editable" => Show<Editable>(parameters),
        "InputWithMask" => Show<InputWithMask>(parameters),
        "MentionsInput" => Show<MentionsInput>(parameters),
        "MultiSelectWithExtras" => Show<MultiSelectWithExtras>(parameters),
        "PasswordInputOrTextInputDiv" => Show<PasswordInputOrTextInputDiv>(parameters),
        "SelectWithExtras" => Show<SelectWithExtras>(parameters),
        "TextAreaInputWithCharacterCounter" => Show<TextAreaInputWithCharacterCounter>(parameters),
        "TreeSelect" => Show<TreeSelect>(parameters),
        _ => throw new ArgumentException(name),
    };

    private static IElement Control(Func<string, IElement> cut) => cut("input, textarea, select, button");

    private static string[] Ids(IElement element) => (element.GetAttribute("aria-describedby") ?? "").Split(' ');

    [Theory]
    [MemberData(nameof(Names))]
    public void The_control_takes_the_description_state_and_error(string name)
    {
        var cut = Named(name, [("Label", "Field"), .. Field]);
        var control = Control(cut);
        Assert.Contains("hint", Ids(control));
        // Editable shows a button until it is edited: the description is read there, the error state on the input.
        if (name != "Editable")
        {
            Assert.Equal("true", control.GetAttribute("aria-invalid"));
            Assert.Equal("err", control.GetAttribute("aria-errormessage"));
        }
        var root = cut("div");
        foreach (var attribute in new[] { "aria-describedby", "aria-invalid", "aria-errormessage", "aria-label" })
            Assert.False(root.HasAttribute(attribute), attribute);
        Assert.Equal("kept", root.GetAttribute("data-own"));
    }

    [Theory]
    [MemberData(nameof(Names))]
    public void A_given_aria_label_names_the_control(string name)
    {
        var cut = Named(name, [("aria-label", "Given")]);
        Assert.Contains("Given", Control(cut).GetAttribute("aria-label"));
        Assert.False(cut("div").HasAttribute("aria-label"));
    }

    [Theory]
    [InlineData(true, "true")]
    [InlineData(false, "false")]
    public void A_boolean_invalid_is_written_as_a_word(bool given, string written)
    {
        var cut = Show<SelectWithExtras>(("Label", "Field"), ("aria-invalid", given));
        Assert.Equal(written, cut("select").GetAttribute("aria-invalid"));
    }

    [Fact]
    public void A_wrapper_given_a_role_keeps_its_own_attributes()
    {
        var cut = Show<Combobox>(("Label", "Field"), ("role", "group"), ("aria-label", "Group"), ("aria-describedby", "hint"));
        Assert.Equal("Group", cut("div").GetAttribute("aria-label"));
        Assert.Equal("hint", cut("div").GetAttribute("aria-describedby"));
        Assert.Equal("Field", cut("input").GetAttribute("aria-label"));
    }

    [Fact]
    public void Editable_names_and_describes_its_button_then_hands_the_error_state_to_the_input()
    {
        var cut = Show<Editable>(("Value", "Ada"), ("aria-labelledby", "heading"), ("aria-invalid", "true"),
            ("aria-describedby", "hint"));
        var button = cut("button");
        Assert.Equal($"{button.Id} heading", button.GetAttribute("aria-labelledby"));
        Assert.Equal(["hint"], Ids(button));
        button.Click();
        var input = cut("input");
        Assert.Equal("true", input.GetAttribute("aria-invalid"));
        Assert.Equal(["hint"], Ids(input));
    }
}
