using LilyDesignSystem.Maui.Core;
using Microsoft.Maui.Controls;

namespace LilyDesignSystem.Maui.Tests;

public class InternationalPatientSummaryTests
{
    [Fact]
    public void NarrativeFollowsItsSectionAndReattachesWithoutRepeatingStyleClasses()
    {
        var text = new Label { Text = "Details", StyleClass = ["custom"] };
        var section = new InternationalPatientSummarySection
        {
            Section = "allergies",
            Heading = "Allergies",
            NarrativeLabel = "More",
            Narrative = text
        };
        var disclosure = section.Children.OfType<Disclosure>().Single();
        disclosure.IsOpen = true;
        section.Heading = "Allergies and intolerances";
        Assert.True(text.IsVisible);
        section.Section = "medications";
        Assert.False(disclosure.IsOpen);
        Assert.False(text.IsVisible);
        disclosure.IsOpen = true;
        section.Narrative = null;
        Assert.False(disclosure.IsVisible);
        section.Narrative = text;
        Assert.False(text.IsVisible);
        Assert.Equal(new[] { "custom", "details-content" }, text.StyleClass);
        disclosure.OpenLabel = "   ";
        disclosure.IsOpen = true;
        Assert.Equal("More", disclosure.Toggle.Text);
    }

    private static readonly Dictionary<string, string> Required = new()
    {
        ["medications"] = "Medication summary",
        ["allergies"] = "Allergies and intolerances",
        ["problems"] = "Problems",
    };

    private static Label StatusLine(InternationalPatientSummarySection s) => (Label)s.Children[1];

    [Fact]
    public void EditingASectionChangesItsContentsEntryAndDisconnectsOldButtons()
    {
        var summary = new InternationalPatientSummary { Label = "Summary", RequiredHeadings = Required, OmittedLabel = "Missing", ContentsLabel = "Contents" };
        var section = new InternationalPatientSummarySection { Section = "allergies", Heading = "Allergies" };
        summary.Sections.Add(section);
        var nav = (VerticalStackLayout)summary.Children[1];
        var old = nav.Children.OfType<Button>().First();
        string? selected = null;
        summary.SectionSelected += (_, key) => selected = key;

        section.Section = "results";
        section.Heading = "検査";
        section.Status = "unavailable";
        Assert.Equal(["results", "medications", "allergies", "problems"], summary.Contents.Select(c => c.Key));
        Assert.Equal("unavailable", summary.Contents[0].Status);
        old.SendClicked();
        Assert.Null(selected);
        var current = nav.Children.OfType<Button>().First();
        Assert.Equal("検査", current.Text);
        current.SendClicked();
        Assert.Equal("results", selected);

        summary.Sections.Remove(section);
        var remaining = nav.Children.OfType<Button>().First();
        section.Heading = "Detached";
        Assert.Same(remaining, nav.Children.OfType<Button>().First());
        selected = null;
        current.SendClicked();
        Assert.Null(selected);
        summary.ContentsLabel = "\u3000";
        Assert.False(nav.IsVisible);
        Assert.Empty(nav.Children);
        remaining.SendClicked();
        Assert.Null(selected);
        summary.ContentsLabel = null;
        Assert.Empty(nav.Children);
    }

    [Fact]
    public void SuppliedSectionsDoNotNeedFallbackHeadingsToAddTheOthers()
    {
        var summary = new InternationalPatientSummary
        {
            Label = "Summary",
            OmittedLabel = "Missing",
            RequiredHeadings = new Dictionary<string, string>(Required) { ["allergies"] = "\u3000" },
        };
        summary.Sections.Add(new InternationalPatientSummarySection { Section = "allergies", Heading = "Allergies" });
        Assert.Equal(["medications", "problems"], summary.Contents.Where(c => c.Added).Select(c => c.Key));
        Assert.Equal("heading", Assert.Throws<IpsSectionsException>(() => IpsSections.Contents([], summary.RequiredHeadings!)).Reason);
    }

    [Fact]
    public void WarningsRequireWordsForHeadingsAndLabels()
    {
        const string blank = "\t\u3000";
        var headings = new Dictionary<string, string>(Required) { ["allergies"] = blank };
        Assert.Equal(3, IpsRules.SummaryWarnings(blank, blank, headings).Count);
        Assert.Equal(3, IpsRules.SectionWarnings(blank, "omitted", blank, IpsStatusPlacement.Heading, true, blank).Count);
    }

    [Fact]
    public void ASectionHasALevelTwoHeadingAndItsStatusInWords()
    {
        var section = new InternationalPatientSummarySection { Section = "problems", Heading = "Problems", Status = "not-recorded", StatusLabel = "Not recorded" };
        Assert.Equal(SemanticHeadingLevel.Level2, SemanticProperties.GetHeadingLevel((Label)section.Children[0]));
        Assert.True(StatusLine(section).IsVisible);
        Assert.Equal("Not recorded", StatusLine(section).Text);
        section.StatusPlacement = IpsStatusPlacement.List;
        Assert.False(StatusLine(section).IsVisible);
    }

    // HC-C17: the status follows the current record list.
    [Fact]
    public void ASectionNeverSaysNoneKnownAboveAListThatHoldsAnEntry()
    {
        var list = new AllergyRecordList { Status = RecordListStatus.NoneKnown, StatusLabel = "No known allergies", ConflictLabel = "Allergies conflict" };
        var section = new InternationalPatientSummarySection
        {
            Section = "allergies",
            Heading = "Allergies and intolerances",
            Status = "none-known",
            StatusLabel = "No known allergies",
            Body = list,
        };
        Assert.True(StatusLine(section).IsVisible);
        list.Items.Add(new AllergyRecordListItem { Words = new AllergyWords("Penicillin") });
        Assert.False(StatusLine(section).IsVisible);
        Assert.True(list.IsConflict);
    }

    // HC-C10: a missing required section is named in the contents and shown as omitted.
    [Fact]
    public void TheSummaryAddsAMissingRequiredSectionInWords_AndListsItInTheContents()
    {
        var summary = new InternationalPatientSummary
        {
            Label = "Patient summary",
            RequiredHeadings = Required,
            OmittedLabel = "Section missing from document",
            ContentsLabel = "Contents",
        };
        summary.Sections.Add(new InternationalPatientSummarySection { Section = "allergies", Heading = "Allergies and intolerances" });
        summary.Sections.Add(new InternationalPatientSummarySection { Section = "medications", Heading = "Medication summary" });
        Assert.Equal(["allergies", "medications", "problems"], summary.Contents.Select(c => c.Key));
        Assert.True(summary.Contents.Single(c => c.Key == "problems").Added);
        var added = ((VerticalStackLayout)summary.Children[3]).Children.OfType<InternationalPatientSummarySection>().Single();
        Assert.Equal("omitted", added.Status);
        Assert.Equal("Section missing from document", StatusLine(added).Text);
        Assert.Equal("Patient summary", SemanticProperties.GetDescription(summary));
    }

    [Fact]
    public void AContentsEntryRaisesItsKey_AndWithoutALabelThereAreNoContents()
    {
        var summary = new InternationalPatientSummary { Label = "Patient summary", RequiredHeadings = Required, OmittedLabel = "Missing", ContentsLabel = "Contents" };
        string? chosen = null;
        summary.SectionSelected += (_, key) => chosen = key;
        var contents = (VerticalStackLayout)summary.Children[1];
        var first = contents.Children.OfType<Button>().First();
        first.SendClicked();
        Assert.Equal("medications", chosen);
        summary.ContentsLabel = null;
        Assert.False(contents.IsVisible);
        chosen = null;
        first.SendClicked();
        Assert.Null(chosen);
        summary.ContentsLabel = "Contents";
        contents.Children.OfType<Button>().Last().SendClicked();
        Assert.Equal(summary.Contents.Last().Key, chosen);
    }

    [Fact]
    public void SummaryAndSectionWarnings()
    {
        Assert.Contains(IpsRules.SummaryWarnings("", "", new Dictionary<string, string>()), w => w.Contains("RequiredHeadings needs allergies"));
        Assert.Contains(IpsRules.SectionWarnings("", "bogus", null, IpsStatusPlacement.Heading, true, null), w => w.Contains("no status bogus"));
    }
}
