using LilyDesignSystem.Maui.Core;
using Microsoft.Maui.Controls;

namespace LilyDesignSystem.Maui.Tests;

// Each control's accessibility contract, read from the properties MAUI hands the platform: SemanticProperties (the spoken
// name and heading level) and AutomationProperties (whether a view is a screen-reader stop). Announcements go to a
// RecordingAnnouncer. Tests that replace LilyAnnouncer.Current run one at a time.
[Collection("announcer")]
public class ControlTests
{
    private static bool InTree(BindableObject view) => AutomationProperties.GetIsInAccessibleTree(view) != false;

    [Fact]
    public void AnAlertIsOneStop_HeadingThenMessage_AndCarriesItsHook()
    {
        var alert = new LilyAlert { Heading = "Saved", Message = "Your changes are saved.", Kind = AlertKind.Success };
        Assert.Equal("Saved\nYour changes are saved.", SemanticProperties.GetDescription(alert));
        Assert.Contains("alert", alert.StyleClass!);
        Assert.All(alert.Children.Cast<BindableObject>(), child => Assert.False(InTree(child)));
    }

    [Fact]
    public void AnAlertAnnouncesOnLoadAndOnChange_ButNotWhenOff()
    {
        var spoken = new RecordingAnnouncer();
        LilyAnnouncer.Current = spoken;
        var alert = new LilyAlert { Message = "Upload failed." };
        Assert.Empty(spoken.Spoken); // not on screen yet
        alert.SimulateLoaded();
        alert.Message = "Upload failed again.";
        Assert.Equal(["Upload failed.", "Upload failed again."], spoken.Spoken);

        var quiet = new LilyAlert { Message = "Draft", Politeness = Politeness.Off };
        quiet.SimulateLoaded();
        Assert.Equal(2, spoken.Spoken.Count);
    }

    [Fact]
    public void AnAlertSkipsBlankPiecesOnLoadAndChange()
    {
        var previous = LilyAnnouncer.Current;
        var spoken = new RecordingAnnouncer();
        try
        {
            LilyAnnouncer.Current = spoken;
            var alert = new LilyAlert { Heading = "\t\u00A0", Message = "\u3000" };
            alert.SimulateLoaded();
            Assert.Empty(spoken.Spoken);
            alert.Message = "  تم الحفظ  ";
            Assert.Equal("  تم الحفظ  ", SemanticProperties.GetDescription(alert));
            alert.Message = "\n";
            Assert.Equal(["  تم الحفظ  "], spoken.Spoken);
        }
        finally
        {
            LilyAnnouncer.Current = previous;
        }
    }

    [Fact]
    public void BlankLabelsKeepVisibleNamesWhenControlsChange()
    {
        var badge = new LilyBadge { Text = "三", Label = "  未読  " };
        var tag = new Tag { Text = "新着", Label = "  未読  " };
        var link = new RailLink { Label = "Inbox", IsCurrent = true, CurrentLabel = "  現在のページ  " };
        Assert.Equal("  未読  ", SemanticProperties.GetDescription(badge));
        Assert.Equal("新着\n  未読  ", SemanticProperties.GetDescription(tag));
        Assert.Equal("Inbox\n  現在のページ  ", SemanticProperties.GetDescription(link));
        badge.Label = tag.Label = link.CurrentLabel = "\t\u00A0\u3000";
        Assert.Equal("三", SemanticProperties.GetDescription(badge));
        Assert.Equal("新着", SemanticProperties.GetDescription(tag));
        Assert.Equal("Inbox", SemanticProperties.GetDescription(link));
        Assert.Contains("rail-link-current", link.StyleClass!);
    }

    [Fact]
    public void AnAlertWithNoHeadingHidesTheHeadingLabel()
    {
        var alert = new LilyAlert { Message = "Hello" };
        Assert.False(((Label)alert.Children[0]).IsVisible);
        Assert.Equal("Hello", SemanticProperties.GetDescription(alert));
    }

    [Fact]
    public void ABadgeSpeaksItsLabelInsteadOfItsText()
    {
        var badge = new LilyBadge { Text = "3", Label = "3 unread messages" };
        Assert.Equal("3 unread messages", SemanticProperties.GetDescription(badge));
        badge.Label = null;
        Assert.Equal("3", SemanticProperties.GetDescription(badge));
        Assert.Contains("badge", badge.StyleClass!);
    }

    [Fact]
    public void ABlankBadgeClearsSpokenWhitespaceWithoutLosingALocalizedName()
    {
        const string blank = "\u3000\t\u00A0";
        var badge = new LilyBadge { Text = "  三  ", Label = blank };
        Assert.Equal("  三  ", SemanticProperties.GetDescription(badge));
        badge.Text = blank;
        Assert.Equal(string.Empty, SemanticProperties.GetDescription(badge));
        badge.Label = "  未読  ";
        Assert.Equal("  未読  ", SemanticProperties.GetDescription(badge));
        badge.Label = null;
        Assert.Equal(string.Empty, SemanticProperties.GetDescription(badge));
    }

    [Fact]
    public void ALiveTagKeepsOneSpokenCopyAcrossBlankStates()
    {
        const string blank = "\u00A0\t\u3000";
        var tag = new Tag { Text = "  新着  ", Label = blank, Live = true };
        Assert.Equal("  新着  ", SemanticProperties.GetDescription(tag));
        tag.Text = blank;
        Assert.Equal(string.Empty, SemanticProperties.GetDescription(tag));
        tag.Label = "Status";
        Assert.Equal("Status", SemanticProperties.GetDescription(tag));
        tag.Text = "Ready";
        Assert.Equal("Status\nReady", SemanticProperties.GetDescription(tag));
        tag.Live = false;
        tag.Text = tag.Label = blank;
        Assert.Equal(string.Empty, SemanticProperties.GetDescription(tag));
    }

    [Fact]
    public void ATagFollowsItsTextAndLiveSetting()
    {
        var tag = new Tag { Text = "High", Label = "Priority" };
        Assert.Equal("High\nPriority", SemanticProperties.GetDescription(tag));
        tag.Live = true;
        tag.Text = "Low";
        Assert.Equal("Priority\nLow", SemanticProperties.GetDescription(tag));
    }

    /// <summary>Top level: a label and a button. Below "services": a back button and two labels.</summary>
    private static (NestNav Nav, NestButton Open, NestBackButton Back, NestListItem Urgent, Label Medicines) Services()
    {
        var open = new NestButton { Text = "All services" };
        var back = new NestBackButton { Text = "Back", Label = "Back to the top" };
        var medicines = new Label { Text = "Medicines" };
        var urgent = new NestListItem { Children = { new Label { Text = "Urgent care" } } };
        var nav = new NestNav
        {
            Label = "Services",
            Children =
            {
                new NestList
                {
                    Children =
                    {
                        urgent,
                        new NestListItem
                        {
                            Value = "services",
                            Children =
                            {
                                open,
                                new NestList
                                {
                                    Label = "All services",
                                    Children =
                                    {
                                        new NestListItem { Children = { back } },
                                        new NestListItem { Children = { medicines } },
                                    },
                                },
                            },
                        },
                    },
                },
            },
        };
        return (nav, open, back, urgent, medicines);
    }

    private static bool Shown(VisualElement view)
    {
        for (Element? e = view; e is not null; e = e.Parent)
        {
            if (e is VisualElement { IsVisible: false }) return false;
        }
        return true;
    }

    [Fact]
    public void NestPathsPreserveRowBoundaries()
    {
        string[][] paths = [[], [""], ["", ""], ["a", "b"], ["a\u001fb"], ["a\u001esb"], ["a\u001f", "b"], ["a", "\u001fb"], ["日本語", "🪷"]];
        Assert.Equal(paths.Length, paths.Select(LilySemantics.NestKey).Distinct().Count());
        var known = new HashSet<string> { LilySemantics.NestKey(["a"]), LilySemantics.NestKey(["a\u001fb"]) };
        Assert.Equal(["a"], LilySemantics.NestShownPath(["a", "b"], known));
    }

    [Fact]
    public void OnlyTheShownNestLevelSpeaksItsCurrentLabel()
    {
        var (nav, open, back, _, _) = Services();
        var root = Assert.IsType<NestList>(open.Parent!.Parent);
        var level = Assert.IsType<NestList>(back.Parent!.Parent);
        root.Label = "Accueil";
        level.Label = "Tous les services";
        Assert.Equal("Accueil", SemanticProperties.GetDescription(root));
        Assert.Null(SemanticProperties.GetDescription(level));
        nav.Path = ["services"];
        Assert.Null(SemanticProperties.GetDescription(root));
        Assert.Equal("Tous les services", SemanticProperties.GetDescription(level));
        level.Label = "すべてのサービス";
        root.Label = "ホーム";
        Assert.Equal("すべてのサービス", SemanticProperties.GetDescription(level));
        Assert.Null(SemanticProperties.GetDescription(root));
        nav.Path = [];
        Assert.Equal("ホーム", SemanticProperties.GetDescription(root));
        Assert.Null(SemanticProperties.GetDescription(level));
        Assert.Null(nav.FocusTarget);
    }

    [Fact]
    public void RenamingANestRowReevaluatesTheBoundPathWithoutMovingFocus()
    {
        var (nav, open, back, _, medicines) = Services();
        var item = Assert.IsType<NestListItem>(open.Parent);
        nav.Path = ["care"];
        Assert.Empty(nav.ShownPath);
        item.Value = "care";
        Assert.Equal(["care"], nav.ShownPath);
        Assert.True(Shown(medicines));
        Assert.Null(nav.FocusTarget);
        item.Value = "appointments";
        Assert.Empty(nav.ShownPath);
        Assert.Equal(["care"], nav.Path);
        Assert.False(Shown(back));
        open.SendClicked();
        Assert.Equal(["appointments"], nav.Path);
        Assert.Same(back, nav.FocusTarget);
    }

    [Fact]
    public void ANestShowsOneLevel_AndFocusFollowsThePress()
    {
        var (nav, open, back, urgent, medicines) = Services();
        Assert.Equal("Services", SemanticProperties.GetDescription(nav));
        Assert.True(Shown(open));
        Assert.True(Shown(urgent));
        Assert.False(Shown(medicines));
        Assert.False(Shown(back));

        open.SendClicked();
        Assert.Equal(["services"], nav.Path);
        Assert.False(Shown(urgent));
        Assert.False(Shown(open));
        Assert.True(Shown(medicines));
        Assert.True(Shown(back));
        Assert.Equal("Back to the top", SemanticProperties.GetDescription(back));
        Assert.Same(back, nav.FocusTarget);

        back.SendClicked();
        Assert.Empty(nav.Path);
        Assert.False(Shown(medicines));
        Assert.Same(open, nav.FocusTarget);
    }

    [Fact]
    public void ANestPathFromOutsideMovesNoFocus_AndAMissingRowShowsTheDeepestLevelThatExists()
    {
        var (nav, open, _, urgent, medicines) = Services();
        nav.Path = ["services"];
        Assert.True(Shown(medicines));
        Assert.Null(nav.FocusTarget);
        nav.Path = ["missing"];
        Assert.True(Shown(urgent));
        Assert.True(Shown(open));
        Assert.False(Shown(medicines));
        nav.Path = ["services", "missing"];
        Assert.True(Shown(medicines));
        Assert.False(Shown(urgent));
        Assert.Equal(["services", "missing"], nav.Path);
        Assert.Equal(["services"], nav.ShownPath);
    }

    [Fact]
    public void ARailsFoldButtonIsOneButtonWhoseWordsFollowTheState_AndTheRailIsANamedGroup()
    {
        var rail = new RailNav { Label = "Main", ExpandLabel = "Expand navigation", CollapseLabel = "Collapse navigation" };
        Assert.Equal("Main", SemanticProperties.GetDescription(rail));
        Assert.Equal("Collapse navigation", rail.Toggle.Text);
        Assert.Equal("Collapse navigation", SemanticProperties.GetDescription(rail.Toggle));
        rail.Toggle.SendClicked();
        Assert.False(rail.IsExpanded);
        Assert.Equal("Expand navigation", rail.Toggle.Text);
        Assert.Equal("Expand navigation", SemanticProperties.GetDescription(rail.Toggle));
        Assert.Same(rail.Toggle, rail.Children[0]);
    }

    [Fact]
    public void AFixedRailHasNoFoldButton()
    {
        var rail = new RailNav { Label = "Main", IsCollapsible = false, ExpandLabel = "Expand", CollapseLabel = "Collapse" };
        Assert.False(rail.Toggle.IsVisible);
    }

    [Fact]
    public void ARailLinkKeepsItsFullNameWhenCompact_AndSaysCurrentInTheAppsWords()
    {
        var home = new RailLink { Label = "Home", Initials = "H", IsCurrent = true, CurrentLabel = "Current page" };
        var inbox = new RailLink { Label = "Inbox", Initials = "I" };
        var rail = new RailNav { Label = "Main", ExpandLabel = "Expand", CollapseLabel = "Collapse" };
        rail.Children.Add(home);
        rail.Children.Add(inbox);
        Assert.Equal("Home", home.Text);
        Assert.Equal("Home\nCurrent page", SemanticProperties.GetDescription(home));
        Assert.Contains("rail-link-current", home.StyleClass!);
        Assert.Equal("Inbox", SemanticProperties.GetDescription(inbox));
        rail.IsExpanded = false;
        Assert.Equal("H", home.Text);
        Assert.Equal("I", inbox.Text);
        Assert.Equal("Inbox", SemanticProperties.GetDescription(inbox));
        Assert.Equal("Home\nCurrent page", SemanticProperties.GetDescription(home));
        var late = new RailLink { Label = "Late", Initials = "L" };
        rail.Children.Add(late);
        Assert.Equal("L", late.Text);
    }

    [Fact]
    public void ARailLinkOutsideARailShowsItsLabel()
    {
        Assert.Equal("Home", new RailLink { Label = "Home", Initials = "H" }.Text);
    }

    [Fact]
    public void InsetTextIsOneStop()
    {
        var inset = new InsetText { Text = "You can change this later." };
        Assert.Equal("You can change this later.", SemanticProperties.GetDescription(inset));
        Assert.False(InTree(inset.Content!));
    }

    [Fact]
    public void WarningTextSpeaksThePrefixFirst_AndHidesItsIcon()
    {
        var icon = new Label { Text = "!" };
        var warning = new WarningText { Prefix = "Warning", Text = "You can be fined.", Icon = icon };
        Assert.Equal("Warning\nYou can be fined.", SemanticProperties.GetDescription(warning));
        Assert.Same(icon, warning.Children[0]);
        Assert.False(InTree(icon));
        Assert.Contains("warning-text-icon", icon.StyleClass!);
    }

    [Fact]
    public void AnErrorSummaryHasALevelOneTitleAndOneButtonPerProblem()
    {
        var chosen = new List<string>();
        var summary = new ErrorSummary { Title = "There is a problem" };
        summary.Problems.Add(new Problem("Enter your name", () => chosen.Add("name")));
        summary.Problems.Add(new Problem("Enter your date of birth", () => chosen.Add("dob")));
        var title = (Label)summary.Children[0];
        Assert.Equal(SemanticHeadingLevel.Level1, SemanticProperties.GetHeadingLevel(title));
        var buttons = summary.Children.OfType<Button>().ToList();
        Assert.Equal(["Enter your name", "Enter your date of birth"], buttons.Select(b => b.Text));
        ((IButtonController)buttons[1]).SendClicked();
        Assert.Equal(["dob"], chosen);
        summary.Problems.RemoveAt(0);
        var remaining = Assert.Single(summary.Children.OfType<Button>());
        buttons[0].SendClicked();
        buttons[1].SendClicked();
        Assert.Equal(["dob"], chosen);
        remaining.SendClicked();
        Assert.Equal(["dob", "dob"], chosen);
    }

    [Fact]
    public void AFieldNamesItsControl_HidesTheVisibleCopies_AndAnnouncesANewError()
    {
        var spoken = new RecordingAnnouncer();
        LilyAnnouncer.Current = spoken;
        var entry = new Entry();
        var field = new Field { Label = "Email", Description = "We reply here", Required = true, RequiredLabel = "required", Control = entry };
        Assert.Equal("Email\nWe reply here\nrequired", SemanticProperties.GetDescription(entry));
        field.Error = "Enter an email address";
        Assert.Equal("Email\nWe reply here\nrequired\nEnter an email address", SemanticProperties.GetDescription(entry));
        Assert.Empty(spoken.Spoken); // not loaded: nothing is said
        Assert.All(field.Children.Take(3).Cast<BindableObject>(), child => Assert.False(InTree(child)));
    }

    [Fact]
    public void AFieldShowsTheRequiredMarkOnlyWhenRequired()
    {
        var field = new Field { Label = "Name" };
        var row = (HorizontalStackLayout)field.Children[0];
        Assert.False(((Label)row.Children[1]).IsVisible);
        field.Required = true;
        Assert.True(((Label)row.Children[1]).IsVisible);
        Assert.Equal("*", ((Label)row.Children[1]).Text);
    }

    [Fact]
    public void ASummaryListItemIsOneStop_TermThenValue()
    {
        var list = new SummaryList { Label = "Personal details" };
        var item = new SummaryListItem { Term = "Name", Value = "Sam Okoro" };
        list.Children.Add(item);
        Assert.Equal("Personal details", SemanticProperties.GetDescription(list));
        Assert.Equal("Name\nSam Okoro", SemanticProperties.GetDescription(item));
    }

    [Fact]
    public void ACardHeadingIsAHeading_AndTheLabelNamesTheGroup()
    {
        var body = new Label { Text = "Body" };
        var card = new LilyCard { Heading = "Appointments", Label = "Next appointment", Body = body };
        var heading = (Label)card.Children[0];
        Assert.Equal(SemanticHeadingLevel.Level2, SemanticProperties.GetHeadingLevel(heading));
        card.HeadingLevel = SemanticHeadingLevel.Level3;
        Assert.Equal(SemanticHeadingLevel.Level3, SemanticProperties.GetHeadingLevel(heading));
        Assert.Equal("Next appointment", SemanticProperties.GetDescription(card));
        Assert.Same(body, card.Children[1]);
    }
}

[CollectionDefinition("announcer", DisableParallelization = true)]
public class AnnouncerCollection;
