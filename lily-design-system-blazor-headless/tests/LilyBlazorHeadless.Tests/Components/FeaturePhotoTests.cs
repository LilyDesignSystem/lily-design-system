using Bunit;
using LilyBlazorHeadless.Components;
using Xunit;

namespace LilyBlazorHeadless.Tests.Components;

public class FeaturePhotoTests : TestContext
{
    [Fact]
    public void Renders_with_kebab_base_class()
    {
        var cut = RenderComponent<FeaturePhoto>(p => p
            .AddChildContent("body"));
        var root = cut.Find(".feature-photo");
        Assert.NotNull(root);
    }

    [Fact]
    public void CssClass_is_appended_to_kebab_base_class()
    {
        var cut = RenderComponent<FeaturePhoto>(p => p
            .AddChildContent("body")
            .Add(x => x.CssClass, "extra"));
        var root = cut.Find(".feature-photo");
        Assert.Contains("extra", root.GetAttribute("class"));
    }

    [Fact]
    public void AdditionalAttributes_pass_through_to_root()
    {
        var cut = RenderComponent<FeaturePhoto>(p => p
            .AddChildContent("body")
            .AddUnmatched("data-test", "value"));
        var root = cut.Find(".feature-photo");
        Assert.Equal("value", root.GetAttribute("data-test"));
    }

    // P49-T15: Svelte's src, alt, loading, size, caption and credit.
    [Fact]
    public void Image_caption_and_credit()
    {
        var cut = RenderComponent<FeaturePhoto>(p => p.Add(x => x.Src, "/p.jpg").Add(x => x.Alt, "Harbour").Add(x => x.Width, 800).Add(x => x.Height, 600)
            .Add(x => x.Caption, b => b.AddContent(0, "Dawn")).Add(x => x.Credit, b => b.AddContent(0, "Photo: A. Rahman")));
        var img = cut.Find("figure.feature-photo > img.feature-photo-image");
        Assert.Equal("Harbour", img.GetAttribute("alt"));
        Assert.Equal("lazy", img.GetAttribute("loading"));
        Assert.Equal("800", img.GetAttribute("width"));
        Assert.Equal("Dawn", cut.Find(".feature-photo-caption > .feature-photo-caption-text").TextContent);
        Assert.Equal("Photo: A. Rahman", cut.Find(".feature-photo-credit").TextContent);
        var credit = RenderComponent<FeaturePhoto>(p => p.Add(x => x.Src, "/p.jpg").Add(x => x.Credit, b => b.AddContent(0, "c")).Add(x => x.Label, "Photo"));
        Assert.Empty(credit.FindAll(".feature-photo-caption-text"));
        Assert.Equal("Photo", credit.Find("figure").GetAttribute("aria-label"));
        var bare = RenderComponent<FeaturePhoto>(p => p.Add(x => x.Src, "/p.jpg").Add(x => x.Caption, b => b.AddContent(0, "d")));
        Assert.Empty(bare.FindAll(".feature-photo-credit"));
        Assert.Empty(RenderComponent<FeaturePhoto>(p => p.Add(x => x.Src, "/p.jpg")).FindAll("figcaption"));
        Assert.Empty(RenderComponent<FeaturePhoto>(p => p.AddChildContent("x")).FindAll("img"));
    }
}
