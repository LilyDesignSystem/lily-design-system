using Bunit;
using LilyBlazorHeadless.Components;
using Xunit;

namespace LilyBlazorHeadless.Tests.Components;

public class QuantityInputDivTests : TestContext
{
    private static readonly QuantityUnit[] TwoUnits =
    [
        new("kg", "kilograms", 0, 300, 0.1m),
        new("[lb_av]", "pounds", 0, 660, 0.1m),
    ];

    private IRenderedComponent<QuantityInputDiv> Make(IReadOnlyList<QuantityUnit> units, Action<ComponentParameterCollectionBuilder<QuantityInputDiv>>? more = null) =>
        RenderComponent<QuantityInputDiv>(p =>
        {
            p.Add(x => x.Label, "Weight").Add(x => x.MagnitudeLabel, "Amount").Add(x => x.UnitLabel, "Unit").Add(x => x.Units, units);
            more?.Invoke(p);
        });

    [Fact]
    public void Disabled_inputs_ignore_queued_edits_to_both_parts()
    {
        var changes = new List<string>();
        var cut = Make(TwoUnits, p => p.Add(x => x.Unit, "kg").Add(x => x.Magnitude, "0")
            .Add(x => x.Disabled, true).Add(x => x.MagnitudeChanged, changes.Add).Add(x => x.UnitChanged, changes.Add));
        cut.Find("input").Input("55");
        cut.Find("select").Change("[lb_av]");
        Assert.Empty(changes);
        Assert.Equal("0", cut.Instance.Magnitude);
        Assert.Equal("kg", cut.Instance.Unit);
    }

    [Fact]
    public void A_missing_selection_must_not_reset_the_unit_to_the_first_choice()
    {
        var changes = new List<string>();
        var cut = Make(TwoUnits, p => p.Add(x => x.Unit, "[lb_av]").Add(x => x.UnitChanged, changes.Add));
        cut.Find("select").Change("");
        Assert.Empty(changes);
        Assert.Equal("[lb_av]", cut.Instance.Unit);
        Assert.Equal("660", cut.Find("input").GetAttribute("max"));
    }

    [Fact]
    public void Fractional_limits_use_html_numbers_regardless_of_the_app_culture()
    {
        var original = System.Globalization.CultureInfo.CurrentCulture;
        try
        {
            System.Globalization.CultureInfo.CurrentCulture = new System.Globalization.CultureInfo("fr-FR");
            var amount = Make([new QuantityUnit("m", "metres", -1.25m, 3.5m, 0.01m)]).Find("input");
            Assert.Equal("-1.25", amount.GetAttribute("min"));
            Assert.Equal("3.5", amount.GetAttribute("max"));
            Assert.Equal("0.01", amount.GetAttribute("step"));
        }
        finally { System.Globalization.CultureInfo.CurrentCulture = original; }
    }

    [Fact]
    public void A_late_change_cannot_select_a_removed_unit()
    {
        var changes = new List<string>();
        var cut = Make(TwoUnits, p => p.Add(x => x.Unit, "kg").Add(x => x.UnitChanged, changes.Add));
        cut.SetParametersAndRender(p => p.Add(x => x.Units, new[] { TwoUnits[0], new QuantityUnit("g", "grams") }));
        cut.Find("select").Change("[lb_av]");
        Assert.Empty(changes);
        Assert.Equal("kg", cut.Instance.Unit);
        Assert.Equal("300", cut.Find("input").GetAttribute("max"));
        cut.Find("select").Change("g");
        Assert.Equal(new[] { "g" }, changes);
        Assert.Null(cut.Find("input").GetAttribute("max"));
    }

    [Theory]
    [InlineData(1)]
    [InlineData(2)]
    public void An_external_form_owns_the_magnitude_and_the_unit(int count)
    {
        var cut = Make(TwoUnits[..count], p => p
            .Add(x => x.Name, "weight")
            .Add(x => x.Form, "measurements"));
        Assert.Equal("measurements", cut.Find("[name=weight-magnitude]").GetAttribute("form"));
        Assert.Equal("measurements", cut.Find("[name=weight-unit]").GetAttribute("form"));
    }

    [Fact]
    public void Replacing_units_and_form_updates_both_fields_without_converting_zero()
    {
        var cut = Make(TwoUnits, p => p.Add(x => x.Form, "first").Add(x => x.Name, "mass")
            .Add(x => x.Magnitude, "0").Add(x => x.Unit, "[lb_av]"));
        cut.SetParametersAndRender(p => p.Add(x => x.Form, "second")
            .Add(x => x.Units, new[] { new QuantityUnit("g", "グラム", 0, 1000, 1) }));
        Assert.Empty(cut.FindAll("select"));
        Assert.Equal("second", cut.Find("[name=mass-unit]").GetAttribute("form"));
        Assert.Equal("second", cut.Find("[name=mass-magnitude]").GetAttribute("form"));
        Assert.Equal("g", cut.Find("[name=mass-unit]").GetAttribute("value"));
        Assert.Equal("0", cut.Find("[name=mass-magnitude]").GetAttribute("value"));
        Assert.Equal("1000", cut.Find("[name=mass-magnitude]").GetAttribute("max"));
        Assert.Equal("グラム", cut.Find("span.quantity-input-div-unit").TextContent);
    }

    [Fact]
    public void Removing_the_selected_unit_keeps_the_selection_and_limits_in_sync()
    {
        var cut = Make(TwoUnits, p => p.Add(x => x.Unit, "[lb_av]").Add(x => x.Magnitude, "70"));
        Assert.Equal("[lb_av]", cut.Find("option[selected]").GetAttribute("value"));
        cut.SetParametersAndRender(p => p.Add(x => x.Units, new[] { TwoUnits[0], new QuantityUnit("g", "grams") }));
        Assert.Equal("kg", cut.Find("select").GetAttribute("value"));
        Assert.Equal("kg", cut.Find("option[selected]").GetAttribute("value"));
        Assert.Equal("300", cut.Find("input").GetAttribute("max"));
        Assert.Equal("70", cut.Find("input").GetAttribute("value"));
    }

    [Fact]
    public void Renders_a_named_group_with_a_labelled_number_and_unit_select()
    {
        var cut = Make(TwoUnits);
        var group = cut.Find("div.quantity-input-div");
        Assert.Equal("group", group.GetAttribute("role"));
        Assert.Equal("Weight", group.GetAttribute("aria-label"));
        Assert.Equal("number", cut.Find(".quantity-input-div-magnitude").GetAttribute("type"));
        Assert.Equal(2, cut.FindAll("select option").Count);
    }

    [Fact]
    public void The_number_takes_the_limits_of_the_unit_chosen_and_keeps_its_value()
    {
        string? unit = null;
        var cut = Make(TwoUnits, p => p.Add(x => x.Magnitude, "70").Add(x => x.UnitChanged, v => unit = v));
        Assert.Equal("300", cut.Find(".quantity-input-div-magnitude").GetAttribute("max"));
        cut.Find("select").Change("[lb_av]");
        Assert.Equal("[lb_av]", unit);
        Assert.Equal("660", cut.Find(".quantity-input-div-magnitude").GetAttribute("max"));
        Assert.Equal("70", cut.Find(".quantity-input-div-magnitude").GetAttribute("value"));
    }

    [Fact]
    public void One_unit_is_text_linked_to_the_number_and_submitted_with_it()
    {
        var cut = Make([TwoUnits[0]], p => p.Add(x => x.Name, "weight"));
        Assert.Empty(cut.FindAll("select"));
        var unit = cut.Find(".quantity-input-div-unit");
        Assert.Equal("SPAN", unit.TagName);
        Assert.Equal(unit.Id, cut.Find(".quantity-input-div-magnitude").GetAttribute("aria-describedby"));
        Assert.Equal("weight-unit", cut.Find("input[type=hidden]").GetAttribute("name"));
    }

    [Fact]
    public void Typing_the_magnitude_reports_it()
    {
        string? reported = null;
        var cut = RenderComponent<QuantityInputDiv>(p => p
            .Add(x => x.Label, "Dose")
            .Add(x => x.MagnitudeLabel, "Amount")
            .Add(x => x.Units, new[] { new QuantityUnit("mg", "mg") })
            .Add(x => x.MagnitudeChanged, v => reported = v));
        cut.Find(".quantity-input-div-magnitude").Input("2.5");
        Assert.Equal("2.5", reported);
        Assert.Equal("2.5", cut.Instance.Magnitude);
    }

    [Fact]
    public void A_consumer_id_names_the_parts()
    {
        var cut = Make(TwoUnits, p => p.Add(x => x.Id, "body-weight"));
        Assert.Equal("body-weight-magnitude", cut.Find(".quantity-input-div-magnitude").Id);
        Assert.Equal("body-weight-unit", cut.Find("select").Id);
        Assert.Equal("body-weight-unit", cut.Find("label[for='body-weight-unit']").GetAttribute("for"));
    }

    [Fact]
    public void Without_a_unit_the_first_unit_is_chosen_and_sets_the_limits()
    {
        var cut = Make(TwoUnits);
        Assert.Equal("kg", cut.Find("select").GetAttribute("value"));
        Assert.Equal("300", cut.Find(".quantity-input-div-magnitude").GetAttribute("max"));
    }

    [Fact]
    public void One_unit_without_a_name_is_shown_as_text_and_not_submitted()
    {
        var cut = Make([TwoUnits[0]]);
        Assert.Equal("kilograms", cut.Find("span.quantity-input-div-unit").TextContent);
        Assert.Empty(cut.FindAll("input[type=hidden]"));
    }

    [Fact]
    public void With_no_units_there_is_no_unit_part()
    {
        var cut = Make([]);
        Assert.Empty(cut.FindAll(".quantity-input-div-unit"));
    }

    [Fact]
    public void Multiple_units_with_name_and_null_event_values_normalize_to_empty()
    {
        string? mag = "initial";
        string? unit = "initial";
        var cut = Make(TwoUnits, p => p
            .Add(x => x.Name, "weight")
            .Add(x => x.MagnitudeChanged, v => mag = v)
            .Add(x => x.UnitChanged, v => unit = v));
        Assert.Equal("weight-unit", cut.Find("select").GetAttribute("name"));
        cut.Find(".quantity-input-div-magnitude").TriggerEvent("oninput", new Microsoft.AspNetCore.Components.ChangeEventArgs { Value = null });
        Assert.Equal("", mag);
        cut.Find("select").TriggerEvent("onchange", new Microsoft.AspNetCore.Components.ChangeEventArgs { Value = null });
        Assert.Equal("", unit);
    }

    // tasks.md P65-T7: a disabled quantity submits neither the number nor the unit.
    [Theory]
    [InlineData(1, false)]
    [InlineData(1, true)]
    [InlineData(2, false)]
    [InlineData(2, true)]
    public void Every_named_field_is_disabled_with_the_group(int units, bool disabled)
    {
        var cut = Make(TwoUnits[..units], p => p.Add(x => x.Name, "weight").Add(x => x.Disabled, disabled));
        var fields = cut.FindAll("[name]");
        Assert.Equal(2, fields.Count);
        Assert.All(fields, field => Assert.Equal(disabled, field.HasAttribute("disabled")));
    }
}
