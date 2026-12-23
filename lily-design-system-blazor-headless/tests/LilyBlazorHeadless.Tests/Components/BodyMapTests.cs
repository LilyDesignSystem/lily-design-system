using Bunit;
using LilyBlazorHeadless.Components;
using Xunit;

namespace LilyBlazorHeadless.Tests.Components;

public class BodyMapTests : TestContext
{
    private static readonly BodyMapRegion[] Regions = [new("head", "Head"), new("left-arm", "Left arm")];

    public BodyMapTests()
    {
        var module = JSInterop.SetupModule(BodyMap.FormResetModulePath);
        var handle = module.SetupModule("attachRegionReset", _ => true);
        handle.SetupVoid("dispose").SetVoidResult();
    }

    [Fact]
    public async Task External_reset_restores_initial_regions_and_drawing_once()
    {
        var initial = new List<string> { "head" };
        var changes = new List<string>();
        var cut = RenderComponent<BodyMap>(p => p.Add(x => x.Label, "Pain").Add(x => x.Regions, Regions)
            .Add(x => x.Form, "survey").Add(x => x.Name, "sites").Add(x => x.Selected, initial)
            .Add(x => x.SelectedChanged, (IReadOnlyList<string> s) => changes.Add(string.Join(",", s)))
            .Add(x => x.Drawing, (IReadOnlyList<string> selected) => b => b.AddContent(0, string.Join(",", selected))));
        Assert.Equal("survey", cut.Find("fieldset").GetAttribute("form"));
        Assert.All(cut.FindAll("input"), box => Assert.Equal("survey", box.GetAttribute("form")));
        cut.Find("input[value='left-arm']").Change(true);
        initial.Clear();
        await cut.InvokeAsync(() => cut.Instance.OnFormReset());
        await cut.InvokeAsync(() => cut.Instance.OnFormReset());
        Assert.Equal(["head,left-arm", "head"], changes);
        Assert.Equal("head", cut.Find("input[checked]").GetAttribute("value"));
        Assert.Equal("head", cut.Find(".body-map-figure").TextContent);
    }

    [Fact]
    public void Is_a_fieldset_whose_regions_are_checkboxes_and_whose_drawing_gets_the_choice()
    {
        IReadOnlyList<string>? chosen = null;
        var cut = RenderComponent<BodyMap>(p => p
            .Add(x => x.Label, "Where is the pain?").Add(x => x.Regions, Regions).Add(x => x.Name, "sites")
            .Add(x => x.SelectedChanged, (IReadOnlyList<string> s) => chosen = s)
            .Add(x => x.Drawing, (IReadOnlyList<string> selected) => b => b.AddMarkupContent(0, $"<svg data-chosen=\"{string.Join(",", selected)}\"></svg>")));
        Assert.Equal("Where is the pain?", cut.Find("fieldset.body-map legend").TextContent);
        Assert.Equal("true", cut.Find(".body-map-figure").GetAttribute("aria-hidden"));
        var boxes = cut.FindAll("input[type=checkbox]");
        Assert.Equal(2, boxes.Count);
        Assert.Equal("sites", boxes[0].GetAttribute("name"));
        boxes[0].Change(true);
        Assert.Equal(new[] { "head" }, chosen);
        Assert.True(cut.FindAll("input[type=checkbox]")[0].HasAttribute("checked"));
        Assert.Equal("head", cut.Find("svg").GetAttribute("data-chosen"));
        cut.FindAll("input[type=checkbox]")[0].Change(false);
        Assert.Empty(chosen!);
        Assert.False(cut.FindAll("input[type=checkbox]")[0].HasAttribute("checked"));
    }
}
