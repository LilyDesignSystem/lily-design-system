using Bunit;
using LilyBlazorHeadless.Components;
using Xunit;

namespace LilyBlazorHeadless.Tests.Components;

public class DownloadButtonTests : TestContext
{
    [Fact]
    public void Renders_with_kebab_base_class()
    {
        var cut = RenderComponent<DownloadButton>(p => p
            .AddChildContent("body"));
        var root = cut.Find(".download-button");
        Assert.NotNull(root);
    }

    [Fact]
    public void CssClass_is_appended_to_kebab_base_class()
    {
        var cut = RenderComponent<DownloadButton>(p => p
            .AddChildContent("body")
            .Add(x => x.CssClass, "extra"));
        var root = cut.Find(".download-button");
        Assert.Contains("extra", root.GetAttribute("class"));
    }

    [Fact]
    public void AdditionalAttributes_pass_through_to_root()
    {
        var cut = RenderComponent<DownloadButton>(p => p
            .AddChildContent("body")
            .AddUnmatched("data-test", "value"));
        var root = cut.Find(".download-button");
        Assert.Equal("value", root.GetAttribute("data-test"));
    }

    // P49-T15: Svelte's download, true for the file's own name or a string to rename it.
    [Fact]
    public void Download_is_the_native_attribute()
    {
        var cut = RenderComponent<DownloadButton>(p => p.Add(x => x.Label, "Report").Add(x => x.Href, "/r.pdf"));
        Assert.False(cut.Find(".download-button").HasAttribute("download"));
        cut.SetParametersAndRender(p => p.Add(x => x.Download, (object)true));
        Assert.True(cut.Find(".download-button").HasAttribute("download"));
        cut.SetParametersAndRender(p => p.Add(x => x.Download, (object)"report-2026.pdf"));
        Assert.Equal("report-2026.pdf", cut.Find(".download-button").GetAttribute("download"));
        cut.SetParametersAndRender(p => p.Add(x => x.Download, (object)false));
        Assert.False(cut.Find(".download-button").HasAttribute("download"));
    }
}
