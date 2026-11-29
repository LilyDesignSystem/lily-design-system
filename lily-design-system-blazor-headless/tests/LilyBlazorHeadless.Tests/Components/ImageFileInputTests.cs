using Bunit;
using LilyBlazorHeadless.Components;
using Xunit;

namespace LilyBlazorHeadless.Tests.Components;

public class ImageFileInputTests : TestContext
{
    [Fact]
    public void Renders_with_kebab_base_class()
    {
        var cut = RenderComponent<ImageFileInput>(p => { });
        var root = cut.Find(".image-file-input");
        Assert.NotNull(root);
    }

    [Fact]
    public void CssClass_is_appended_to_kebab_base_class()
    {
        var cut = RenderComponent<ImageFileInput>(p => p
            .Add(x => x.CssClass, "extra"));
        var root = cut.Find(".image-file-input");
        Assert.Contains("extra", root.GetAttribute("class"));
    }

    [Fact]
    public void AdditionalAttributes_pass_through_to_root()
    {
        var cut = RenderComponent<ImageFileInput>(p => p
            .AddUnmatched("data-test", "value"));
        var root = cut.Find(".image-file-input");
        Assert.Equal("value", root.GetAttribute("data-test"));
    }

    // P49-T15: Svelte's accept.
    [Fact]
    public void Accept_defaults_to_images_and_can_be_set()
    {
        var cut = RenderComponent<ImageFileInput>(p => p.Add(x => x.Label, "Photo"));
        Assert.Equal("image/*", cut.Find(".image-file-input").GetAttribute("accept"));
        cut.SetParametersAndRender(p => p.Add(x => x.Accept, "image/png"));
        Assert.Equal("image/png", cut.Find(".image-file-input").GetAttribute("accept"));
    }
}
