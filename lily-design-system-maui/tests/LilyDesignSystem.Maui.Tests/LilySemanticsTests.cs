using LilyDesignSystem.Maui.Core;

namespace LilyDesignSystem.Maui.Tests;

public class LilySemanticsTests
{
    [Fact]
    public void BlankSpeechPiecesDoNotCreatePausesOrEmptyAnnouncements()
    {
        Assert.Equal("山田 太郎\n  A  ", LilySemantics.Spoken("  ", "山田 太郎", "\t", "  A  "));
        Assert.Null(LilySemantics.Spoken("\u00A0", "\n"));
    }

    [Fact]
    public void BlankBadgeLabelKeepsTheVisibleText()
    {
        Assert.Equal("3", LilySemantics.BadgeLabel("3", " \u00A0"));
        Assert.Equal("  三  ", LilySemantics.BadgeLabel("3", "  三  "));
    }

    [Fact]
    public void FieldDescriptionSkipsBlankPartsWithoutLosingTheNameOrError()
    {
        Assert.Equal("氏名\n必須\n入力してください",
            LilySemantics.FieldDescription("氏名", " \u00A0", true, "必須", "入力してください"));
        Assert.Equal("氏名", LilySemantics.FieldDescription("氏名", "\t", true, "\n", " "));
    }

    [Fact]
    public void SpokenJoinsWithALineBreakAndDropsEmptyPieces()
    {
        Assert.Equal("Heading\nMessage", LilySemantics.Spoken("Heading", null, "", "Message"));
        Assert.Null(LilySemantics.Spoken(null, ""));
    }

    [Fact]
    public void AFieldIsNamedByLabelDescriptionRequiredWordThenError()
    {
        Assert.Equal("Email\nWe reply here\nrequired\nEnter an email address",
            LilySemantics.FieldDescription("Email", "We reply here", true, "required", "Enter an email address"));
        // No word for "required" from the app: Lily says nothing of its own.
        Assert.Equal("Email", LilySemantics.FieldDescription("Email", null, true, null, null));
    }

    [Fact]
    public void NestShowsTheDeepestOpenLevelWhoseRowsExist()
    {
        var known = new HashSet<string> { LilySemantics.NestKey(["a"]), LilySemantics.NestKey(["a", "b"]), LilySemantics.NestKey(["c"]) };
        Assert.Equal(["a", "b"], LilySemantics.NestShownPath(["a", "b"], known));
        Assert.Equal(["a"], LilySemantics.NestShownPath(["a", "x", "b"], known));
        Assert.Empty(LilySemantics.NestShownPath(["x"], known));
        Assert.NotEqual(LilySemantics.NestKey(["a", "b"]), LilySemantics.NestKey(["a b"]));
        Assert.Equal(NestRowState.Shown, LilySemantics.NestRow([], "a", []));
        Assert.Equal(NestRowState.OnTheWay, LilySemantics.NestRow([], "a", ["a"]));
        Assert.Equal(NestRowState.Hidden, LilySemantics.NestRow([], "c", ["a"]));
        Assert.Equal(NestRowState.Hidden, LilySemantics.NestRow([], null, ["a"]));
        Assert.True(LilySemantics.NestLevelOpen(["a"], ["a", "b"]));
        Assert.False(LilySemantics.NestLevelOpen(["c"], ["a"]));
    }

    [Fact]
    public void ARailsToggleSpeaksTheWordsForTheStateItOffers_AndALinkSaysCurrentOnlyInTheAppsWords()
    {
        Assert.Equal("Collapse", LilySemantics.RailToggleLabel(true, "Expand", "Collapse"));
        Assert.Equal("Expand", LilySemantics.RailToggleLabel(false, "Expand", "Collapse"));
        Assert.Equal("Home\nCurrent page", LilySemantics.RailLinkDescription("Home", true, "Current page"));
        Assert.Equal("Home", LilySemantics.RailLinkDescription("Home", false, "Current page"));
        Assert.Equal("Home", LilySemantics.RailLinkDescription("Home", true, null));
    }

    [Fact]
    public void ABadgeLabelReplacesItsText()
    {
        Assert.Equal("3 unread messages", LilySemantics.BadgeLabel("3", "3 unread messages"));
        Assert.Equal("3", LilySemantics.BadgeLabel("3", ""));
    }

    [Fact]
    public void ATagSpeaksTextThenContext_OrContextThenStateWhenLive()
    {
        Assert.Equal("High\nPriority", LilySemantics.TagLabel("High", "Priority", live: false));
        Assert.Equal("Priority\nHigh", LilySemantics.TagLabel("High", "Priority", live: true));
    }
}
