using Bunit;
using LilyBlazorHeadless.Components;
using Xunit;

namespace LilyBlazorHeadless.Tests.Components;

public class ProductCardTests : TestContext
{
    [Fact]
    public void Renders_with_kebab_base_class()
    {
        var cut = RenderComponent<ProductCard>(p => p
            .AddChildContent("body"));
        var root = cut.Find(".product-card");
        Assert.NotNull(root);
    }

    [Fact]
    public void CssClass_is_appended_to_kebab_base_class()
    {
        var cut = RenderComponent<ProductCard>(p => p
            .AddChildContent("body")
            .Add(x => x.CssClass, "extra"));
        var root = cut.Find(".product-card");
        Assert.Contains("extra", root.GetAttribute("class"));
    }

    [Fact]
    public void AdditionalAttributes_pass_through_to_root()
    {
        var cut = RenderComponent<ProductCard>(p => p
            .AddChildContent("body")
            .AddUnmatched("data-test", "value"));
        var root = cut.Find(".product-card");
        Assert.Equal("value", root.GetAttribute("data-test"));
    }

    // P49-T15: Svelte's name, price and image.
    [Fact]
    public void Name_price_and_image()
    {
        var cut = RenderComponent<ProductCard>(p => p.Add(x => x.Name, "Kettle").Add(x => x.Price, "£25").Add(x => x.ImageUrl, "/k.png").Add(x => x.ImageAlt, "A kettle"));
        Assert.Equal("Kettle", cut.Find("article.product-card").GetAttribute("aria-label"));
        Assert.Equal("Kettle", cut.Find(".product-card-header > h3.product-card-name").TextContent);
        Assert.Equal("£25", cut.Find(".product-card-price").TextContent);
        Assert.Equal("A kettle", cut.Find(".product-card-image").GetAttribute("alt"));
        var plain = RenderComponent<ProductCard>(p => p.Add(x => x.Name, "Mug").Add(x => x.ImageUrl, "/m.png").Add(x => x.Label, "Item"));
        Assert.Equal("", plain.Find(".product-card-image").GetAttribute("alt"));
        Assert.Equal("Item", plain.Find("article").GetAttribute("aria-label"));
        Assert.Empty(RenderComponent<ProductCard>(p => p.Add(x => x.Name, "Mug")).FindAll(".product-card-image"));
        Assert.Empty(RenderComponent<ProductCard>(p => p.AddChildContent("x")).FindAll(".product-card-header"));
    }
}
