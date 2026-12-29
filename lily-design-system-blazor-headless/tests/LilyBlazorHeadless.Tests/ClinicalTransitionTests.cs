using System.Text.Json;
using System.Text.Json.Serialization;
using System.Text.RegularExpressions;
using Bunit;
using LilyBlazorHeadless.Components;
using Microsoft.AspNetCore.Components;
using Xunit;

namespace LilyBlazorHeadless.Tests;

// bin/generate-clinical-transitions exports shared/clinical-transitions.ts to this test project.
public class ClinicalTransitionTests : BunitContext
{
    private record Transition(string Id, string Component, Step[] Steps, string[] Rules, string Finding, string Title);
    private record Step(Dictionary<string, JsonElement> Props, Expected Expect, Entry[]? Entries, ActionStep? Act);
    private record Entry(string Text, string? State);
    private record ActionStep(string? Choose, bool Dismiss);
    // Missing means no dismissal check, JSON null means that no callback may have fired.
    private record Expected(string[]? Shows, string[]? Hides, string[]? Absent, string? Chosen, JsonElement Dismissed);

    private static readonly JsonSerializerOptions Json = new(JsonSerializerDefaults.Web)
    {
        UnmappedMemberHandling = JsonUnmappedMemberHandling.Disallow
    };
    private static readonly Dictionary<string, Transition> Cases = JsonSerializer.Deserialize<Transition[]>(
        File.ReadAllText(Path.Combine(AppContext.BaseDirectory, "clinical-transitions.json")), Json)!.ToDictionary(t => t.Id);

    public static IEnumerable<object[]> Ids => Cases.Keys.Select(id => new object[] { id });

    // HC-C12 HC-C13 HC-C14 HC-C15 HC-C16 HC-C17
    // HC-T1 HC-T2 HC-T3 HC-T4 HC-T5 HC-T6 HC-T7 HC-T8 HC-T9 HC-T10
    [Theory]
    [MemberData(nameof(Ids))]
    public void Updates_one_mounted_component(string id)
    {
        JSInterop.Mode = JSRuntimeMode.Loose;
        var transition = Cases[id];
        var type = transition.Component switch
        {
            "observation-view" => typeof(ObservationView),
            "record-list" => typeof(RecordList),
            "decision-support-card" => typeof(DecisionSupportCard),
            _ => throw new InvalidOperationException(transition.Component)
        };
        // Blazor retains omitted parameters. Reset those the previous step supplied to their component defaults.
        var defaults = Activator.CreateInstance(type)!;
        var parameters = transition.Steps.SelectMany(step => step.Props.Keys).Distinct().ToDictionary(
            key => key, key => type.GetProperty(char.ToUpperInvariant(key[0]) + key[1..])
                ?? throw new InvalidOperationException($"Unknown {type.Name} parameter {key}"));
        var dismissed = new List<string?>();
        IRenderedComponent<DynamicComponent>? cut = null;
        Assert.NotEmpty(transition.Steps);
        foreach (var step in transition.Steps)
        {
            var values = parameters.ToDictionary(pair => pair.Value.Name, pair =>
                step.Props.TryGetValue(pair.Key, out var value)
                    ? value.Deserialize(pair.Value.PropertyType, Json)!
                    : pair.Value.GetValue(defaults)!);
            if (type == typeof(RecordList))
                values[nameof(RecordList.ChildContent)] = Entries(step.Entries ?? []);
            if (type == typeof(DecisionSupportCard))
                values[nameof(DecisionSupportCard.OnDismiss)] = EventCallback.Factory.Create<string?>(this, dismissed.Add);

            if (cut is null)
                cut = Render<DynamicComponent>(p => p.Add(x => x.Type, type).Add(x => x.Parameters, values));
            else
                cut.Render(p => p.Add(x => x.Parameters, values));

            if (step.Act?.Choose is string reason) cut.Find("select").Change(reason);
            if (step.Act?.Dismiss == true)
            {
                Assert.Equal(step.Props["dismissLabel"].GetString(), cut.Find("button[type=submit]").TextContent.Trim());
                cut.Find("form").Submit();
            }
            Check(cut, step.Expect, dismissed);
        }
    }

    private static RenderFragment Entries(Entry[] entries) => builder =>
    {
        foreach (var entry in entries)
        {
            builder.OpenComponent<RecordListItem>(0);
            builder.AddAttribute(1, nameof(RecordListItem.EntryState), entry.State);
            builder.AddAttribute(2, nameof(RecordListItem.ChildContent), (RenderFragment)(b => b.AddContent(0, entry.Text)));
            builder.CloseComponent();
        }
    };

    private static void Check(IRenderedComponent<Microsoft.AspNetCore.Components.IComponent> cut, Expected expected, List<string?> dismissed)
    {
        var text = Regex.Replace(string.Concat(cut.Nodes.Select(node => node.TextContent)), @"\s+", " ");
        var attributes = cut.FindAll("*").SelectMany(el => el.Attributes).Select(a => a.Value).ToArray();
        foreach (var words in expected.Shows ?? []) Assert.Contains(words, text);
        foreach (var words in expected.Hides ?? [])
        {
            Assert.DoesNotContain(words, text);
            Assert.DoesNotContain(attributes, value => value.Contains(words));
        }
        foreach (var selector in expected.Absent ?? []) Assert.Empty(cut.FindAll(selector));
        if (expected.Chosen is not null)
            Assert.Equal(expected.Chosen, cut.Find("select").GetAttribute("value") ?? "");
        if (expected.Dismissed.ValueKind == JsonValueKind.Null)
            Assert.Empty(dismissed);
        else if (expected.Dismissed.ValueKind != JsonValueKind.Undefined)
            Assert.Equal(expected.Dismissed.GetString(), dismissed.Last());
    }
}
