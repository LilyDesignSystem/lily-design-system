using System.Linq;
using Bunit;
using LilyBlazorHeadless.Components;
using Xunit;

namespace LilyBlazorHeadless.Tests.Components;

public class TransferListTests : TestContext
{
    public TransferListTests()
    {
        var module = JSInterop.SetupModule(TransferList.ModulePath);
        module.SetupModule("attach", _ => true);
    }

    [Fact]
    public void Attaches_the_focus_module_to_the_group()
    {
        // P75-T6: TransferList.razor.js keeps focus on a move button with work left, else follows the items (tests/js).
        RenderComponent<TransferList>(p => p.Add(x => x.Label, "Roles"));
        Assert.Contains(JSInterop.Invocations, i => i.Identifier == "import" && (string?)i.Arguments[0] == TransferList.ModulePath);
        Assert.Contains(JSInterop.Invocations, i => i.Identifier == "attach");
    }

    [Fact]
    public void Renders_with_kebab_base_class()
    {
        var cut = RenderComponent<TransferList>(p => p
            .AddChildContent("body"));
        var root = cut.Find(".transfer-list");
        Assert.NotNull(root);
    }

    [Fact]
    public void CssClass_is_appended_to_kebab_base_class()
    {
        var cut = RenderComponent<TransferList>(p => p
            .AddChildContent("body")
            .Add(x => x.CssClass, "extra"));
        var root = cut.Find(".transfer-list");
        Assert.Contains("extra", root.GetAttribute("class"));
    }

    [Fact]
    public void AdditionalAttributes_pass_through_to_root()
    {
        var cut = RenderComponent<TransferList>(p => p
            .AddChildContent("body")
            .AddUnmatched("data-test", "value"));
        var root = cut.Find(".transfer-list");
        Assert.Equal("value", root.GetAttribute("data-test"));
    }

    // P49-T15: Svelte's source, target, actions and their labels.
    [Fact]
    public void Source_actions_and_target_in_order()
    {
        var cut = RenderComponent<TransferList>(p => p.Add(x => x.Label, "Choose fields")
            .Add(x => x.SourceLabel, "Available").Add(x => x.TargetLabel, "Chosen")
            .Add(x => x.Source, b => b.AddMarkupContent(0, "<ul><li>Age</li></ul>"))
            .Add(x => x.Actions, b => b.AddMarkupContent(0, "<button type='button'>Add</button>"))
            .Add(x => x.Target, b => b.AddMarkupContent(0, "<ul></ul>")));
        var root = cut.Find(".transfer-list");
        Assert.Equal(new[] { "transfer-list-source", "transfer-list-actions", "transfer-list-target" }, root.Children.Select(c => c.ClassName).ToArray());
        Assert.Equal("Available", cut.Find(".transfer-list-source").GetAttribute("aria-label"));
        Assert.Equal("Chosen", cut.Find(".transfer-list-target").GetAttribute("aria-label"));
    }

    [Fact]
    public void No_actions_and_no_parts()
    {
        var two = RenderComponent<TransferList>(p => p.Add(x => x.Label, "x").Add(x => x.Target, b => b.AddContent(0, "t")));
        Assert.Empty(two.FindAll(".transfer-list-actions"));
        Assert.NotNull(two.Find(".transfer-list-source"));
        Assert.Empty(RenderComponent<TransferList>(p => p.Add(x => x.Label, "x").AddChildContent("y")).FindAll("section"));
    }
}
