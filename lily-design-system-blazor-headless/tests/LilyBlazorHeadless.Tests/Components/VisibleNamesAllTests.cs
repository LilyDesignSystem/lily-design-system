using System.Reflection;
using Bunit;
using LilyBlazorHeadless.Components;
using Microsoft.AspNetCore.Components;
using Xunit;

namespace LilyBlazorHeadless.Tests.Components;

// Visible names for every input and group (tasks.md P85-T24), the same rules as Svelte's: Label is optional, an empty one
// renders no aria-label, and a <label for>, a heading or a legend names the control instead.
public class VisibleNamesAllTests : TestContext
{
    private static readonly Type[] Roots =
    [
        typeof(AngleSliderRangeInput),
        typeof(ColorInput),
        typeof(ColorRadioInput),
        typeof(CurrencyInput),
        typeof(DateInput),
        typeof(DateTimeLocalInput),
        typeof(EmailInput),
        typeof(EmojiCharacterRadioInput),
        typeof(FileInput),
        typeof(FiveFaceRatingRadioInput),
        typeof(FiveStarRatingRadioInput),
        typeof(IbanInput),
        typeof(ImageFileInput),
        typeof(Input),
        typeof(MeasurementInstanceInput),
        typeof(MeasurementSystemInput),
        typeof(MeasurementUnitInput),
        typeof(MonthInput),
        typeof(MultiSelect),
        typeof(NetPromoterScoreRadioInput),
        typeof(NumberInput),
        typeof(OneTimePasswordInput),
        typeof(PasswordInput),
        typeof(PostalCodeInput),
        typeof(RangeInput),
        typeof(RedAmberGreenRadioInput),
        typeof(RedOrangeYellowGreenBlueRadioInput),
        typeof(SearchInput),
        typeof(Select),
        typeof(Slider),
        typeof(TelInput),
        typeof(TextAreaInput),
        typeof(ThemeSelect),
        typeof(TimeInput),
        typeof(TimePickerInput),
        typeof(UrlInput),
        typeof(WeekInput),
        typeof(CheckboxGroup),
        typeof(ColorRadioGroup),
        typeof(EmojiCharacterRadioGroup),
        typeof(FiveFaceRatingRadioGroup),
        typeof(FiveStarRatingRadioGroup),
        typeof(NetPromoterScoreRadioGroup),
        typeof(RadioGroup),
        typeof(RedAmberGreenRadioGroup),
        typeof(RedOrangeYellowGreenBlueRadioGroup),
    ];

    private static readonly Type[] Controls =
    [
        typeof(Autosuggest),
        typeof(Cascader),
        typeof(Combobox),
        typeof(Editable),
        typeof(InputWithMask),
        typeof(MentionsInput),
        typeof(MultiSelectWithExtras),
        typeof(PasswordInputOrTextInputDiv),
        typeof(SelectWithExtras),
        typeof(TextAreaInputWithCharacterCounter),
        typeof(TreeSelect),
    ];

    private static readonly Type[] Groups =
    [
        typeof(AddressInput),
        typeof(CalendarRangePicker),
        typeof(DateRange),
        typeof(DateTimeNowInput),
        typeof(PinInputDiv),
        typeof(QuantityInputDiv),
        typeof(TagInputDiv),
        typeof(TextInputWithSearch),
    ];

    public static TheoryData<Type> RootData => [.. Roots];
    public static TheoryData<Type> ControlData => [.. Controls];
    public static TheoryData<Type> ListboxData => [.. Controls, typeof(WheelPicker)];
    public static TheoryData<Type> GroupData => [.. Groups];
    public static TheoryData<Type> AllData => [.. Roots, .. Controls, .. Groups, typeof(WheelPicker)];

    public VisibleNamesAllTests() => JSInterop.Mode = JSRuntimeMode.Loose;

    private IRenderedComponent<Microsoft.AspNetCore.Components.IComponent> Show(Type type, params (string Name, object Value)[] parameters) =>
        Render(builder =>
        {
            builder.OpenComponent(0, type);
            foreach (var (name, value) in parameters) builder.AddAttribute(1, name, value);
            builder.CloseComponent();
        });

    [Theory, MemberData(nameof(AllData))]
    public void Label_is_optional(Type type) =>
        Assert.Null(type.GetProperty("Label")!.GetCustomAttribute<EditorRequiredAttribute>());

    [Theory, MemberData(nameof(RootData))]
    public void A_single_input_or_fieldset_group_takes_aria_labelledby(Type type)
    {
        var root = Show(type, ("aria-labelledby", "heading")).Find("[aria-labelledby=heading]");
        Assert.False(root.HasAttribute("aria-label"));
    }

    [Theory, MemberData(nameof(ControlData))]
    public void InputId_goes_on_the_control_inside(Type type)
    {
        var control = Show(type, ("InputId", "field")).Find("#field");
        Assert.NotNull(control.ParentElement);
        Assert.False(control.HasAttribute("aria-label"));
    }

    [Theory, MemberData(nameof(ListboxData))]
    public void LabelledBy_names_the_control_inside(Type type)
    {
        var named = Show(type, ("LabelledBy", "heading")).FindAll("[aria-labelledby~=heading]");
        Assert.NotEmpty(named);
        Assert.All(named, element => Assert.False(element.HasAttribute("aria-label")));
        Assert.All(named, element => Assert.NotNull(element.ParentElement));
    }

    [Theory, MemberData(nameof(GroupData))]
    public void A_group_takes_aria_labelledby(Type type)
    {
        var named = Show(type, ("aria-labelledby", "heading")).FindAll("[aria-labelledby=heading]");
        Assert.NotEmpty(named);
        Assert.All(named, element => Assert.False(element.HasAttribute("aria-label")));
    }

    [Theory, MemberData(nameof(AllData))]
    public void A_label_still_names_it(Type type) =>
        Assert.NotEmpty(Show(type, ("Label", "Ward")).FindAll("[aria-label=Ward]"));

    [Fact]
    public void Editables_button_is_named_by_its_value_then_the_visible_text()
    {
        var button = Show(typeof(Editable), ("Value", "Ward 4"), ("LabelledBy", "heading")).Find("button");
        Assert.Equal($"{button.Id} heading", button.GetAttribute("aria-labelledby"));
        Assert.False(button.HasAttribute("aria-label"));
    }

    [Theory, InlineData(typeof(TagInputDiv)), InlineData(typeof(PinInputDiv))]
    public void The_fields_inside_take_the_groups_name(Type type)
    {
        var fields = Show(type, ("aria-labelledby", "heading")).FindAll("input");
        Assert.NotEmpty(fields);
        Assert.All(fields, field => Assert.Equal("heading", field.GetAttribute("aria-labelledby")));
    }

    [Theory, InlineData(typeof(TagInputDiv)), InlineData(typeof(PinInputDiv))]
    public void With_no_name_at_all_the_fields_render_no_empty_one(Type type) =>
        Assert.All(Show(type).FindAll("input"), field =>
        {
            Assert.False(field.HasAttribute("aria-label"));
            Assert.False(field.HasAttribute("aria-labelledby"));
        });

    [Fact]
    public void Editables_field_is_named_by_the_visible_text_while_editing()
    {
        var field = Show(typeof(Editable), ("Editing", true), ("LabelledBy", "heading"), ("InputId", "field")).Find("#field");
        Assert.Equal("heading", field.GetAttribute("aria-labelledby"));
        Assert.False(field.HasAttribute("aria-label"));
    }
}
