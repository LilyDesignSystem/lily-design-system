using LilyDesignSystem.Maui.Core;
using Microsoft.Maui.Controls;

namespace LilyDesignSystem.Maui.Tests;

// The MAUI form parts (tasks.md P62-T3), read from what MAUI hands the platform screen reader. Announcements go to a
// RecordingAnnouncer, so these run with the other announcer tests, one at a time.
[Collection("announcer")]
public class FormPartsControlTests
{
    [Fact]
    public void ReentrantAndReplacedRowsDoNotAnnounceSupersededChanges()
    {
        var previous = LilyAnnouncer.Current;
        var spoken = new RecordingAnnouncer();
        try
        {
            LilyAnnouncer.Current = spoken;
            var rows = new RepeatableFieldset<string>
            {
                NewItem = () => "A",
                AddedLabel = n => $"Added {n}",
                RemovedLabel = n => $"Removed {n}",
            };
            var changes = 0;
            rows.ItemsChanged += (_, _) =>
            {
                if (++changes == 1) rows.RemoveButtons[0].SendClicked();
                if (changes == 3) rows.Items = ["Replacement"];
            };
            rows.AddButton.SendClicked();
            Assert.Empty(rows.Items);
            Assert.Equal(["Removed 1"], spoken.Spoken);
            rows.AddButton.SendClicked();
            Assert.Equal(["Replacement"], rows.Items);
            Assert.Equal(["Removed 1"], spoken.Spoken);
        }
        finally
        {
            LilyAnnouncer.Current = previous;
        }
    }

    [Fact]
    public void StaleButtonsCannotDeleteAnInPlaceReplacementOrReportAChange()
    {
        var rows = new List<string> { "A", "B", "C" };
        var fieldset = new RepeatableFieldset<string> { Items = rows };
        var changes = 0;
        fieldset.ItemsChanged += (_, _) => changes++;
        rows.RemoveAt(0);
        fieldset.RemoveButtons[2].SendClicked();
        Assert.Equal(2, fieldset.RemoveButtons.Count);
        rows[1] = "D";
        fieldset.RemoveButtons[1].SendClicked();
        Assert.Equal(["B", "D"], rows);
        Assert.Equal(0, changes);
        fieldset.RemoveButtons[1].SendClicked();
        Assert.Equal(["B"], rows);
        Assert.Equal(1, changes);
    }

    [Fact]
    public void ReplacingAnItemInPlaceDuringCreationCancelsThePendingAdd()
    {
        var rows = new List<string> { "A" };
        var fieldset = new RepeatableFieldset<string> { Items = rows, Max = 2 };
        fieldset.NewItem = () =>
        {
            rows[0] = "B";
            return "stale";
        };
        var changes = 0;
        fieldset.ItemsChanged += (_, _) => changes++;
        fieldset.AddButton.SendClicked();
        Assert.Equal(["B"], rows);
        Assert.Equal(0, changes);
        fieldset.RemoveButtons[0].SendClicked();
        Assert.Empty(rows);
        Assert.Equal(1, changes);
    }

    [Fact]
    public void AFactoryReplacingTheListCannotAppendToRetiredRows()
    {
        var rows = new List<string> { "A" };
        var fieldset = new RepeatableFieldset<string> { Items = rows, Max = 2 };
        fieldset.NewItem = () =>
        {
            fieldset.Items = ["B", "C"];
            return "stale";
        };
        var changes = 0;
        fieldset.ItemsChanged += (_, _) => changes++;
        fieldset.AddButton.SendClicked();
        Assert.Equal(["A"], rows);
        Assert.Equal(["B", "C"], fieldset.Items);
        Assert.Equal(0, changes);
    }

    [Fact]
    public void ADetachedRemoveButtonCannotDeleteTheReplacementRow()
    {
        var fieldset = new RepeatableFieldset<string> { Items = ["a", "b", "c"] };
        var old = fieldset.RemoveButtons[0];
        var changes = 0;
        fieldset.ItemsChanged += (_, _) => changes++;
        old.SendClicked();
        old.SendClicked();
        Assert.Equal(["b", "c"], fieldset.Items);
        Assert.Equal(1, changes);
        var last = fieldset.RemoveButtons[1];
        fieldset.Items = ["d"];
        last.SendClicked();
        Assert.Equal(["d"], fieldset.Items);
        fieldset.RemoveButtons[0].SendClicked();
        Assert.Empty(fieldset.Items);
        Assert.Equal(2, changes);
    }

    [Fact]
    public void ADateFieldsPartsAreInTheReadersOrder_SpokenWithTheDate_AndJoinToIso()
    {
        var field = new DateField { Label = "Date of birth", DayLabel = "Day", MonthLabel = "Month", YearLabel = "Year", Order = "dmy", Error = "Enter a date" };
        Assert.Equal(["day", "month", "year"], field.PartEntries.Keys);
        Assert.Equal("Date of birth\nDay\nEnter a date", SemanticProperties.GetDescription(field.PartEntries["day"]));
        field.PartEntries["day"].Text = "3";
        field.PartEntries["month"].Text = "2";
        Assert.Equal("", field.Value);
        field.PartEntries["year"].Text = "1949";
        Assert.Equal("1949-02-03", field.Value);
        field.Value = "2000-12-25";
        Assert.Equal("25", field.PartEntries["day"].Text);
        Assert.Empty(field.Warnings());
        Assert.Equal(2, new DateField { YearLabel = "Year" }.Warnings().Count);
    }

    [Fact]
    public void DateWarningsRequireSpokenLabelsOnlyForShownParts()
    {
        var field = new DateField { DayLabel = "\u3000", MonthLabel = "\t\u00a0", YearLabel = "  年  " };
        Assert.Equal(2, field.Warnings().Count);
        field.Precision = "month";
        Assert.Single(field.Warnings());
        field.Precision = "year";
        Assert.Empty(field.Warnings());
    }

    [Fact]
    public void DateHelpAndErrorChangesKeepTheEditingControlAndItsCurrentText()
    {
        var field = new DateField { Label = "Date", DayLabel = "Day", Description = "Example" };
        var day = field.PartEntries["day"];
        day.Text = "7";
        field.Error = "  必須  ";
        Assert.Same(day, field.PartEntries["day"]);
        Assert.Equal("Date\nDay\nExample\n  必須  ", SemanticProperties.GetDescription(day));
        field.Description = "\t";
        field.Error = "\u3000";
        field.DayLabel = "日";
        Assert.Equal("Date\n日", SemanticProperties.GetDescription(day));
        Assert.Equal("7", day.Text);
        field.Value = "2001-02-03";
        Assert.Equal("03", day.Text);
    }

    [Fact]
    public void ReapplyingDateSettingsPreservesTheDraftAndItsEditingControl()
    {
        var field = new DateField { Order = "dmy" };
        var day = field.PartEntries["day"];
        day.Text = "7";
        field.Order = "dmy";
        field.Precision = "day";
        Assert.Same(day, field.PartEntries["day"]);
        Assert.Equal("7", day.Text);
        field.Precision = "month";
        Assert.Equal("", field.PartEntries["month"].Text);
        field.Precision = "day";
        Assert.Equal("", field.PartEntries["day"].Text);
    }

    [Fact]
    public void AnInvalidDateSettingLeavesTheOriginalControlsUsable()
    {
        var field = new DateField { Value = "2024-02-29", Order = "dmy" };
        var day = field.PartEntries["day"];
        Assert.Throws<FormPartsException>(() => field.Order = "unknown");
        Assert.Equal("dmy", field.Order);
        Assert.Throws<FormPartsException>(() => field.Precision = "week");
        Assert.Equal("day", field.Precision);
        Assert.Same(day, field.PartEntries["day"]);
        day.Text = "28";
        Assert.Equal("2024-02-28", field.Value);
    }

    [Fact]
    public void AnExternalDateFillsEntriesWithoutWritingAPaddedValueBack()
    {
        var field = new DateField { Value = "7-2-3" };
        Assert.Equal("7-2-3", field.Value);
        Assert.Equal("3", field.PartEntries["day"].Text);
        field.PartEntries["day"].Text = "4";
        Assert.Equal("0007-02-04", field.Value);
    }

    [Fact]
    public void ADatePartRemovedByPrecisionCannotChangeTheDate()
    {
        var field = new DateField { Value = "2020-12-31" };
        var year = field.PartEntries["year"];
        field.Precision = "year";
        field.Value = "2024";
        year.Text = "1999";
        Assert.Equal("2024", field.Value);
        Assert.Equal("2024", field.PartEntries["year"].Text);
    }

    [Fact]
    public void ReplacingAFieldControlRestoresItsOwnDescriptionUnlessTheAppChangedIt()
    {
        var entry = new Entry();
        SemanticProperties.SetDescription(entry, "Original");
        var field = new Field { Label = "First", Control = entry };
        field.Error = "Check";
        var next = new Entry();
        field.Control = next;
        Assert.Equal("Original", SemanticProperties.GetDescription(entry));
        Assert.Equal("First\nCheck", SemanticProperties.GetDescription(next));
        SemanticProperties.SetDescription(next, "App update");
        field.Control = null;
        Assert.Equal("App update", SemanticProperties.GetDescription(next));
    }

    [Fact]
    public void UpdatingQuantityHelpKeepsTheSelectionAndReadsTheCurrentSingleUnit()
    {
        var input = new QuantityInput
        {
            Label = "Mass",
            MagnitudeLabel = "Amount",
            UnitLabel = "Unit",
            Units = [new("kg", "kilograms"), new("lb", "pounds")],
            Unit = "lb",
        };
        var picker = Assert.Single(Assert.Single(input.Children.OfType<HorizontalStackLayout>()).Children.OfType<Picker>());
        var source = picker.ItemsSource;
        input.Error = "Check";
        input.UnitLabel = "\u3000";
        Assert.Same(source, picker.ItemsSource);
        Assert.Equal(1, picker.SelectedIndex);
        Assert.True(string.IsNullOrEmpty(SemanticProperties.GetDescription(picker)));
        input.Error = "\t";
        input.Magnitude.Text = "500";
        var changes = new List<string>();
        input.UnitChanged += (_, _) => changes.Add(input.Unit);
        input.Units = [new("lb", "pounds"), new("kg", "kilograms")];
        Assert.Equal(0, picker.SelectedIndex);
        Assert.Empty(changes);
        input.Units = [new("g", "  グラム  ", 0, 400)];
        Assert.Equal(["g"], changes);
        Assert.Equal("g", input.Unit);
        Assert.Equal("above-maximum", input.Problem);
        Assert.Equal("500", input.Magnitude.Text);
        Assert.Equal("Mass\nAmount\n  グラム  ", SemanticProperties.GetDescription(input.Magnitude));
    }

    [Fact]
    public void AQuantityIsSpokenWithItsName_KeepsToItsUnitsLimits_AndOffersUnitsWhenThereAreMore()
    {
        var input = new QuantityInput
        {
            Label = "Your weight",
            MagnitudeLabel = "Weight",
            UnitLabel = "Weight unit",
            Units = [new("kg", "kilograms", 1, 400), new("lb", "pounds", 2, 880)],
        };
        Assert.Equal("kg", input.Unit);
        Assert.Equal("Your weight\nWeight", SemanticProperties.GetDescription(input.Magnitude));
        input.Magnitude.Text = "500";
        Assert.Equal("above-maximum", input.Problem);
        var unitChanges = 0;
        input.UnitChanged += (_, _) => unitChanges++;
        input.Unit = "lb";
        input.Unit = "lb";
        Assert.Equal(1, unitChanges);
        Assert.Null(input.Problem);
        input.Magnitude.Text = "";
        Assert.Equal("empty", input.Problem);

        var height = new QuantityInput { Label = "Your height", MagnitudeLabel = "Height", Units = [new("cm", "centimetres")] };
        Assert.Equal("Your height\nHeight\ncentimetres", SemanticProperties.GetDescription(height.Magnitude));
    }

    [Fact]
    public void QuantityErrorsAnnounceOnlyChangesWhileLoadedAndCanRecurAfterClearing()
    {
        var previous = LilyAnnouncer.Current;
        var spoken = new RecordingAnnouncer();
        try
        {
            LilyAnnouncer.Current = spoken;
            var input = new QuantityInput { Label = "Weight", Error = "Missing" };
            input.SetError("Missing", loaded: true);
            input.SetError("\u3000", loaded: true);
            Assert.Empty(spoken.Spoken);
            input.SetError("  Too high  ", loaded: true);
            input.SetError("  Too high  ", loaded: true);
            input.SetError(null, loaded: true);
            input.SetError("  Too high  ", loaded: true);
            Assert.Equal(["  Too high  ", "  Too high  "], spoken.Spoken);
        }
        finally
        {
            LilyAnnouncer.Current = previous;
        }
    }

    [Fact]
    public void RepeatableFieldsetSkipsBlankAnnouncementsButKeepsTheAppsSpacing()
    {
        var previous = LilyAnnouncer.Current;
        var spoken = new RecordingAnnouncer();
        try
        {
            LilyAnnouncer.Current = spoken;
            var fieldset = new RepeatableFieldset<string>
            {
                NewItem = () => "",
                ItemView = (item, _) => new Label { Text = item },
                AddedLabel = _ => "\t\u00A0",
                RemovedLabel = _ => "\u3000",
            };
            fieldset.AddButton.SendClicked();
            Assert.Single(fieldset.Items);
            fieldset.RemoveButtons[0].SendClicked();
            Assert.Empty(fieldset.Items);
            Assert.Empty(spoken.Spoken);
            fieldset.AddedLabel = _ => "  追加しました  ";
            fieldset.AddButton.SendClicked();
            Assert.Equal(["  追加しました  "], spoken.Spoken);
        }
        finally
        {
            LilyAnnouncer.Current = previous;
        }
    }

    [Fact]
    public void ARepeatableFieldsetAddsAndRemovesWithinItsLimits_AndAnnouncesEachChange()
    {
        var spoken = new RecordingAnnouncer();
        LilyAnnouncer.Current = spoken;
        var changes = 0;
        var fieldset = new RepeatableFieldset<string>
        {
            Legend = "Medicines",
            Items = ["Ramipril"],
            NewItem = () => "",
            ItemView = (item, _) => new Label { Text = item },
            ItemLegend = n => $"Medicine {n}",
            AddLabel = "Add a medicine",
            RemoveLabel = n => $"Remove medicine {n}",
            Min = 1,
            Max = 2,
            AddedLabel = n => $"Medicine {n} added",
            RemovedLabel = n => $"Medicine {n} removed",
        };
        fieldset.ItemsChanged += (_, _) => changes++;
        Assert.Empty(fieldset.RemoveButtons);
        Assert.True(fieldset.AddButton.IsEnabled);
        fieldset.AddButton.SendClicked();
        Assert.Equal(2, fieldset.Items.Count);
        Assert.False(fieldset.AddButton.IsEnabled);
        Assert.Equal(["Remove medicine 1", "Remove medicine 2"], fieldset.RemoveButtons.Select(b => b.Text));
        fieldset.RemoveButtons[1].SendClicked();
        Assert.Equal(["Ramipril"], fieldset.Items);
        Assert.Equal(["Medicine 2 added", "Medicine 2 removed"], spoken.Spoken);
        Assert.Equal(2, changes);
    }

    [Fact]
    public void EachStepIsOneStopSayingItsStatusInWords()
    {
        var list = new StepList
        {
            Label = "Questions",
            Steps = ["About you", "Medicines", "Check"],
            Current = 1,
            StatusLabel = s => s switch { "finished" => "Done", "in-progress" => "Now", _ => "To do" },
        };
        Assert.Equal(
            ["About you\nDone", "Medicines\nNow", "Check\nTo do"],
            list.Children.Select(c => SemanticProperties.GetDescription((BindableObject)c)));
        Assert.Contains("step-list-item-in-progress", ((VisualElement)list.Children[1]).StyleClass!);
        Assert.Equal(["waiting", "waiting"], StepList.Statuses(2, -1));
    }
}
