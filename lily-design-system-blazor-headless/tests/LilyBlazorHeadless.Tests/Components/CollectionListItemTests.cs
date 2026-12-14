using Bunit;
using LilyBlazorHeadless.Components;
using Xunit;

namespace LilyBlazorHeadless.Tests.Components;

public class CollectionListItemTests : TestContext
{
    [Fact]
    public void Renders_with_kebab_base_class()
    {
        var cut = RenderComponent<CollectionListItem>(p => p
            .AddChildContent("body"));
        var root = cut.Find(".collection-list-item");
        Assert.NotNull(root);
    }

    [Fact]
    public void CssClass_is_appended_to_kebab_base_class()
    {
        var cut = RenderComponent<CollectionListItem>(p => p
            .AddChildContent("body")
            .Add(x => x.CssClass, "extra"));
        var root = cut.Find(".collection-list-item");
        Assert.Contains("extra", root.GetAttribute("class"));
    }

    [Fact]
    public void AdditionalAttributes_pass_through_to_root()
    {
        var cut = RenderComponent<CollectionListItem>(p => p
            .AddChildContent("body")
            .AddUnmatched("data-test", "value"));
        var root = cut.Find(".collection-list-item");
        Assert.Equal("value", root.GetAttribute("data-test"));
    }

    // P49-T15: Svelte's heading, href, meta, description and image.
    [Fact]
    public void Parts_render_with_a_heading()
    {
        var cut = RenderComponent<CollectionListItem>(p => p.Add(x => x.Heading, "Guide").Add(x => x.Href, "/g").Add(x => x.Meta, "1 May").Add(x => x.Description, "How to").Add(x => x.ImageUrl, "/g.png"));
        Assert.Equal("/g", cut.Find(".collection-list-item-heading > a").GetAttribute("href"));
        Assert.Equal("1 May", cut.Find(".collection-list-item-meta").TextContent);
        Assert.Equal("How to", cut.Find(".collection-list-item-description").TextContent);
        Assert.Equal("", cut.Find(".collection-list-item-image").GetAttribute("alt"));
        Assert.False(cut.Find("li").HasAttribute("aria-label"));
        var plain = RenderComponent<CollectionListItem>(p => p.Add(x => x.Heading, "Guide").Add(x => x.Label, "Item"));
        Assert.Empty(plain.FindAll(".collection-list-item-heading > a, .collection-list-item-meta, .collection-list-item-description, img"));
        Assert.Equal("Guide", plain.Find(".collection-list-item-heading").TextContent.Trim());
        Assert.Equal("Item", plain.Find("li").GetAttribute("aria-label"));
        Assert.Empty(RenderComponent<CollectionListItem>(p => p.AddChildContent("x")).FindAll("h3"));
    }

    // P83-T1: the whole-item link.
    [Fact]
    public void WholeItemLink_marks_the_heading_link()
    {
        var on = RenderComponent<CollectionListItem>(p => p.Add(x => x.Heading, "Morning").Add(x => x.Href, "/s/1").Add(x => x.WholeItemLink, true));
        Assert.True(on.Find(".collection-list-item-heading > a").HasAttribute("data-lily-item-link"));
        var off = RenderComponent<CollectionListItem>(p => p.Add(x => x.Heading, "Morning").Add(x => x.Href, "/s/1"));
        Assert.False(off.Find(".collection-list-item-heading > a").HasAttribute("data-lily-item-link"));
    }
}
