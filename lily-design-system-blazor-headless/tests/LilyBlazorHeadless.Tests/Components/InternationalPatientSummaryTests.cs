using Bunit;
using LilyBlazorHeadless.Components;
using Xunit;

namespace LilyBlazorHeadless.Tests.Components;

public class InternationalPatientSummaryTests : TestContext
{
    private static readonly Dictionary<string, string> Headings = new()
    {
        ["medications"] = "Medication summary",
        ["allergies"] = "Allergies and intolerances",
        ["problems"] = "Problem list",
    };

    private IRenderedComponent<InternationalPatientSummary> Render(IReadOnlyList<IpsSectionEntry> sections, string? contents = null) =>
        RenderComponent<InternationalPatientSummary>(p => p
            .Add(x => x.Label, "Patient summary")
            .Add(x => x.Sections, sections)
            .Add(x => x.RequiredHeadings, Headings)
            .Add(x => x.OmittedLabel, "Section missing from document")
            .Add(x => x.ContentsLabel, contents)
            .Add(x => x.Banner, "<p>Banner</p>")
            .Add(x => x.Details, "<p>Details</p>")
            .AddChildContent("<section class=\"given\">Entries</section>"));

    [Fact]
    public void Only_missing_sections_need_fallback_headings_with_words()
    {
        var headings = new Dictionary<string, string>(Headings) { ["allergies"] = "\u3000", ["problems"] = "  問題  " };
        Assert.Equal("heading", Assert.Throws<IpsSectionsException>(() => IpsSections.Contents([], headings)).Reason);
        var contents = IpsSections.Contents([new("allergies", "0", Id: "mine")], headings, "second");
        Assert.Equal(["mine", "second-medications", "second-problems"], contents.Select(e => e.Id));
        Assert.Equal("  問題  ", contents.Last().Heading);
    }

    [Fact]
    public void Contents_and_heading_targets_follow_a_changed_prefix()
    {
        var cut = Render([], "Contents");
        cut.SetParametersAndRender(p => p.Add(x => x.IdPrefix, "new"));
        var links = cut.FindAll("nav a");
        Assert.Equal(3, links.Count);
        foreach (var link in links)
        {
            var section = cut.Find(link.GetAttribute("href")!);
            Assert.StartsWith("new-", section.Id);
            var heading = cut.Find("#" + section.GetAttribute("aria-labelledby"));
            Assert.Equal(link.TextContent, heading.TextContent);
        }
        Assert.Empty(cut.FindAll("[id^=international-patient-summary-]"));
    }

    [Fact]
    public void Is_an_article_named_by_its_label_with_banner_first_and_details_last()
    {
        var cut = Render([new("medications", "Medication summary"), new("allergies", "Allergies"), new("problems", "Problem list")]);
        var article = cut.Find("article.international-patient-summary");
        Assert.Equal("Patient summary", article.GetAttribute("aria-label"));
        var parts = article.Children.Select(c => c.GetAttribute("class")).ToList();
        Assert.Equal("international-patient-summary-banner", parts.First());
        Assert.Equal("international-patient-summary-details", parts.Last());
        Assert.NotNull(cut.Find(".international-patient-summary-sections .given"));
        Assert.Empty(cut.FindAll("section[data-status=omitted]"));
    }

    // HC-C10
    [Fact]
    public void Adds_each_missing_required_section_in_words_after_the_given_ones()
    {
        var cut = Render([new("problems", "Problem list", "none-known")]);
        var added = cut.FindAll("section[data-status=omitted]");
        Assert.Equal(new[] { "medications", "allergies" }, added.Select(s => s.GetAttribute("data-section")));
        Assert.All(added, s =>
        {
            Assert.Equal("true", s.GetAttribute("data-required"));
            Assert.Contains("Section missing from document", s.TextContent);
        });
        Assert.Equal("48765-2", added[1].GetAttribute("data-code"));
    }

    [Fact]
    public void Contents_follow_the_list_then_the_missing_required_sections_and_only_with_a_label()
    {
        Assert.Empty(Render([]).FindAll("nav"));
        var cut = Render([new("allergies", "Allergies and intolerances"), new("results", "Results", "not-recorded")], "Contents");
        var nav = cut.Find("nav.international-patient-summary-contents");
        Assert.Equal("Contents", nav.GetAttribute("aria-label"));
        var links = nav.QuerySelectorAll("a").ToList();
        Assert.Equal(new[] { "Allergies and intolerances", "Results", "Medication summary", "Problem list" }, links.Select(a => a.TextContent));
        Assert.Equal("#international-patient-summary-results", links[1].GetAttribute("href"));
        Assert.Equal("omitted", links[2].ParentElement!.GetAttribute("data-status"));
    }

    [Fact]
    public void Registry_has_sixteen_sections_three_required()
    {
        Assert.Equal(16, IpsSections.All.Count);
        Assert.Equal(new[] { "medications", "allergies", "problems" }, IpsSections.Required);
        Assert.Equal("104605-1", IpsSections.Code("alerts"));
        Assert.Null(IpsSections.Code("not-a-section"));
    }

    [Theory]
    [InlineData("\t\u3000", "custom", "summary", "key")]
    [InlineData("allergies", "\u00a0", "summary", "id")]
    [InlineData("allergies", "custom", "\u3000", "idPrefix")]
    [InlineData("", null, "summary", "key")]
    [InlineData("allergies", "", "summary", "id")]
    [InlineData("allergies", null, "", "idPrefix")]
    public void An_empty_key_id_or_prefix_is_an_error_never_the_default(string key, string? id, string prefix, string reason)
    {
        var error = Assert.Throws<IpsSectionsException>(() => IpsSections.Id(key, id, prefix));
        Assert.Equal(reason, error.Reason);
        Assert.IsAssignableFrom<ArgumentOutOfRangeException>(error);
        Assert.Equal("international-patient-summary-allergies", IpsSections.Id("allergies"));
    }

    [Fact]
    public void A_missing_required_heading_or_an_unknown_status_is_an_error()
    {
        var missing = Assert.Throws<IpsSectionsException>(() =>
            IpsSections.Contents([new IpsSectionEntry("allergies", "Allergies")], new Dictionary<string, string> { ["medications"] = "Medicines" }));
        Assert.Equal("heading", missing.Reason);
        var status = Assert.Throws<IpsSectionsException>(() =>
            IpsSections.Contents([new IpsSectionEntry("allergies", "Allergies", "")], Headings));
        Assert.Equal("status", status.Reason);
    }

    [Fact]
    public void IdPrefix_gives_the_added_sections_and_the_contents_links_their_own_ids()
    {
        var cut = RenderComponent<InternationalPatientSummary>(p => p
            .Add(x => x.Label, "Second").Add(x => x.IdPrefix, "second")
            .Add(x => x.RequiredHeadings, Headings).Add(x => x.OmittedLabel, "Missing")
            .Add(x => x.ContentsLabel, "Contents"));
        Assert.Equal("omitted", cut.Find("#second-medications").GetAttribute("data-status"));
        Assert.Equal("#second-medications", cut.Find("nav a").GetAttribute("href"));
    }
}
