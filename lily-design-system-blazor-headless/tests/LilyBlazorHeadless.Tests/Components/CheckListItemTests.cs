using Bunit;
using Microsoft.AspNetCore.Components;
using LilyBlazorHeadless.Components;
using Xunit;

namespace LilyBlazorHeadless.Tests.Components;

public class CheckListItemTests : TestContext
{
    [Fact]
    public void Renders_with_kebab_base_class()
    {
        var cut = RenderComponent<CheckListItem>(p => p
            .AddChildContent("body"));
        var root = cut.Find(".check-list-item");
        Assert.NotNull(root);
    }

    [Fact]
    public void CssClass_is_appended_to_kebab_base_class()
    {
        var cut = RenderComponent<CheckListItem>(p => p
            .AddChildContent("body")
            .Add(x => x.CssClass, "extra"));
        var root = cut.Find(".check-list-item");
        Assert.Contains("extra", root.GetAttribute("class"));
    }

    [Fact]
    public void AdditionalAttributes_pass_through_to_root()
    {
        var cut = RenderComponent<CheckListItem>(p => p
            .AddChildContent("body")
            .AddUnmatched("data-test", "value"));
        var root = cut.Find(".check-list-item");
        Assert.Equal("value", root.GetAttribute("data-test"));
    }

    // P49-T15: Svelte's checked and disabled, with the checkbox in a label.
    [Fact]
    public void Checked_renders_the_checkbox_in_a_label()
    {
        var cut = RenderComponent<CheckListItem>(p => p.Add(x => x.Checked, true).Add(x => x.Disabled, true).AddChildContent("Bring ID"));
        var input = cut.Find(".check-list-item > label > input[type=checkbox]");
        Assert.True(input.HasAttribute("checked"));
        Assert.True(input.HasAttribute("disabled"));
        Assert.Contains("Bring ID", cut.Find("label").TextContent);
        var open = RenderComponent<CheckListItem>(p => p.Add(x => x.Checked, false).AddChildContent("x")).Find("input");
        Assert.False(open.HasAttribute("checked"));
        Assert.False(open.HasAttribute("disabled"));
        Assert.Empty(RenderComponent<CheckListItem>(p => p.AddChildContent("x")).FindAll("input, label"));
    }

    // P96-T43: the Svelte bind:checked of P96-T30, as @bind-Checked.
    [Fact]
    public void A_tick_raises_CheckedChanged_and_keeps_the_box_ticked()
    {
        bool? seen = null;
        var cut = RenderComponent<CheckListItem>(p => p
            .Add(x => x.Checked, false)
            .Add(x => x.CheckedChanged, (bool? v) => seen = v)
            .AddChildContent("Cardiac care"));
        cut.Find("input").Change(true);
        Assert.True(seen);
        Assert.True(cut.Find("input").HasAttribute("checked"));
        cut.Find("input").Change(false);
        Assert.False(seen);
        Assert.False(cut.Find("input").HasAttribute("checked"));
    }

    [Fact]
    public void Checked_from_the_caller_sets_the_box()
    {
        var cut = RenderComponent<CheckListItem>(p => p.Add(x => x.Checked, true).AddChildContent("Cardiac care"));
        Assert.True(cut.Find("input").HasAttribute("checked"));
        cut.SetParametersAndRender(p => p.Add(x => x.Checked, false));
        Assert.False(cut.Find("input").HasAttribute("checked"));
    }

    [Fact]
    public void Name_and_Value_go_on_the_checkbox()
    {
        var cut = RenderComponent<CheckListItem>(p => p
            .Add(x => x.Checked, true)
            .Add(x => x.Name, "roadmap")
            .Add(x => x.Value, "rm-107")
            .AddChildContent("Eye care"));
        var input = cut.Find("input");
        Assert.Equal("roadmap", input.GetAttribute("name"));
        Assert.Equal("rm-107", input.GetAttribute("value"));
    }

    [Fact]
    public void Description_sits_outside_the_label_and_describes_the_checkbox()
    {
        var cut = RenderComponent<CheckListItem>(p => p
            .Add(x => x.Checked, false)
            .Add(x => x.Description, (RenderFragment)(b => b.AddContent(0, "Owned by the eye team")))
            .AddChildContent("Eye care"));
        var description = cut.Find(".check-list-item > .check-list-item-description");
        Assert.Equal("Owned by the eye team", description.TextContent);
        Assert.False(string.IsNullOrEmpty(description.Id));
        Assert.Equal(description.Id, cut.Find("input").GetAttribute("aria-describedby"));
        Assert.DoesNotContain("Owned", cut.Find("label").TextContent);
    }

    [Fact]
    public void No_description_no_aria_describedby()
    {
        var cut = RenderComponent<CheckListItem>(p => p.Add(x => x.Checked, false).AddChildContent("Eye care"));
        Assert.Empty(cut.FindAll(".check-list-item-description"));
        Assert.False(cut.Find("input").HasAttribute("aria-describedby"));
    }
}
