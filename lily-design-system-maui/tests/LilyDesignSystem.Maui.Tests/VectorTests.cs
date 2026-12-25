using System.Text.Json;
using LilyDesignSystem.Maui.Core;

namespace LilyDesignSystem.Maui.Tests;

// The MAUI core against shared/vectors, the cases every platform's port must agree on (tasks.md P43-T3).
public class VectorTests
{
    private static IEnumerable<JsonElement> Cases(string module, string fn)
    {
        var path = Path.Combine(AppContext.BaseDirectory, "vectors", $"{module}.json");
        using var doc = JsonDocument.Parse(File.ReadAllText(path));
        return doc.RootElement.GetProperty("cases").EnumerateArray()
            .Where(c => c.GetProperty("fn").GetString() == fn)
            .Select(c => c.Clone())
            .ToList();
    }

    [Fact]
    public void WheelPickerMoveKeys()
    {
        var cases = Cases("wheel-picker", "wheelMoveKey").ToList();
        Assert.NotEmpty(cases);
        foreach (var c in cases)
        {
            var args = c.GetProperty("args");
            var orientation = args.GetArrayLength() > 1 ? args[1].GetString()! : "vertical";
            var rtl = args.GetArrayLength() > 2 && args[2].GetBoolean();
            Assert.Equal(c.GetProperty("expected").GetString(), WheelPickerKeys.MoveKey(args[0].GetString()!, orientation, rtl));
        }
    }

    [Fact]
    public void WheelPickerPrefix()
    {
        var cases = Cases("wheel-picker", "nextWheelPrefix").ToList();
        Assert.NotEmpty(cases);
        foreach (var c in cases)
        {
            var args = c.GetProperty("args");
            // The native control uses a fixed timeout.
            if (args.GetArrayLength() > 3 && args[3].GetInt64() != WheelPickerKeys.TypeaheadResetMs) continue;
            var previous = (args[0].GetProperty("prefix").GetString()!, args[0].GetProperty("at").GetInt64());
            var actual = WheelPickerKeys.NextPrefix(previous, args[1].GetString()!, args[2].GetInt64());
            var expected = c.GetProperty("expected");
            Assert.Equal((expected.GetProperty("prefix").GetString(), expected.GetProperty("at").GetInt64()), actual);
        }
    }

    [Theory]
    [InlineData("nextWheelIndex")]
    [InlineData("wheelTypeaheadIndex")]
    public void WheelPickerNavigation(string fn)
    {
        // The native API takes integer positions and page sizes. Run the valid
        // moves, including pages larger than the native integer range.
        var cases = Cases("wheel-picker", fn).Where(c => !c.TryGetProperty("throws", out _)).ToList();
        Assert.NotEmpty(cases);
        foreach (var c in cases)
        {
            var args = c.GetProperty("args");
            var options = args[0].EnumerateArray().Select(item => new WheelPickerOption(
                item.GetProperty("value").GetString()!,
                item.GetProperty("label").GetString()!,
                item.TryGetProperty("disabled", out var disabled) && disabled.GetBoolean())).ToArray();
            var current = args[1].GetInt32();
            var key = args[2].GetString()!;
            var loop = args.GetArrayLength() > 3 && args[3].TryGetProperty("loop", out var wrap) && wrap.GetBoolean();
            var page = args.GetArrayLength() > 3 && args[3].TryGetProperty("pageSize", out var size)
                ? (int)Math.Min(int.MaxValue, size.GetDouble()) : 5;
            var actual = fn == "nextWheelIndex"
                ? WheelPickerKeys.NextIndex(options, current, key, loop, page)
                : WheelPickerKeys.TypeaheadIndex(options, current, key);
            Assert.Equal(c.GetProperty("expected").GetInt32(), actual);
        }
    }

    [Fact]
    public void IpsSectionCodes()
    {
        var cases = Cases("ips-sections", "ipsSectionCode").ToList();
        Assert.NotEmpty(cases);
        foreach (var c in cases)
        {
            var key = c.GetProperty("args")[0].GetString()!;
            var expected = c.GetProperty("expected");
            Assert.Equal(expected.ValueKind == JsonValueKind.Null ? null : expected.GetString(), IpsSections.Code(key));
        }
    }

    [Fact]
    public void IpsSectionIsRequired()
    {
        var cases = Cases("ips-sections", "ipsSectionIsRequired").ToList();
        Assert.NotEmpty(cases);
        foreach (var c in cases)
            Assert.Equal(c.GetProperty("expected").GetBoolean(), IpsSections.IsRequired(c.GetProperty("args")[0].GetString()!));
    }

    [Fact]
    public void IpsMissingRequired()
    {
        var cases = Cases("ips-sections", "ipsMissingRequired").ToList();
        Assert.NotEmpty(cases);
        foreach (var c in cases)
        {
            var sections = c.GetProperty("args")[0].EnumerateArray()
                .Select(s => new IpsSectionEntry(s.GetProperty("key").GetString()!, "", "known", null))
                .ToList();
            var expected = c.GetProperty("expected").EnumerateArray().Select(e => e.GetString()!).ToList();
            Assert.Equal(expected, IpsSections.MissingRequired(sections));
        }
    }

    [Fact]
    public void HasWords()
    {
        var cases = Cases("clinical-format", "hasWords").ToList();
        Assert.NotEmpty(cases);
        foreach (var c in cases)
        {
            var arg = c.GetProperty("args")[0];
            Assert.Equal(c.GetProperty("expected").GetBoolean(), ClinicalFormat.HasWords(arg.ValueKind == JsonValueKind.Null ? null : arg.GetString()));
        }
    }

    [Fact]
    public void HtmlDuration()
    {
        var cases = Cases("clinical-format", "htmlDuration").ToList();
        Assert.NotEmpty(cases);
        foreach (var c in cases)
        {
            var arg = c.GetProperty("args")[0];
            var got = ClinicalFormat.HtmlDuration(arg.ValueKind == JsonValueKind.Null ? null : arg.GetString());
            var expected = c.GetProperty("expected");
            if (expected.ValueKind == JsonValueKind.Null) Assert.Null(got);
            else
            {
                Assert.NotNull(got);
                Assert.Equal(expected.GetProperty("datetime").GetString(), got.Datetime);
                Assert.Equal(expected.GetProperty("negative").GetBoolean(), got.Negative);
            }
        }
    }

    [Fact]
    public void PartialDatePrecision()
    {
        var cases = Cases("clinical-format", "partialDatePrecision").Where(c => !c.TryGetProperty("throws", out _)).ToList();
        Assert.NotEmpty(cases);
        foreach (var c in cases)
            Assert.Equal(c.GetProperty("expected").GetString(), ClinicalFormat.PartialDatePrecision(c.GetProperty("args")[0].GetString()!).ToString().ToLowerInvariant());
    }
}
