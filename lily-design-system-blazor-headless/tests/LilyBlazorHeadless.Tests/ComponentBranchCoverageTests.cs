using Bunit;
using LilyBlazorHeadless.Components;
using Microsoft.AspNetCore.Components;
using Microsoft.AspNetCore.Components.Web;
using Xunit;

namespace LilyBlazorHeadless.Tests;

/// <summary>
/// Targeted branch coverage for component input normalization, guard conditions,
/// conditional attributes, and optional content branches.
/// </summary>
public class ComponentBranchCoverageTests : BunitContext
{
    public ComponentBranchCoverageTests() => JSInterop.Mode = JSRuntimeMode.Loose;

    [Fact]
    public void TimerButton_ignores_second_click_and_disabled_click()
    {
        var clicks = 0;
        var cut = Render<TimerButton>(p => p
            .Add(x => x.Label, "Confirm")
            .Add(x => x.Duration, 10)
            .Add(x => x.OnClick, EventCallback.Factory.Create(this, () => clicks++)));
        cut.Find("button").Click();
        cut.Find("button").Click();
        Assert.Equal(1, clicks);

        var disabledClicks = 0;
        var disabled = Render<TimerButton>(p => p
            .Add(x => x.Label, "Confirm")
            .Add(x => x.Duration, 10)
            .Add(x => x.Disabled, true)
            .Add(x => x.OnClick, EventCallback.Factory.Create(this, () => disabledClicks++)));
        disabled.Find("button").TriggerEvent("onclick", new MouseEventArgs());
        Assert.Equal(0, disabledClicks);

        // Enabled after first render: no timer was started, so clicking covers _timer == null in FireAsync
        disabled.Render(p => p.Add(x => x.Disabled, false));
        disabled.Find("button").Click();
        Assert.Equal(1, disabledClicks);
    }

    [Fact]
    public void CharacterCounter_tracks_count_and_max_changes_across_rerenders()
    {
        var cut = Render<CharacterCounter>(p => p.Add(x => x.Count, 5).Add(x => x.AnnounceDelay, 0));
        // Same Count, same null Max -> no change
        cut.Render(p => p.Add(x => x.Count, 5));
        // Same Count, Max changes null -> 10
        cut.Render(p => p.Add(x => x.Max, 10));
        // Same Count, same non-null Max -> no change
        cut.Render(p => p.Add(x => x.Max, 10));
        // Same Count, Max changes 10 -> 20
        cut.Render(p => p.Add(x => x.Max, 20));
        // Same Count, Max changes 20 -> null
        cut.Render(p => p.Add(x => x.Max, (int?)null));
        // Different Count
        cut.Render(p => p.Add(x => x.Count, 6));
        Assert.Equal("6", cut.Find(".character-counter-text").TextContent);
    }

    [Fact]
    public void NewsletterSignup_renders_heading_only_description_only_and_handles_null_email_input()
    {
        var headingOnly = Render<NewsletterSignup>(p => p
            .Add(x => x.Label, "Newsletter")
            .Add(x => x.EmailLabel, "Email")
            .Add(x => x.SubmitLabel, "Subscribe")
            .Add(x => x.Heading, "Updates"));
        Assert.Single(headingOnly.FindAll(".newsletter-signup-heading"));
        Assert.Empty(headingOnly.FindAll(".newsletter-signup-description"));

        string? email = "init";
        var descOnly = Render<NewsletterSignup>(p => p
            .Add(x => x.Label, "Newsletter")
            .Add(x => x.EmailLabel, "Email")
            .Add(x => x.SubmitLabel, "Subscribe")
            .Add(x => x.Description, "Weekly digest")
            .Add(x => x.EmailChanged, (string v) => email = v));
        Assert.Empty(descOnly.FindAll(".newsletter-signup-heading"));
        Assert.Single(descOnly.FindAll(".newsletter-signup-description"));
        descOnly.Find("input").TriggerEvent("oninput", new ChangeEventArgs { Value = null });
        Assert.Equal("", email);
    }

    [Fact]
    public void OneTimePasswordInput_handles_null_and_unchanged_input()
    {
        var changes = new List<string>();
        var cut = Render<OneTimePasswordInput>(p => p
            .Add(x => x.Label, "Code")
            .Add(x => x.Length, 6)
            .Add(x => x.Value, "123")
            .Add(x => x.ValueChanged, (string v) => changes.Add(v)));
        cut.Find("input").Input("123");
        Assert.Empty(changes);
        cut.Find("input").TriggerEvent("oninput", new ChangeEventArgs { Value = null });
        Assert.Equal([""], changes);
    }

    [Fact]
    public void RepeatableFieldset_guards_max_limit_on_add()
    {
        IReadOnlyList<string> items = ["one"];
        var cut = Render<RepeatableFieldset<string>>(p => p
            .Add(x => x.Legend, "Contacts")
            .Add(x => x.Items, items)
            .Add(x => x.ItemsChanged, (IReadOnlyList<string> v) => items = v)
            .Add(x => x.NewItem, () => "next")
            .Add(x => x.ItemLegend, n => $"Contact {n}")
            .Add(x => x.AddLabel, "Add")
            .Add(x => x.RemoveLabel, n => $"Remove {n}")
            .Add(x => x.Max, 2)
            .Add(x => x.ItemTemplate, ctx => b => b.AddContent(0, ctx.Item)));

        // Below Max -> adds
        cut.Find(".repeatable-fieldset-add").Click();
        Assert.Equal(2, items.Count);

        // At Max -> triggering onclick directly hits guard and does not add
        cut.Find(".repeatable-fieldset-add").TriggerEvent("onclick", new MouseEventArgs());
        Assert.Equal(2, items.Count);

        // Removing down to Min and re-invoking remove before re-render hits Items.Count <= Min guard
        IReadOnlyList<string> minItems = ["a", "b"];
        var nestedRemove = false;
        IRenderedComponent<RepeatableFieldset<string>>? minCut = null;
        minCut = Render<RepeatableFieldset<string>>(p => p
            .Add(x => x.Legend, "Contacts")
            .Add(x => x.Items, minItems)
            .Add(x => x.Min, 1)
            .Add(x => x.ItemsChanged, (IReadOnlyList<string> v) =>
            {
                minItems = v;
                if (!nestedRemove)
                {
                    nestedRemove = true;
                    minCut!.Find(".repeatable-fieldset-remove").Click();
                }
            })
            .Add(x => x.NewItem, () => "c")
            .Add(x => x.ItemLegend, n => $"Contact {n}")
            .Add(x => x.AddLabel, "Add")
            .Add(x => x.RemoveLabel, n => $"Remove {n}")
            .Add(x => x.ItemTemplate, ctx => b => b.AddContent(0, ctx.Item)));
        minCut.Find(".repeatable-fieldset-remove").Click();
        Assert.Single(minItems);
        Assert.True(nestedRemove);
    }

    [Fact]
    public void Editable_handles_null_input_and_focus_InvalidOperationException()
    {
        JSInterop.SetupVoid("Blazor._internal.domWrapper.focus", _ => true)
            .SetException(new InvalidOperationException("static rendering"));

        string? value = null;
        var cut = Render<Editable>(p => p
            .Add(x => x.Label, "Title")
            .Add(x => x.Value, "Hello")
            .Add(x => x.ValueChanged, (string v) => value = v));
        cut.Find("button.editable-button").Click();
        cut.Find("input.editable-input").TriggerEvent("oninput", new ChangeEventArgs { Value = null });
        cut.Find("input.editable-input").KeyDown(new KeyboardEventArgs { Key = "Enter" });
        Assert.Equal("", value);
    }

    [Fact]
    public void Null_input_events_are_normalized_across_input_components()
    {
        // Command
        string? cmd = "init";
        var command = Render<Command>(p => p.Add(x => x.Label, "Search").Add(x => x.ValueChanged, (string v) => cmd = v));
        command.Find("input").TriggerEvent("oninput", new ChangeEventArgs { Value = null });
        Assert.Equal("", cmd);

        // DateTimeNowInput
        string? date = "init", time = "init";
        var dt = Render<DateTimeNowInput>(p => p
            .Add(x => x.Label, "When")
            .Add(x => x.DateLabel, "Date")
            .Add(x => x.TimeLabel, "Time")
            .Add(x => x.NowLabel, "Now")
            .Add(x => x.DateValueChanged, (string v) => date = v)
            .Add(x => x.TimeValueChanged, (string v) => time = v));
        dt.Find("input[type=date]").TriggerEvent("oninput", new ChangeEventArgs { Value = null });
        dt.Find("input[type=time]").TriggerEvent("oninput", new ChangeEventArgs { Value = null });
        Assert.Equal("", date);
        Assert.Equal("", time);

        // MentionsInput
        string? mention = "init";
        var mentions = Render<MentionsInput>(p => p.Add(x => x.Label, "Note").Add(x => x.ValueChanged, (string v) => mention = v));
        mentions.Find("input").TriggerEvent("oninput", new ChangeEventArgs { Value = null });
        Assert.Equal("", mention);

        // RangeFieldset
        double? min = null;
        var range = Render<RangeFieldset>(p => p
            .Add(x => x.Legend, "Dose")
            .Add(x => x.MinimumLabel, "Min")
            .Add(x => x.MaximumLabel, "Max")
            .Add(x => x.MinimumChanged, (double? v) => min = v));
        range.Find(".range-fieldset-minimum").TriggerEvent("oninput", new ChangeEventArgs { Value = null });
        Assert.Equal(0, min);
        range.Find(".range-fieldset-minimum").TriggerEvent("oninput", new ChangeEventArgs { Value = "not-a-number" });
        Assert.Equal(0, min);

        // SignaturePad
        string? sig = "init";
        var pad = Render<SignaturePad>(p => p
            .Add(x => x.Label, "Signature")
            .Add(x => x.TypedNameLabel, "Full name")
            .Add(x => x.TypedNameChanged, (string v) => sig = v));
        pad.Find("input").TriggerEvent("oninput", new ChangeEventArgs { Value = null });
        Assert.Equal("", sig);

        // ValueInputBase (TextInput null + TimeInput null, "10:00", "10:15:30", "10:15:00")
        string? txt = "init";
        var textInput = Render<TextInput>(p => p.Add(x => x.Label, "Name").Add(x => x.ValueChanged, (string v) => txt = v));
        textInput.Find("input").TriggerEvent("oninput", new ChangeEventArgs { Value = null });
        Assert.Equal("", txt);

        var times = new List<string>();
        var timeInput = Render<TimeInput>(p => p.Add(x => x.Label, "Time").Add(x => x.ValueChanged, (string v) => times.Add(v)));
        timeInput.Find("input").TriggerEvent("oninput", new ChangeEventArgs { Value = null });
        timeInput.Find("input").Input("10:00");
        timeInput.Find("input").Input("10:15:30");
        timeInput.Find("input").Input("10:15:00");
        Assert.Equal(["", "10:00", "10:15:30", "10:15"], times);

        // AccordionCheckbox non-bool ChangeEventArgs.Value
        bool? checkedVal = null;
        var acc = Render<AccordionCheckbox>(p => p
            .Add(x => x.Label, "Option")
            .Add(x => x.Checked, true)
            .Add(x => x.CheckedChanged, (bool v) => checkedVal = v)
            .AddChildContent("Panel"));
        acc.Find("input[type=checkbox]").TriggerEvent("onchange", new ChangeEventArgs { Value = "not-a-bool" });
        Assert.False(checkedVal);
    }

    [Fact]
    public void TreeListItem_leaf_ignores_toggle_event()
    {
        var fired = false;
        var cut = Render<TreeListItem>(p => p
            .Add(x => x.Label, "Leaf")
            .Add(x => x.ExpandedChanged, (bool _) => fired = true));
        cut.Find("li").TriggerEvent("ontoggle", EventArgs.Empty);
        Assert.False(fired);
    }

    [Fact]
    public void ClipboardCopyButton_rapid_second_click_cancels_previous_reset_timer()
    {
        var cut = Render<ClipboardCopyButton>(p => p
            .Add(x => x.Text, "abc")
            .Add(x => x.Label, "Copy"));
        cut.Find("button").Click();
        cut.Find("button").Click();
        Assert.Equal("true", cut.Find("button").GetAttribute("data-copied"));
    }

    [Fact]
    public void FiveFaceRatingView_and_IPS_section_cover_out_of_range_and_heading_levels()
    {
        var low = Render<FiveFaceRatingView>(p => p.Add(x => x.Label, "Rating").Add(x => x.Value, 0));
        Assert.Equal("", low.Find("span").TextContent);
        var high = Render<FiveFaceRatingView>(p => p.Add(x => x.Label, "Rating").Add(x => x.Value, 6));
        Assert.Equal("", high.Find("span").TextContent);

        foreach (var level in new[] { 2, 3, 4, 5, 6 })
        {
            var sec = Render<InternationalPatientSummarySection>(p => p
                .Add(x => x.Section, "allergies")
                .Add(x => x.Heading, "Allergies")
                .Add(x => x.HeadingLevel, level)
                .Add(x => x.Code, level == 2 ? "48765-2" : null)
                .Add(x => x.Level, level == 2 ? "required" : null)
                .Add(x => x.Required, level % 2 == 0));
            Assert.NotNull(sec.Find($"h{level}"));
        }
    }

    [Fact]
    public void Link_components_render_both_with_and_without_ChildContent()
    {
        Assert.Equal("A", Render<AccordionLink>(p => p.Add(x => x.Href, "#a").Add(x => x.Label, "A")).Find("a").TextContent);
        Assert.Equal("B", Render<AccordionLink>(p => p.Add(x => x.Href, "#a").Add(x => x.Label, "A").AddChildContent("B")).Find("a").TextContent);

        Assert.Equal("A", Render<ActionLink>(p => p.Add(x => x.Href, "#a").Add(x => x.Label, "A")).Find("a").TextContent);
        Assert.Equal("B", Render<ActionLink>(p => p.Add(x => x.Href, "#a").Add(x => x.Label, "A").AddChildContent("B")).Find("a").TextContent);

        Assert.Equal("A", Render<BackLink>(p => p.Add(x => x.Href, "#a").Add(x => x.Label, "A")).Find("a").TextContent);
        Assert.Equal("B", Render<BackLink>(p => p.Add(x => x.Href, "#a").Add(x => x.Label, "A").AddChildContent("B")).Find("a").TextContent);

        Assert.Equal("A", Render<BreadcrumbLink>(p => p.Add(x => x.Href, "#a").Add(x => x.Label, "A")).Find("a").TextContent);
        Assert.Equal("B", Render<BreadcrumbLink>(p => p.Add(x => x.Href, "#a").Add(x => x.Label, "A").AddChildContent("B")).Find("a").TextContent);

        Assert.Equal("A", Render<ContentsLink>(p => p.Add(x => x.Href, "#a").Add(x => x.Label, "A")).Find("a").TextContent);
        Assert.Equal("B3", Render<ContentsLink>(p => p.Add(x => x.Href, "#a").Add(x => x.Label, "A").Add(x => x.CountLabel, "3").AddChildContent("B")).Find("a").TextContent);

        Assert.Equal("A", Render<GoToTop>(p => p.Add(x => x.Href, "#top").Add(x => x.Label, "A")).Find("a").TextContent);
        Assert.Equal("B", Render<GoToTop>(p => p.Add(x => x.Href, "#top").Add(x => x.Label, "A").AddChildContent("B")).Find("a").TextContent);

        Assert.Equal("A", Render<PaginationLink>(p => p.Add(x => x.Href, "#2").Add(x => x.Label, "A")).Find("a").TextContent);
        Assert.Equal("B", Render<PaginationLink>(p => p.Add(x => x.Href, "#2").Add(x => x.Label, "A").AddChildContent("B")).Find("a").TextContent);

        Assert.Equal("A", Render<SectionLink>(p => p.Add(x => x.Href, "#s").Add(x => x.Label, "A")).Find("a").TextContent);
        Assert.Equal("B", Render<SectionLink>(p => p.Add(x => x.Href, "#s").Add(x => x.Label, "A").AddChildContent("B")).Find("a").TextContent);

        Assert.Equal("A", Render<SkipLink>(p => p.Add(x => x.Href, "#main").Add(x => x.Label, "A")).Find("a").TextContent);
        Assert.Equal("B", Render<SkipLink>(p => p.Add(x => x.Href, "#main").Add(x => x.Label, "A").AddChildContent("B")).Find("a").TextContent);

        Assert.Equal("A", Render<TreeLink>(p => p.Add(x => x.Href, "#t").Add(x => x.Label, "A")).Find("a").TextContent);
        Assert.Equal("B", Render<TreeLink>(p => p.Add(x => x.Href, "#t").Add(x => x.Label, "A").AddChildContent("B")).Find("a").TextContent);
    }

    [Fact]
    public void Conditional_attribute_and_content_components_cover_both_arms()
    {
        // AgeView
        Render<AgeView>(p => p.Add(x => x.Value, "5y"));
        Render<AgeView>(p => p.Add(x => x.Value, "5y").Add(x => x.Duration, "P5Y").Add(x => x.Label, "Age"));

        // Card
        Render<Card>(p => p.AddChildContent("Body"));
        Render<Card>(p => p.Add(x => x.Label, "Card").Add(x => x.Heading, "Title").AddChildContent("Body"));

        // Cascader & TreeSelect
        Render<Cascader>(p => p.Add(x => x.Label, "Place").Add(x => x.Expanded, false).Add(x => x.Placeholder, "Choose"));
        Render<Cascader>(p => p.Add(x => x.Label, "Place").Add(x => x.Expanded, true).Add(x => x.Multiple, true).Add(x => x.Value, "London"));
        Render<TreeSelect>(p => p.Add(x => x.Label, "Node").Add(x => x.Expanded, false).Add(x => x.Placeholder, "Choose"));
        Render<TreeSelect>(p => p.Add(x => x.Label, "Node").Add(x => x.Expanded, true).Add(x => x.Value, "Root"));

        // QuantityInputDiv with null Value on first unit covers CurrentUnit fallback ?? ""
        Render<QuantityInputDiv>(p => p
            .Add(x => x.Label, "Weight")
            .Add(x => x.MagnitudeLabel, "Amount")
            .Add(x => x.UnitLabel, "Unit")
            .Add(x => x.Units, [new QuantityUnit(null!, "mg"), new QuantityUnit("g", "g")]));

        // Flair, Kbd, Panel, PhaseBanner, Tile, Header, KanbanTableBody, Citation, MedicalBanner
        Render<Flair>(p => p.AddChildContent("New"));
        Render<Flair>(p => p.Add(x => x.Label, "Badge").AddChildContent("New"));

        Render<Kbd>(p => p.AddChildContent("Esc"));
        Render<Kbd>(p => p.Add(x => x.Label, "Escape key").AddChildContent("Esc"));

        Render<OverlayContainer>(p => p.Add(x => x.Open, false).Add(x => x.Label, "O"));
        Render<OverlayContainer>(p => p.Add(x => x.Open, true).Add(x => x.Label, "O"));

        Render<Panel>(p => p.AddChildContent("P"));
        Render<Panel>(p => p.Add(x => x.Label, "Panel").AddChildContent("P"));

        Render<PhaseBanner>(p => p.AddChildContent("Beta"));
        Render<PhaseBanner>(p => p.Add(x => x.Label, "Phase").AddChildContent("Beta"));

        Render<Tile>(p => p.AddChildContent("T"));
        Render<Tile>(p => p.Add(x => x.Label, "Tile").AddChildContent("T"));

        Render<BeachBall>(p => p.Add(x => x.Label, "Busy").Add(x => x.Active, false));
        Render<BeachBall>(p => p.Add(x => x.Label, "Busy").Add(x => x.Active, true));

        Render<BodyMap>(p => p.Add(x => x.Label, "Pain").Add(x => x.Regions, [new BodyMapRegion("arm", "Arm")]));
        Render<BodyMap>(p => p.Add(x => x.Label, "Pain").Add(x => x.Regions, [new BodyMapRegion("arm", "Arm")]).Add(x => x.Drawing, _ => b => b.AddContent(0, "svg")));

        Render<BreadcrumbListItem>(p => p.Add(x => x.Current, false).AddChildContent("Home"));
        Render<BreadcrumbListItem>(p => p.Add(x => x.Current, true).AddChildContent("Here"));

        Render<CheckListItem>(p => p.AddChildContent("A"));
        Render<CheckListItem>(p => p.Add(x => x.Label, "Item").Add(x => x.Checked, true).AddChildContent("A"));

        Render<Citation>(p => p.AddChildContent("Ref"));
        Render<Citation>(p => p.Add(x => x.Label, "Source").AddChildContent("Ref"));

        Render<FeatureCard>(p => p.Add(x => x.Heading, "Title"));
        Render<FeatureCard>(p => p.Add(x => x.Heading, "Title").Add(x => x.ImageUrl, "/a.png").Add(x => x.ImageAlt, "Alt").Add(x => x.Description, "Desc"));

        Render<Grid>(p => p.Add(x => x.Columns, "1fr 2fr"));
        Render<Grid>(p => p.Add(x => x.Columns, "3"));
        Render<Grid>(p => p.Add(x => x.MinColumnWidth, "12rem"));

        Render<Header>(p => p.AddChildContent("H"));
        Render<Header>(p => p.Add(x => x.Label, "Site header").AddChildContent("H"));

        Render<InfoState>();
        Render<InfoState>(p => p.Add(x => x.Title, "Empty"));

        Render<KanbanTableBody>(p => p.AddChildContent(""));
        Render<KanbanTableBody>(p => p.Add(x => x.Label, "Cards").AddChildContent(""));

        Render<MedicalBanner>(p => p.Add(x => x.Label, "").AddChildContent("Msg"));
        Render<MedicalBanner>(p => p.Add(x => x.Label, "Alert").AddChildContent("Msg"));

        Render<NumericRatingScalePicker>(p => p.Add(x => x.Label, "Pain").Add(x => x.Min, 0).Add(x => x.Max, 3).Add(x => x.Required, true));

        Render<RedAmberGreenView>(p => p.Add(x => x.Value, ""));
        Render<RedAmberGreenView>(p => p.Add(x => x.Value, "red").Add(x => x.Label, "Status").AddChildContent("High"));

        Render<SectionListItem>(p => p.Add(x => x.Current, false).AddChildContent("A"));
        Render<SectionListItem>(p => p.Add(x => x.Current, true).AddChildContent("B"));

        Render<SegmentGroupItem>(p => p.Add(x => x.Checked, false).AddChildContent("A"));
        Render<SegmentGroupItem>(p => p.Add(x => x.Checked, true).Add(x => x.Value, "v").Add(x => x.Label, "L").AddChildContent("B"));

        Render<StepListItem>(p => p.Add(x => x.Current, false).AddChildContent("1"));
        Render<StepListItem>(p => p.Add(x => x.Current, true).AddChildContent("2"));
    }

    [Fact]
    public void Clinical_views_and_record_list_items_cover_optional_fields()
    {
        // ObservationView: all optional branches including partial meter bounds, withdrawn with/without unit, previous with/without label
        Render<ObservationView>(p => p.Add(x => x.Value, "5.2"));
        Render<ObservationView>(p => p
            .Add(x => x.Label, "Potassium")
            .Add(x => x.Value, "5.2")
            .Add(x => x.Unit, "mmol/L")
            .Add(x => x.Interpretation, "high")
            .Add(x => x.FlagLabel, "H")
            .Add(x => x.Range, "3.5-5.0")
            .Add(x => x.Ranges, [new ObservationRange("Adult", "3.5-5.0")])
            .Add(x => x.MeterValue, 5.2)
            .Add(x => x.MeterMin, 2.0)
            .Add(x => x.MeterMax, 7.0)
            .Add(x => x.PreviousValue, "4.8")
            .Add(x => x.PreviousLabel, "prev")
            .Add(x => x.Status, "preliminary")
            .Add(x => x.StatusLabel, "Preliminary"));
        Render<ObservationView>(p => p
            .Add(x => x.Value, "5.2")
            .Add(x => x.MeterValue, 5.2)
            .Add(x => x.MeterMin, 2.0)
            .Add(x => x.PreviousValue, "4.8"));
        Render<ObservationView>(p => p
            .Add(x => x.Value, "5.2")
            .Add(x => x.MeterValue, 5.2)
            .Add(x => x.MeterMin, 2.0)
            .Add(x => x.PreviousValue, "4.8")
            .Add(x => x.Status, "preliminary"));
        Render<ObservationView>(p => p
            .Add(x => x.Value, "5.2")
            .Add(x => x.MeterValue, 5.2)
            .Add(x => x.Status, "entered-in-error")
            .Add(x => x.ShowWithdrawn, true)
            .Add(x => x.StatusLabel, "Entered in error"));
        Render<ObservationView>(p => p
            .Add(x => x.Value, "5.2")
            .Add(x => x.Unit, "mmol/L")
            .Add(x => x.Status, "entered-in-error")
            .Add(x => x.ShowWithdrawn, true)
            .Add(x => x.StatusLabel, "Entered in error"));
        Render<ObservationView>(p => p
            .Add(x => x.Value, "5.2")
            .Add(x => x.Status, "entered-in-error")
            .Add(x => x.StatusLabel, "Withheld"));

        // MedicationView
        Render<MedicationView>(p => p.Add(x => x.Name, "Aspirin"));
        Render<MedicationView>(p => p
            .Add(x => x.Label, "Med")
            .Add(x => x.NameSegments, [new MedicationNameSegment("hydr", false), new MedicationNameSegment("OXY", true)])
            .Add(x => x.Strength, "25 mg")
            .Add(x => x.Form, "tablet")
            .Add(x => x.Route, "oral")
            .Add(x => x.Frequency, "daily")
            .Add(x => x.DosageText, "Take 1"));

        // RecordProvenanceView
        Render<RecordProvenanceView>();
        Render<RecordProvenanceView>(p => p
            .Add(x => x.Label, "Provenance")
            .Add(x => x.Attestation, "attested")
            .Add(x => x.AttestationLabel, "Attested")
            .Add(x => x.Sync, "synced")
            .Add(x => x.SyncLabel, "Synced")
            .Add(x => x.Source, "ehr")
            .Add(x => x.SourceLabel, "EHR")
            .Add(x => x.AuthorLabel, "Dr Smith")
            .Add(x => x.Observed, "2026-01-01")
            .Add(x => x.ObservedLabel, "1 Jan 2026")
            .Add(x => x.Recorded, "2026-01-02")
            .Add(x => x.RecordedLabel, "2 Jan 2026")
            .Add(x => x.VersionLabel, "v2"));

        // Record list items (minimal + full with SubjectLabel)
        Render<DeviceRecordListItem>(p => p.Add(x => x.Device, "Pacemaker"));
        Render<DeviceRecordListItem>(p => p.Add(x => x.SubjectLabel, "Patient").Add(x => x.Device, "Pacemaker").Add(x => x.Status, "active").Add(x => x.StatusLabel, "Active").Add(x => x.Timing, "2025").Add(x => x.TimingLabel, "2025"));

        Render<ImmunizationRecordListItem>(p => p.Add(x => x.Vaccine, "MMR"));
        Render<ImmunizationRecordListItem>(p => p.Add(x => x.SubjectLabel, "Patient").Add(x => x.Vaccine, "MMR").Add(x => x.Occurrence, "2025-01-01").Add(x => x.OccurrenceLabel, "1 Jan 2025").Add(x => x.DoseNumberLabel, "Dose 1").Add(x => x.Status, "completed").Add(x => x.StatusLabel, "Completed").Add(x => x.LotNumber, "L123"));

        Render<MedicationRecordListItem>(p => p.AddChildContent("Aspirin"));
        Render<MedicationRecordListItem>(p => p.Add(x => x.SubjectLabel, "Patient").Add(x => x.Status, "active").Add(x => x.StatusLabel, "Active").Add(x => x.Effective, "2025").Add(x => x.EffectiveLabel, "2025").AddChildContent("Aspirin"));

        Render<ProcedureRecordListItem>(p => p.Add(x => x.Procedure, "Appendectomy"));
        Render<ProcedureRecordListItem>(p => p.Add(x => x.SubjectLabel, "Patient").Add(x => x.Procedure, "Appendectomy").Add(x => x.Status, "completed").Add(x => x.StatusLabel, "Completed").Add(x => x.Performed, "2025").Add(x => x.PerformedLabel, "2025"));

        Render<RecordListItem>(p => p.AddChildContent("Entry"));
        Render<RecordListItem>(p => p.Add(x => x.SubjectLabel, "Patient").Add(x => x.Status, "active").Add(x => x.StatusLabel, "Active").Add(x => x.Updated, "2025").Add(x => x.UpdatedLabel, "2025").Add(x => x.EntryState, "entered-in-error").Add(x => x.EntryStateLabel, "Error").AddChildContent("Entry"));
        Render<RecordListItem>(p => p.Add(x => x.EntryState, "withheld").Add(x => x.EntryStateLabel, "Withheld").AddChildContent("Entry"));
    }
}
