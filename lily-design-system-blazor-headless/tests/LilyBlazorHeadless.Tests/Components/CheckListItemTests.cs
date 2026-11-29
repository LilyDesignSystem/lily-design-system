using Bunit;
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
}
