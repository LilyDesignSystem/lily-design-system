using Bunit;
using LilyBlazorHeadless.Components;
using Xunit;

namespace LilyBlazorHeadless.Tests.Components;

public class DecisionSupportCardTests : TestContext
{
    private IRenderedComponent<DecisionSupportCard> Render(Action<ComponentParameterCollectionBuilder<DecisionSupportCard>>? more = null)
    {
        JSInterop.Mode = JSRuntimeMode.Loose;
        return RenderComponent<DecisionSupportCard>(p =>
        {
            p.Add(x => x.Summary, "Penicillin allergy recorded").Add(x => x.Indicator, "critical")
             .Add(x => x.IndicatorLabel, "Critical").Add(x => x.SourceLabel, "Local formulary");
            more?.Invoke(p);
        });
    }

    [Fact]
    public void BlankCodesDoNotPermitDismissalOrReplaceTheSummary()
    {
        var sent = new List<string?>();
        var cut = Render(p => p.Add(x => x.Label, "　").Add(x => x.DismissLabel, "Dismiss")
            .Add(x => x.OverrideReasons, new[] { new DecisionSupportOverrideReason("", "Empty"), new DecisionSupportOverrideReason("　", "Blank") })
            .Add(x => x.OnDismiss, (string? reason) => sent.Add(reason)));
        cut.Find("form").Submit();
        Assert.Empty(sent);
        Assert.Single(cut.FindAll("option"));
        Assert.Equal("Penicillin allergy recorded", cut.Find("[role=group]").GetAttribute("aria-label"));
        Assert.Equal("true", cut.Find("select").GetAttribute("aria-invalid"));
    }

    [Fact]
    public void BlankIdsAndReopeningTheFormDoNotRestoreAChoice()
    {
        var (cut, sent) = Chosen("　");
        cut.SetParametersAndRender(p => p.Add(x => x.Summary, "New card"));
        cut.Find("form").Submit();
        Assert.Empty(sent);
        cut.Find("select").Change("error");
        cut.SetParametersAndRender(p => p.Add(x => x.DismissLabel, ""));
        cut.SetParametersAndRender(p => p.Add(x => x.DismissLabel, "Dismiss"));
        cut.Find("form").Submit();
        Assert.Empty(sent);
    }

    [Fact]
    public async Task AcceptedResetClearsTheChoiceAndAnyEarlierError()
    {
        var module = JSInterop.SetupModule(DecisionSupportCard.FormResetModulePath);
        var handle = module.SetupModule("attachDecisionReset", _ => true);
        handle.SetupVoid("dispose").SetVoidResult();
        var (cut, sent) = Chosen("card");
        await cut.InvokeAsync(cut.Instance.OnFormReset);
        cut.Find("form").Submit();
        Assert.Empty(sent);
        Assert.Equal("true", cut.Find("select").GetAttribute("aria-invalid"));
        await cut.InvokeAsync(cut.Instance.OnFormReset);
        Assert.False(cut.Find("select").HasAttribute("aria-invalid"));
        cut.Find("select").Change("aware");
        cut.Find("form").Submit();
        Assert.Equal(["aware"], sent);
    }

    // HC-C7
    [Fact]
    public void Is_a_group_named_by_its_summary_not_a_live_region()
    {
        var card = Render().Find(".decision-support-card");
        Assert.Equal("group", card.GetAttribute("role"));
        Assert.Equal("Penicillin allergy recorded", card.GetAttribute("aria-label"));
        Assert.Equal("critical", card.GetAttribute("data-indicator"));
        Assert.Null(card.GetAttribute("aria-live"));
        Assert.Equal("Critical", card.QuerySelector(".decision-support-card-indicator")!.TextContent);
    }

    [Fact]
    public void A_suggestion_is_a_button_that_reports_its_id()
    {
        string? chosen = null;
        var cut = Render(p => p
            .Add(x => x.Suggestions, new[] { new DecisionSupportSuggestion("cancel", "Cancel amoxicillin", true) })
            .Add(x => x.OnSuggestion, (string id) => chosen = id));
        var button = cut.Find("button.decision-support-card-suggestion");
        Assert.Equal("true", button.GetAttribute("data-recommended"));
        button.Click();
        Assert.Equal("cancel", chosen);
    }

    // HC-C8
    [Fact]
    public void Dismissing_without_a_reason_is_refused_when_reasons_are_offered()
    {
        var dismissed = new List<string?>();
        var cut = Render(p => p
            .Add(x => x.DismissLabel, "Dismiss")
            .Add(x => x.OverrideReasons, new[] { new DecisionSupportOverrideReason("error", "Allergy recorded in error") })
            .Add(x => x.OverrideReasonLabel, "Reason for dismissing")
            .Add(x => x.OnDismiss, (string? reason) => dismissed.Add(reason)));
        cut.Find("form").Submit();
        Assert.Empty(dismissed);
        Assert.Equal("true", cut.Find("select").GetAttribute("aria-invalid"));
        cut.Find("select").Change("error");
        Assert.Null(cut.Find("select").GetAttribute("aria-invalid"));
        cut.Find("form").Submit();
        Assert.Equal(new string?[] { "error" }, dismissed);
    }

    [Fact]
    public void No_dismiss_control_without_its_words()
    {
        Assert.Empty(Render().FindAll("button"));
    }

    [Fact]
    public void Dismissing_when_no_reasons_are_offered_reports_no_reason()
    {
        var dismissed = new List<string?>();
        var cut = Render(p => p
            .Add(x => x.DismissLabel, "Dismiss")
            .Add(x => x.OnDismiss, (string? reason) => dismissed.Add(reason)));
        Assert.Empty(cut.FindAll("select"));
        cut.Find("form").Submit();
        Assert.Equal(new string?[] { null }, dismissed);
    }

    [Fact]
    public void The_source_is_a_link_only_with_an_href_and_the_detail_only_with_content()
    {
        var plain = Render();
        Assert.Empty(plain.FindAll(".decision-support-card-source a"));
        Assert.Equal("Local formulary", plain.Find(".decision-support-card-source").TextContent);
        Assert.Empty(plain.FindAll(".decision-support-card-detail"));

        var linked = Render(p => p
            .Add(x => x.SourceHref, "https://example.org/formulary")
            .AddChildContent("<p>Reaction: anaphylaxis, 2019.</p>"));
        Assert.Equal("https://example.org/formulary", linked.Find(".decision-support-card-source a").GetAttribute("href"));
        Assert.Equal("Reaction: anaphylaxis, 2019.", linked.Find(".decision-support-card-detail p").TextContent);
    }

    private static readonly DecisionSupportOverrideReason[] ReasonsA = [new("aware", "Patient tolerated before"), new("error", "Recorded in error")];
    private static readonly DecisionSupportOverrideReason[] ReasonsB = [new("renal", "Dose already reduced")];

    private (IRenderedComponent<DecisionSupportCard> Cut, List<string?> Dismissed) Chosen(string? cardId)
    {
        var dismissed = new List<string?>();
        var cut = Render(p => p.Add(x => x.CardId, cardId).Add(x => x.DismissLabel, "Dismiss").Add(x => x.OverrideReasons, ReasonsA)
            .Add(x => x.OverrideReasonLabel, "Reason").Add(x => x.OnDismiss, (string? reason) => dismissed.Add(reason)));
        cut.Find("select").Change("error");
        return (cut, dismissed);
    }

    // HC-C15
    [Fact]
    public void Another_cards_reason_is_never_submitted()
    {
        foreach (var reasons in new[] { ReasonsA, ReasonsB })
        {
            var (cut, dismissed) = Chosen(null);
            cut.SetParametersAndRender(p => p.Add(x => x.Summary, "Reduce the dose").Add(x => x.OverrideReasons, reasons));
            Assert.Equal("", cut.Find("select").GetAttribute("value") ?? "");
            cut.Find("form").Submit();
            Assert.Empty(dismissed);
        }
        var (same, none) = Chosen("patient-1/card-9");
        same.SetParametersAndRender(p => p.Add(x => x.CardId, "patient-2/card-9"));
        same.Find("form").Submit();
        Assert.Empty(none);
    }

    // HC-C15
    [Fact]
    public void A_reason_no_longer_offered_is_not_submitted_and_the_same_card_keeps_its_choice()
    {
        var (cut, dismissed) = Chosen("patient-1/card-9");
        cut.SetParametersAndRender(p => p.Add(x => x.OverrideReasons, ReasonsB));
        cut.Find("form").Submit();
        Assert.Empty(dismissed);
        var (kept, sent) = Chosen("patient-1/card-9");
        kept.SetParametersAndRender(p => p.Add(x => x.OverrideReasons, ReasonsA.ToArray()).Add(x => x.Summary, "Penicillin allergy recorded today"));
        kept.Find("form").Submit();
        Assert.Equal(new string?[] { "error" }, sent);
    }

    [Fact]
    public void Explicit_Label_non_recommended_suggestion_and_null_reason_change_are_handled()
    {
        var cut = Render(p => p
            .Add(x => x.Label, "Custom alert label")
            .Add(x => x.Suggestions, new[] { new DecisionSupportSuggestion("keep", "Keep current dose", false) })
            .Add(x => x.DismissLabel, "Dismiss")
            .Add(x => x.OverrideReasons, ReasonsA)
            .Add(x => x.OverrideReasonLabel, "Reason"));
        Assert.Equal("Custom alert label", cut.Find(".decision-support-card").GetAttribute("aria-label"));
        Assert.Null(cut.Find("button.decision-support-card-suggestion").GetAttribute("data-recommended"));
        cut.Find("select").TriggerEvent("onchange", new Microsoft.AspNetCore.Components.ChangeEventArgs { Value = null });
        Assert.Equal("", cut.Find("select").GetAttribute("value") ?? "");
    }
}
