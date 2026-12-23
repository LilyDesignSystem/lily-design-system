using Bunit;
using LilyBlazorHeadless.Components;
using Xunit;

namespace LilyBlazorHeadless.Tests.Components;

public class NumericRatingScalePickerTests : TestContext
{
    public NumericRatingScalePickerTests()
    {
        var module = JSInterop.SetupModule(NumericRatingScalePicker.FormResetModulePath);
        var handle = module.SetupModule("attachRatingReset", _ => true);
        handle.SetupVoid("dispose").SetVoidResult();
    }

    [Fact]
    public async Task An_external_form_resets_the_chosen_rating_without_repeating_notifications()
    {
        var changes = new List<string>();
        var cut = RenderComponent<NumericRatingScalePicker>(p => p.Add(x => x.Label, "Score")
            .Add(x => x.Form, "survey").Add(x => x.Value, "4")
            .Add(x => x.ValueChanged, (string v) => changes.Add(v)));
        Assert.Equal("survey", cut.Find("fieldset").GetAttribute("form"));
        Assert.All(cut.FindAll("input"), radio => Assert.Equal("survey", radio.GetAttribute("form")));
        cut.Find("input[value='0']").Change("0");
        await cut.InvokeAsync(() => cut.Instance.OnFormReset());
        await cut.InvokeAsync(() => cut.Instance.OnFormReset());
        Assert.Equal(["0", "4"], changes);
        Assert.Equal("4", cut.Find("input[checked]").GetAttribute("value"));
    }

    [Fact]
    public void One_point_has_both_descriptions()
    {
        var cut = RenderComponent<NumericRatingScalePicker>(p => p.Add(x => x.Label, "Score")
            .Add(x => x.Min, 0).Add(x => x.Max, 0).Add(x => x.MinLabel, "Low").Add(x => x.MaxLabel, "High"));
        var ids = cut.Find("input").GetAttribute("aria-describedby")!.Split(' ');
        Assert.Equal(["Low", "High"], ids.Select(id => cut.Find("#" + id).TextContent));
    }

    [Fact]
    public void Is_a_fieldset_with_a_legend_radios_and_described_ends()
    {
        var cut = RenderComponent<NumericRatingScalePicker>(p => p
            .Add(x => x.Label, "How bad is your pain now?").Add(x => x.MinLabel, "No pain").Add(x => x.MaxLabel, "Worst pain imaginable"));
        Assert.Equal("How bad is your pain now?", cut.Find("fieldset legend").TextContent);
        var radios = cut.FindAll("input[type=radio]");
        Assert.Equal(11, radios.Count);
        Assert.Equal("No pain", cut.Find($"#{radios[0].GetAttribute("aria-describedby")}").TextContent);
        Assert.Equal("Worst pain imaginable", cut.Find($"#{radios[10].GetAttribute("aria-describedby")}").TextContent);
        Assert.Null(radios[5].GetAttribute("aria-describedby"));
    }

    [Fact]
    public void Choosing_a_radio_reports_the_value()
    {
        string? chosen = null;
        var cut = RenderComponent<NumericRatingScalePicker>(p => p
            .Add(x => x.Label, "Pain").Add(x => x.Min, 1).Add(x => x.Max, 5)
            .Add(x => x.ValueChanged, (string v) => chosen = v));
        Assert.Equal(5, cut.FindAll("input[type=radio]").Count);
        cut.FindAll("input[type=radio]")[3].Change("4");
        Assert.Equal("4", chosen);
    }
}
