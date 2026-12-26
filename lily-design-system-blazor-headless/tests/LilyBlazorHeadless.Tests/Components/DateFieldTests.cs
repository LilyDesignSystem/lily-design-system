using Bunit;
using LilyBlazorHeadless.Components;
using Xunit;

namespace LilyBlazorHeadless.Tests.Components;

public class DateFieldTests : TestContext
{
    public DateFieldTests() => JSInterop.Mode = JSRuntimeMode.Loose;

    private IRenderedComponent<DateField> Make(Action<ComponentParameterCollectionBuilder<DateField>>? more = null) =>
        RenderComponent<DateField>(p =>
        {
            p.Add(x => x.Label, "Date of birth").Add(x => x.DayLabel, "Day").Add(x => x.MonthLabel, "Month").Add(x => x.YearLabel, "Year");
            more?.Invoke(p);
        });

    private static string[] Parts(IRenderedComponent<DateField> cut) =>
        cut.FindAll("input").Select(i => i.GetAttribute("class") ?? "").ToArray();

    [Fact]
    public void A_disabled_date_ignores_late_input_and_preserves_its_previous_parts()
    {
        var changes = new List<string>();
        var cut = Make(p => p.Add(x => x.Value, "2024-02-29").Add(x => x.ValueChanged, changes.Add));
        cut.SetParametersAndRender(p => p.Add(x => x.Disabled, true));
        cut.Find(".date-field-day").Input("05");
        Assert.Empty(changes);
        Assert.Equal("2024-02-29", cut.Instance.Value);
        cut.SetParametersAndRender(p => p.Add(x => x.Disabled, false));
        cut.Find(".date-field-month").Input("03");
        Assert.Equal(new[] { "2024-03-29" }, changes);
    }

    [Fact]
    public void Parent_updates_keep_partial_edits_until_a_new_date_is_supplied()
    {
        var cut = Make();
        cut.Find(".date-field-day").Input("5");
        cut.SetParametersAndRender(p => p.Add(x => x.Value, "").Add(x => x.Error, "Complete the date"));
        Assert.Equal("5", cut.Find(".date-field-day").GetAttribute("value"));

        cut.SetParametersAndRender(p => p.Add(x => x.Value, "2000-02-29"));
        Assert.Equal("29", cut.Find(".date-field-day").GetAttribute("value"));
        Assert.Equal("02", cut.Find(".date-field-month").GetAttribute("value"));
        Assert.Equal("2000", cut.Find(".date-field-year").GetAttribute("value"));
    }

    [Fact]
    public void Changing_precision_clears_incompatible_parts_and_keeps_the_external_form()
    {
        var cut = Make(p => p.Add(x => x.Form, "profile").Add(x => x.Name, "dob"));
        cut.Find(".date-field-year").Input("2000");
        cut.SetParametersAndRender(p => p.Add(x => x.Precision, "month"));
        Assert.Empty(cut.FindAll(".date-field-day"));
        Assert.Equal("", cut.Find(".date-field-year").GetAttribute("value"));
        Assert.All(cut.FindAll("input"), input => Assert.Equal("profile", input.GetAttribute("form")));
        cut.SetParametersAndRender(p => p.Add(x => x.Precision, "year").Add(x => x.Value, "1999"));
        var year = Assert.Single(cut.FindAll("input"));
        Assert.Equal("dob-year", year.GetAttribute("name"));
        Assert.Equal("1999", year.GetAttribute("value"));
        Assert.Equal("profile", year.GetAttribute("form"));
    }

    [Fact]
    public void Renders_with_kebab_base_class() => Assert.NotNull(Make().Find("fieldset.date-field"));

    [Fact]
    public void CssClass_is_appended_to_kebab_base_class() =>
        Assert.Contains("extra", Make(p => p.Add(x => x.CssClass, "extra")).Find("fieldset.date-field").GetAttribute("class"));

    [Fact]
    public void AdditionalAttributes_pass_through_to_root() =>
        Assert.Equal("value", Make(p => p.AddUnmatched("data-test", "value")).Find("fieldset.date-field").GetAttribute("data-test"));

    [Fact]
    public void The_legend_names_the_group_and_each_part_has_a_label()
    {
        var cut = Make(p => p.Add(x => x.Id, "dob"));
        Assert.Equal("Date of birth", cut.Find("legend").TextContent);
        Assert.Equal("Day", cut.Find("label[for=dob-day]").TextContent);
        Assert.Equal("numeric", cut.Find("#dob-day").GetAttribute("inputmode"));
        Assert.Equal("text", cut.Find("#dob-day").GetAttribute("type"));
    }

    [Fact]
    public void Parts_are_in_ISO_order_by_default_and_in_the_order_asked_for()
    {
        Assert.Equal(new[] { "date-field-year", "date-field-month", "date-field-day" }, Parts(Make()));
        Assert.Equal(new[] { "date-field-day", "date-field-month", "date-field-year" }, Parts(Make(p => p.Add(x => x.Order, "dmy"))));
    }

    [Fact]
    public void Value_fills_the_parts_and_name_names_them()
    {
        var cut = Make(p => p.Add(x => x.Value, "2007-03-27").Add(x => x.Name, "dob"));
        Assert.Equal("27", cut.Find(".date-field-day").GetAttribute("value"));
        Assert.Equal("dob-day", cut.Find(".date-field-day").GetAttribute("name"));
        Assert.Equal("2007", cut.Find(".date-field-year").GetAttribute("value"));
    }

    [Fact]
    public void Binds_YYYY_MM_DD_once_every_part_is_filled()
    {
        string? seen = null;
        var cut = Make(p => p.Add(x => x.ValueChanged, (string v) => seen = v));
        cut.Find(".date-field-day").Input("5");
        cut.Find(".date-field-month").Input("9");
        Assert.Equal("", seen);
        cut.Find(".date-field-year").Input("1990");
        Assert.Equal("1990-09-05", seen);
    }

    [Fact]
    public void Description_and_error_are_linked_from_the_fieldset()
    {
        var cut = Make(p => p.Add(x => x.Id, "d").Add(x => x.Description, "Help").Add(x => x.Error, "Bad"));
        Assert.Equal("d-desc d-error", cut.Find("fieldset").GetAttribute("aria-describedby"));
        Assert.Equal("true", cut.Find(".date-field-day").GetAttribute("aria-invalid"));
        Assert.Equal("alert", cut.Find("#d-error").GetAttribute("role"));
    }

    [Fact]
    public void With_neither_nothing_is_linked_and_there_is_no_alert()
    {
        var cut = Make();
        Assert.False(cut.Find("fieldset").HasAttribute("aria-describedby"));
        Assert.False(cut.Find(".date-field-day").HasAttribute("aria-invalid"));
        Assert.Empty(cut.FindAll("[role=alert]"));
    }

    [Fact]
    public void Autocomplete_bday_marks_the_parts() =>
        Assert.Equal("bday-month", Make(p => p.Add(x => x.Autocomplete, "bday")).Find(".date-field-month").GetAttribute("autocomplete"));

    [Fact]
    public void Precision_month_asks_for_month_and_year_only_with_no_invented_day()
    {
        string? value = null;
        var cut = Make(p => p.Add(x => x.Precision, "month").Add(x => x.ValueChanged, v => value = v));
        Assert.Equal(new[] { "date-field-year", "date-field-month" }, Parts(cut));
        Assert.Equal("month", cut.Find("fieldset").GetAttribute("data-precision"));
        cut.Find(".date-field-month").Input("3");
        cut.Find(".date-field-year").Input("2019");
        Assert.Equal("2019-03", value);
    }

    [Fact]
    public void Precision_year_asks_for_the_year_alone_and_fills_from_a_year_value()
    {
        string? value = null;
        var cut = Make(p => p.Add(x => x.Precision, "year").Add(x => x.Value, "2018").Add(x => x.ValueChanged, v => value = v));
        Assert.Equal(new[] { "date-field-year" }, Parts(cut));
        Assert.Equal("2018", cut.Find(".date-field-year").GetAttribute("value"));
        cut.Find(".date-field-year").Input("2019");
        Assert.Equal("2019", value);
    }

    [Fact]
    public void Null_or_mismatched_precision_value_and_null_input_clear_parts()
    {
        // Value with wrong precision (month for day precision) -> empty parts
        var mismatch = Make(p => p.Add(x => x.Value, "2024-05"));
        Assert.Equal("", mismatch.Find(".date-field-year").GetAttribute("value"));
        Assert.Equal("", mismatch.Find(".date-field-month").GetAttribute("value"));
        Assert.Equal("", mismatch.Find(".date-field-day").GetAttribute("value"));

        // Null Value -> Split(null, ...)
        var withNull = Make(p => p.Add(x => x.Value, null!));
        Assert.Equal("", withNull.Find(".date-field-year").GetAttribute("value"));

        // Null input event value -> treated as ""
        string? reported = "init";
        var cut = Make(p => p.Add(x => x.Value, "2024-05-06").Add(x => x.ValueChanged, v => reported = v));
        cut.Find(".date-field-year").TriggerEvent("oninput", new Microsoft.AspNetCore.Components.ChangeEventArgs { Value = null });
        Assert.Equal("", reported);
    }

    [Theory]
    [InlineData("year", "10000")]
    [InlineData("month", "002")]
    [InlineData("day", "029")]
    [InlineData("day", "٢٩")]
    [InlineData("day", "2\n")]
    public void MalformedEditsClearTheBoundDateAndCanBeCorrected(string part, string text)
    {
        string? reported = null;
        var cut = Make(p => p.Add(x => x.Value, "2024-02-29").Add(x => x.ValueChanged, v => reported = v));
        cut.Find(".date-field-" + part).Input(text);
        Assert.Equal("", reported);
        cut.Find(".date-field-" + part).Input("1");
        Assert.Equal(part switch { "year" => "0001-02-29", "month" => "2024-01-29", _ => "2024-02-01" }, reported);
    }

    [Theory]
    [InlineData("2024-02-٢٩")]
    [InlineData("2024-02-29\n")]
    [InlineData("2024-002-29")]
    public void MalformedInitialDatesLeaveAllPartsEmpty(string value)
    {
        var cut = Make(p => p.Add(x => x.Value, value));
        Assert.All(cut.FindAll("input"), input => Assert.Equal("", input.GetAttribute("value")));
    }
}
