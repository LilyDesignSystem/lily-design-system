using LilyDesignSystem.Maui.Core;
using Microsoft.Maui.Controls;

namespace LilyDesignSystem.Maui.Tests;

public class DecisionSupportTests
{
    private static IEnumerable<View> All(Layout layout) =>
        layout.Children.OfType<View>().SelectMany(v => v is Layout l ? new[] { v }.Concat(All(l)) : [v]);

    private static T Part<T>(Layout layout, string styleClass)
        where T : View => All(layout).OfType<T>().Single(v => v.StyleClass?.Contains(styleClass) == true);

    [Fact]
    public void DismissRequiresAnExactNonblankCode()
    {
        foreach (var blank in new[] { "", "\t", "\u3000" })
            Assert.False(DecisionSupportRules.Dismiss([blank], blank).Dismissed);
        Assert.False(DecisionSupportRules.Dismiss([" 0 "], "0").Dismissed);
        Assert.Equal(new DismissOutcome(true, " 0 "), DecisionSupportRules.Dismiss([" 0 "], " 0 "));
    }

    [Fact]
    public void BlankCardIdsAndReopenedControlsNeverRestoreAStaleChoice()
    {
        var card = Card();
        card.CardId = "\u3000";
        card.Choose("aware");
        card.Summary = "Other card";
        Assert.Null(card.ChosenReason);
        card.Choose("na");
        card.DismissLabel = null;
        card.DismissLabel = "Dismiss";
        Assert.False(card.Dismiss().Dismissed);
        card.OverrideReasons = [];
        card.OverrideReasons = [new DecisionSupportOverrideReason("na", "Other")];
        Assert.False(Part<Label>(card, "decision-support-card-reason-error").IsVisible);
    }

    [Fact]
    public void CardIdentitySeparatesIdsAndDelimitedFields()
    {
        var level = DecisionSupportIndicator.Critical;
        var first = DecisionSupportRules.Identity(null, "A|Critical|B", level, "C");
        var second = DecisionSupportRules.Identity(null, "A", level, "B|Critical|C");
        Assert.NotEqual(first, second);
        Assert.NotEqual(first, DecisionSupportRules.Identity(first, "A", level, "C"));
    }

    [Fact]
    public void ReplacedButtonsCannotActOnANewCard()
    {
        var card = Card();
        card.OverrideReasons = [];
        card.SourceUrl = "https://example.org/old";
        var clicks = new List<string>();
        card.SuggestionSelected += (_, id) => clicks.Add(id);
        card.LinkSelected += (_, href) => clicks.Add(href);
        card.Dismissed += (_, _) => clicks.Add("dismiss");
        var old = All(card).OfType<Button>().ToList();
        card.CardId = "card-2";
        card.SourceUrl = "https://example.org/new";
        foreach (var button in old) button.SendClicked();
        Assert.Empty(clicks);
        foreach (var button in All(card).OfType<Button>()) button.SendClicked();
        Assert.Equal(["https://example.org/new", "swap", "dismiss"], clicks);
    }

    [Fact]
    public void AScoreIsOneStop_AndABandWithoutWordsWarns()
    {
        var view = new EarlyWarningScoreView { Label = "Early warning score", System = "NEWS2", Score = "5", Band = "medium", BandLabel = "Medium", Escalation = "Call the nurse in charge" };
        Assert.Equal("Early warning score\nNEWS2\n5\nMedium\nCall the nurse in charge", SemanticProperties.GetDescription(view));
        Assert.Empty(DecisionSupportRules.ScoreWarnings(view.Band, view.BandLabel));
        Assert.Single(DecisionSupportRules.ScoreWarnings("high", null));
    }

    [Fact]
    public void BlankDecisionLabelsDoNotHideTheSummaryOrSuppressWarnings()
    {
        var card = Card();
        card.OverrideReasonLabel = "\u3000";
        Assert.True(string.IsNullOrEmpty(SemanticProperties.GetDescription(Part<VerticalStackLayout>(card, "decision-support-card-reasons"))));
        card.OverrideReasonLabel = "  理由  ";
        Assert.Equal("  理由  ", SemanticProperties.GetDescription(Part<VerticalStackLayout>(card, "decision-support-card-reasons")));
        card.Label = "\t\u3000";
        Assert.Equal(card.Summary, SemanticProperties.GetDescription(card));
        card.Label = "  説明  ";
        Assert.Equal("  説明  ", SemanticProperties.GetDescription(card));
        Assert.Equal(3, DecisionSupportRules.Warnings("S", " ", "\t", true, "\u00a0").Count);
    }

    [Fact]
    public void ScoreSkipsBlankSpeechAndKeepsLocalizedWordsAndZero()
    {
        Assert.Single(DecisionSupportRules.ScoreWarnings("a", "\u3000"));
        Assert.Equal("  値  \n0\n次", DecisionSupportRules.ScoreSpoken("  値  ", "\t", "0", "\u00a0", "次"));
    }

    private static DecisionSupportCard Card() => new()
    {
        Summary = "Penicillin allergy recorded",
        Indicator = DecisionSupportIndicator.Critical,
        IndicatorLabel = "Critical",
        SourceLabel = "Allergy checker",
        CardId = "card-1",
        Suggestions = [new DecisionSupportSuggestion("swap", "Prescribe an alternative")],
        DismissLabel = "Dismiss",
        OverrideReasons = [new DecisionSupportOverrideReason("aware", "Patient aware"), new DecisionSupportOverrideReason("na", "Not applicable")],
        OverrideReasonLabel = "Reason for dismissing",
        OverrideReasonError = "Choose a reason",
    };

    [Fact]
    public void TheCardIsNamedBySummary_UrgencyIsWords_SummaryIsAHeading()
    {
        var card = Card();
        Assert.Equal("Penicillin allergy recorded", SemanticProperties.GetDescription(card));
        Assert.Equal("Critical", ((Label)card.Children[0]).Text);
        Assert.Equal(SemanticHeadingLevel.Level2, SemanticProperties.GetHeadingLevel((Label)card.Children[1]));
        Assert.Empty(card.Warnings);
    }

    [Fact]
    public void ADetachedRadioCannotSelectAReasonOnTheNextCard()
    {
        var card = Card();
        var old = All(card).OfType<RadioButton>().First();
        card.CardId = "card-2";
        old.IsChecked = true;
        Assert.Null(card.ChosenReason);
        Assert.False(card.Dismiss().Dismissed);
        All(card).OfType<RadioButton>().Last().IsChecked = true;
        Assert.Equal("na", card.ChosenReason);
    }

    [Fact]
    public void ASuggestionRaisesItsId()
    {
        var card = Card();
        string? chosen = null;
        card.SuggestionSelected += (_, id) => chosen = id;
        ((IButtonController)Part<Button>(card, "decision-support-card-suggestion")).SendClicked();
        Assert.Equal("swap", chosen);
    }

    [Fact]
    public void DismissingWithoutAReasonIsRefusedAndShowsTheError_ThenSucceedsWithOne()
    {
        var card = Card();
        string? dismissedWith = "unset";
        card.Dismissed += (_, reason) => dismissedWith = reason;
        Assert.False(card.Dismiss().Dismissed);
        Assert.Equal("unset", dismissedWith);
        Assert.True(Part<Label>(card, "decision-support-card-reason-error").IsVisible);
        card.Choose("aware");
        Assert.False(Part<Label>(card, "decision-support-card-reason-error").IsVisible);
        Assert.Equal(new DismissOutcome(true, "aware"), card.Dismiss());
        Assert.Equal("aware", dismissedWith);
    }

    [Fact]
    public void ANewCardClearsTheChosenReason()
    {
        var card = Card();
        card.Choose("aware");
        card.CardId = "card-2";
        Assert.Null(card.ChosenReason);
        card.Choose("na");
        card.OverrideReasons = [new DecisionSupportOverrideReason("aware", "Patient aware")];
        Assert.Null(card.ChosenReason); // a reason the card no longer offers is not kept
    }

    [Fact]
    public void WithoutReasonsADismissalGoesAhead_AndWithoutWordsThereIsNoButton()
    {
        Assert.Equal(new DismissOutcome(true, null), DecisionSupportRules.Dismiss([], null));
        var card = Card();
        card.DismissLabel = null;
        Assert.Empty(All(card).OfType<Button>().Where(b => b.StyleClass!.Contains("decision-support-card-dismiss")));
        Assert.Contains(DecisionSupportRules.Warnings(new string('x', 141), "", "", true, null), w => w.Contains("140"));
    }
}
