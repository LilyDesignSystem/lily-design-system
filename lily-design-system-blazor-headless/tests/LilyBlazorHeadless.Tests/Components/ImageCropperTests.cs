using System.Linq;
using Bunit.JSInterop;
using Bunit;
using LilyBlazorHeadless.Components;
using Xunit;

namespace LilyBlazorHeadless.Tests.Components;

public class ImageCropperTests : TestContext
{
    public ImageCropperTests()
    {
        JSInterop.Mode = JSRuntimeMode.Loose;
    }

    [Fact]
    public void Renders_with_kebab_base_class()
    {
        var cut = RenderComponent<ImageCropper>(p => p
            .AddChildContent("body"));
        var root = cut.Find(".image-cropper");
        Assert.NotNull(root);
    }

    [Fact]
    public void Renders_with_application_role()
    {
        var cut = RenderComponent<ImageCropper>(p => p
            .AddChildContent("body"));
        var root = cut.Find(".image-cropper");
        Assert.Equal("application", root.GetAttribute("role"));
    }

    [Fact]
    public void AriaLabel_reflects_Label()
    {
        var cut = RenderComponent<ImageCropper>(p => p
            .AddChildContent("body")
            .Add(x => x.Label, "Crop avatar"));
        var root = cut.Find(".image-cropper");
        Assert.Equal("Crop avatar", root.GetAttribute("aria-label"));
    }

    [Fact]
    public void CssClass_is_appended_to_kebab_base_class()
    {
        var cut = RenderComponent<ImageCropper>(p => p
            .AddChildContent("body")
            .Add(x => x.CssClass, "extra"));
        var root = cut.Find(".image-cropper");
        Assert.Contains("extra", root.GetAttribute("class"));
    }

    [Fact]
    public void AdditionalAttributes_pass_through_to_root()
    {
        var cut = RenderComponent<ImageCropper>(p => p
            .AddChildContent("body")
            .AddUnmatched("data-test", "value"));
        var root = cut.Find(".image-cropper");
        Assert.Equal("value", root.GetAttribute("data-test"));
    }

    // P49-T15: Svelte's crop, the starting rectangle, handed to the keys as options.crop.
    [Fact]
    public void Crop_is_passed_to_the_keys()
    {
        JSInterop.Mode = JSRuntimeMode.Loose;
        var module = JSInterop.SetupModule(_ => true);
        RenderComponent<ImageCropper>(p => p.Add(x => x.Label, "Crop").Add(x => x.Crop, new CropRect(10, 20, 30, 40)).AddChildContent("<img alt=''>"));
        var attach = module.Invocations.Single(i => i.Identifier == "attach");
        Assert.Equal("cropper", attach.Arguments[0]);
        var json = System.Text.Json.JsonSerializer.Serialize(attach.Arguments[2]);
        Assert.Contains("\"crop\"", json);
        Assert.Contains("30", json);
        var none = JSInterop.SetupModule(_ => true);
        RenderComponent<ImageCropper>(p => p.Add(x => x.Label, "Crop").AddChildContent("<img alt=''>"));
    }
}
