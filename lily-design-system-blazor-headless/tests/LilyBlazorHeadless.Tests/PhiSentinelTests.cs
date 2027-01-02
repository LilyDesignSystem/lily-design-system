using System.Collections;
using System.Reflection;
using System.Text.RegularExpressions;
using AngleSharp.Dom;
using Bunit;
using LilyBlazorHeadless.Components;
using Microsoft.AspNetCore.Components;
using Xunit;

namespace LilyBlazorHeadless.Tests;

// Where a planted value goes (tasks.md P50-T9): a rendered check of the healthcare components against phi-attributes.tsv
// (copied here from the repository root by bin/sync) and PHI.md. bin/check-phi-attributes reads source; this renders each
// component with a synthetic sentinel in every parameter that takes text or a number, found by reflection so a new
// parameter is planted too, then looks at every attribute and every text node, through a record switch and through any
// exception.
public class PhiSentinelTests : BunitContext
{
    private static readonly Dictionary<string, HashSet<string>> Listed = File
        .ReadAllLines(Path.Combine(AppContext.BaseDirectory, "phi-attributes.tsv"))
        .Where(line => line.Length > 0 && !line.StartsWith('#'))
        .Select(line => line.Split('\t'))
        .GroupBy(cells => cells[0])
        .ToDictionary(group => group.Key, group => group.Select(cells => cells[1]).ToHashSet());

    // Relations between elements, built from the consumer's own id, and form field names are skipped, as
    // bin/check-phi-attributes skips them.
    private static readonly Regex Relation = new("^(id|name|for|aria-labelledby|aria-describedby|aria-controls|commandfor|popovertarget)$");
    // A planted number stands alone: the same six digits inside a generated id (a GUID) are chance, not a value.
    private static readonly Regex Sentinel = new(@"zq[AB]\d+q|(?<![0-9a-f])9[12]7\d{3}(?![0-9a-f])");
    private static readonly Regex OfTheFirstRecord = new(@"zqA\d+q|(?<![0-9a-f])917\d{3}(?![0-9a-f])");

    public PhiSentinelTests() => JSInterop.Mode = JSRuntimeMode.Loose;

    private static Type Component(string slug)
    {
        var name = string.Concat(slug.Split('-').Select(part => char.ToUpperInvariant(part[0]) + part[1..]));
        return typeof(ObservationView).Assembly.GetType($"LilyBlazorHeadless.Components.{name}", throwOnError: true)!;
    }

    private sealed class Planted(string run)
    {
        private int next;
        public string Text() => $"zq{run}{next++}q";
        public int Number() => (run == "A" ? 917000 : 927000) + next++;
    }

    /// <summary>A record of the component's own, such as a suggestion or a range, with every text planted.</summary>
    private static object Record(Type type, Planted planted)
    {
        var constructor = type.GetConstructors().OrderByDescending(c => c.GetParameters().Length).First();
        return constructor.Invoke(constructor.GetParameters().Select(parameter =>
            parameter.ParameterType == typeof(string) ? planted.Text()
            : parameter.ParameterType == typeof(bool) ? true
            : parameter.HasDefaultValue ? parameter.DefaultValue
            : null).ToArray());
    }

    // The state words a component accepts, where a planted value would be refused.
    private static object? Given(string slug, string name) => (slug, name) switch
    {
        ("medical-banner", "Type") => "warning",
        ("medical-banner", "Live") => "polite",
        ("international-patient-summary-section", "Section") => "allergies",
        ("international-patient-summary-section", "Status") => "known",
        ("international-patient-summary-section", "Level") => "required",
        _ => null,
    };

    private static Dictionary<string, object> Parameters(string slug, string run)
    {
        var planted = new Planted(run);
        var parameters = new Dictionary<string, object>();
        foreach (var property in Component(slug).GetProperties())
        {
            if (property.GetCustomAttribute<ParameterAttribute>() is not { CaptureUnmatchedValues: false }) continue;
            var name = property.Name;
            if (name is "CssClass") continue;
            var type = Nullable.GetUnderlyingType(property.PropertyType) ?? property.PropertyType;
            object? value = Given(slug, name);
            if (value is not null) { }
            else if (type == typeof(string)) value = planted.Text();
            else if (type == typeof(double)) value = (double)planted.Number();
            else if (type == typeof(int)) value = name switch { "HeadingLevel" => 3, "Min" => 0, "Max" => 10, "EntryCount" => 1, _ => planted.Number() };
            else if (type == typeof(bool)) value = name is "Open" or "Dismissible" or "Required" ? true : null;
            else if (type == typeof(RenderFragment))
                value = name == "ChildContent" ? (RenderFragment)(builder => builder.AddContent(0, "child")) : null;
            else if (type == typeof(IReadOnlyList<string>)) value = new[] { planted.Text() };
            else if (type == typeof(IReadOnlyDictionary<string, string>))
                value = new Dictionary<string, string>
                {
                    ["medications"] = planted.Text(),
                    ["allergies"] = planted.Text(),
                    ["problems"] = planted.Text(),
                };
            else if (type == typeof(IReadOnlyList<IpsSectionEntry>))
                value = new[] { new IpsSectionEntry("allergies", planted.Text(), "known") };
            else if (type.IsGenericType && type.GetGenericTypeDefinition() == typeof(IReadOnlyList<>))
            {
                var item = type.GetGenericArguments()[0];
                var list = (IList)Activator.CreateInstance(typeof(List<>).MakeGenericType(item))!;
                list.Add(Record(item, planted));
                value = list;
            }
            if (value is not null) parameters[name] = value;
        }
        return parameters;
    }

    private IRenderedComponent<DynamicComponent> Show(string slug, IDictionary<string, object> parameters) =>
        Render<DynamicComponent>(p => p.Add(x => x.Type, Component(slug)).Add(x => x.Parameters, parameters));

    private static IEnumerable<IElement> Elements(IRenderedComponent<DynamicComponent> cut) =>
        cut.Nodes.OfType<IElement>().SelectMany(root => root.QuerySelectorAll("*").Prepend(root));

    private static string Text(IRenderedComponent<DynamicComponent> cut) =>
        string.Concat(cut.Nodes.Select(node => node.TextContent));

    [Fact]
    public void A_planted_value_reaches_only_the_attributes_listed_for_its_component()
    {
        var unlisted = new SortedSet<string>();
        var reached = 0;
        foreach (var slug in Listed.Keys)
        {
            foreach (var element in Elements(Show(slug, Parameters(slug, "A"))))
            {
                foreach (var attribute in element.Attributes)
                {
                    if (!Sentinel.IsMatch(attribute.Value) || Relation.IsMatch(attribute.Name)) continue;
                    if (Listed[slug].Contains(attribute.Name)) reached++;
                    else unlisted.Add($"{slug}: <{element.LocalName}> {attribute.Name}");
                }
            }
        }
        Assert.Empty(unlisted);
        // The sweep is not vacuous: listed attributes do carry the planted values.
        Assert.True(reached > 20, $"only {reached} listed attributes carry a planted value");
    }

    [Theory]
    [InlineData("917004", true)]
    [InlineData("917004 mg", true)]
    [InlineData("dose=927004", true)]
    [InlineData("dropdown-menu-3fa917004bd2", false)]
    [InlineData("dropdown-menu-9170041", false)]
    public void A_planted_number_is_not_found_inside_a_generated_id(string text, bool found) =>
        Assert.Equal(found, Sentinel.IsMatch(text));

    [Fact]
    public void A_record_switch_leaves_nothing_of_the_last_record()
    {
        var kept = new List<string>();
        foreach (var slug in Listed.Keys)
        {
            var cut = Show(slug, Parameters(slug, "A"));
            cut.Render(p => p.Add(x => x.Parameters, Parameters(slug, "B")));
            kept.AddRange(Elements(cut).SelectMany(element => element.Attributes
                .Where(attribute => OfTheFirstRecord.IsMatch(attribute.Value))
                .Select(attribute => $"{slug}: {element.LocalName} {attribute.Name}")));
            if (OfTheFirstRecord.IsMatch(Text(cut))) kept.Add($"{slug}: text");
        }
        Assert.Empty(kept);
    }

    [Theory]
    [InlineData(false)]
    [InlineData(true)]
    public void A_masked_result_shows_only_its_label_and_status_words(bool maskedLater)
    {
        var parameters = Parameters("observation-view", "A");
        var masked = new Dictionary<string, object>(parameters) { ["Status"] = "masked" };
        var cut = Show("observation-view",
            maskedLater ? new Dictionary<string, object>(parameters) { ["Status"] = "final" } : masked);
        if (maskedLater) cut.Render(p => p.Add(x => x.Parameters, masked));
        // HC-C12: what it is (Label) and why it is not shown (StatusLabel).
        var rendered = cut.Markup
            .Replace((string)parameters["Label"], "")
            .Replace((string)parameters["StatusLabel"], "");
        Assert.DoesNotMatch(Sentinel, rendered);
    }

    [Fact]
    public void No_planted_value_is_in_an_exception()
    {
        var said = new List<string>();
        foreach (var slug in Listed.Keys)
        {
            try
            {
                var cut = Show(slug, Parameters(slug, "A"));
                cut.Render(p => p.Add(x => x.Parameters, Parameters(slug, "B")));
            }
            catch (Exception error)
            {
                said.Add(error.ToString());
            }
        }
        Assert.DoesNotContain(said, Sentinel.IsMatch);
    }
}
