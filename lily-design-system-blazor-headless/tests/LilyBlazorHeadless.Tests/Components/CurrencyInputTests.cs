using Bunit;
using LilyBlazorHeadless.Components;
using Xunit;

namespace LilyBlazorHeadless.Tests.Components;

public class CurrencyInputTests : TestContext
{
    [Fact]
    public void Renders_with_kebab_base_class()
    {
        var cut = RenderComponent<CurrencyInput>(p => p.Add(x => x.CurrencyCode, "EUR"));
        var root = cut.Find(".currency-input");
        Assert.NotNull(root);
    }

    [Fact]
    public void CssClass_is_appended_to_kebab_base_class()
    {
        var cut = RenderComponent<CurrencyInput>(p => p
            .Add(x => x.CurrencyCode, "EUR")
            .Add(x => x.CssClass, "extra"));
        var root = cut.Find(".currency-input");
        Assert.Contains("extra", root.GetAttribute("class"));
    }

    [Fact]
    public void AdditionalAttributes_pass_through_to_root()
    {
        var cut = RenderComponent<CurrencyInput>(p => p
            .Add(x => x.CurrencyCode, "EUR")
            .AddUnmatched("data-test", "value"));
        var root = cut.Find(".currency-input");
        Assert.Equal("value", root.GetAttribute("data-test"));
    }

    [Fact]
    public void CurrencyCode_is_rendered_as_data_attribute()
    {
        var cut = RenderComponent<CurrencyInput>(p => p
            .Add(x => x.CurrencyCode, "JPY"));
        Assert.Equal("JPY", cut.Find(".currency-input").GetAttribute("data-currency-code"));
    }

    [Fact]
    public void CurrencyCode_is_never_defaulted()
    {
        var cut = RenderComponent<CurrencyInput>(p => { });
        var root = cut.Find(".currency-input");
        Assert.Null(root.GetAttribute("data-currency-code"));
        Assert.DoesNotContain("USD", cut.Markup);
    }

    // tasks.md P54-T2: an optional Locale reads the text with that culture's separators; unreadable text says why and stays.

    private IRenderedComponent<CurrencyInput> Typed(string? locale, string code, string text, double? value = null)
    {
        var cut = RenderComponent<CurrencyInput>(p => p.Add(x => x.CurrencyCode, code).Add(x => x.Locale, locale).Add(x => x.Value, value));
        cut.Find("input").Change(text);
        return cut;
    }

    [Theory]
    [InlineData("12,50", 12.5)]
    [InlineData("1 234,5", 1234.5)]
    [InlineData("1\u202f234,5", 1234.5)]
    [InlineData("0", 0.0)]
    [InlineData("\u221212,5", -12.5)]
    public void French_text_is_read_with_French_separators(string text, double expected)
    {
        var cut = Typed("fr-FR", "EUR", text);
        Assert.Equal(expected, cut.Instance.Value);
        Assert.Equal(text, cut.Find("input").GetAttribute("value"));
        Assert.Null(cut.Find("input").GetAttribute("data-amount-invalid"));
    }

    [Fact]
    public void Blank_is_no_amount_and_nothing_wrong()
    {
        var cut = Typed("fr-FR", "EUR", "  ", 5);
        Assert.Null(cut.Instance.Value);
        Assert.Null(cut.Find("input").GetAttribute("data-amount-invalid"));
    }

    [Fact]
    public void A_zero_decimal_currency_refuses_decimals_and_keeps_the_text()
    {
        var cut = Typed("ja-JP", "JPY", "12.5");
        Assert.Null(cut.Instance.Value);
        Assert.Equal("decimals", cut.Find("input").GetAttribute("data-amount-invalid"));
        Assert.Equal("12.5", cut.Find("input").GetAttribute("value"));
        Assert.Equal(500.0, Typed("ja-JP", "JPY", "500").Instance.Value);
    }

    [Fact]
    public void A_full_stop_is_not_a_French_decimal_mark()
    {
        var cut = Typed("fr-FR", "EUR", "12.50");
        Assert.Null(cut.Instance.Value);
        Assert.Equal("not-a-number", cut.Find("input").GetAttribute("data-amount-invalid"));
    }

    [Theory]
    [InlineData("en-GB", "GBP", "1,234.5", 1234.5)]
    [InlineData(null, "EUR", "12.50", 12.5)]
    public void Other_locales_and_no_locale(string? locale, string code, string text, double expected) =>
        Assert.Equal(expected, Typed(locale, code, text).Instance.Value);

    [Theory]
    [InlineData(null, "12,50")]
    [InlineData("en-GB", "abc")]
    public void Unreadable_text_says_so_rather_than_passing_for_empty(string? locale, string text)
    {
        var cut = Typed(locale, "EUR", text, 5);
        Assert.Null(cut.Instance.Value);
        Assert.Equal("not-a-number", cut.Find("input").GetAttribute("data-amount-invalid"));
        Assert.Equal(text, cut.Find("input").GetAttribute("value"));
    }

    [Fact]
    public void ValueChanged_gets_the_amount_and_a_parent_passing_it_back_keeps_the_text()
    {
        double? seen = -1;
        var cut = RenderComponent<CurrencyInput>(p => p
            .Add(x => x.CurrencyCode, "EUR")
            .Add(x => x.Locale, "fr-FR")
            .Add(x => x.ValueChanged, (double? v) => seen = v));
        cut.Find("input").Change("12,50");
        Assert.Equal(12.5, seen);
        cut.SetParametersAndRender(p => p.Add(x => x.Value, 12.5));
        Assert.Equal("12,50", cut.Find("input").GetAttribute("value"));
    }

    [Fact]
    public void A_parent_that_does_not_pass_Value_back_keeps_the_typed_text()
    {
        var cut = Typed("fr-FR", "EUR", "abc", 5);
        cut.SetParametersAndRender(p => p.Add(x => x.Value, 5));
        Assert.Equal("abc", cut.Find("input").GetAttribute("value"));
        Assert.Equal("not-a-number", cut.Find("input").GetAttribute("data-amount-invalid"));
    }

    [Fact]
    public void A_new_Value_from_outside_replaces_the_text()
    {
        var cut = Typed("fr-FR", "EUR", "abc", 5);
        cut.SetParametersAndRender(p => p.Add(x => x.Value, 7.25));
        Assert.Equal("7,25", cut.Find("input").GetAttribute("value"));
        Assert.Null(cut.Find("input").GetAttribute("data-amount-invalid"));
    }

    // tasks.md P65-T1: a separator where the culture does not put one is refused, never removed.
    [Theory]
    [InlineData("en-GB", "12,50")]
    [InlineData("de-DE", "12.50")]
    [InlineData("fr-FR", "12 50")]
    [InlineData("en-GB", "0,500")]
    [InlineData("en-GB", "1,,234")]
    [InlineData("en-GB", "1.5,0")]
    [InlineData("en-IN", "123,456")]
    [InlineData("en-GB", "1,23,456")]
    [InlineData("en-GB", "1.2.3")]
    [InlineData("en-US-POSIX", "1,234")]
    public void A_misplaced_separator_is_refused(string locale, string text) =>
        Assert.Equal((null, "not-a-number"), AmountText.Read(text, locale, "EUR"));

    [Theory]
    [InlineData("en-GB", "1,234.50", 1234.5)]
    [InlineData("en-IN", "1,23,456.50", 123456.5)]
    public void Grouping_is_read_where_the_culture_puts_it(string locale, string text, double expected) =>
        Assert.Equal(expected, AmountText.Read(text, locale, "EUR").Value);

    // tasks.md P65-T6: what the culture's formatter writes is read back, and so are its own digits.
    [Theory]
    [InlineData("en-GB")]
    [InlineData("de-DE")]
    [InlineData("de-CH")]
    [InlineData("en-IN")]
    [InlineData("es-ES")]
    [InlineData("fr-FR")]
    [InlineData("ar-EG")]
    [InlineData("fa-IR")]
    [InlineData("bn-BD")]
    [InlineData("th-TH")]
    public void Formatter_output_and_native_digits_round_trip(string locale)
    {
        var culture = System.Globalization.CultureInfo.GetCultureInfo(locale);
        foreach (var value in new[] { 0, 12.5, -0.25, 1234.5, -1234567.25, 100000 })
        {
            var grouped = value.ToString("N2", culture);
            Assert.Equal(value, AmountText.Read(grouped, locale, "EUR").Value);
            var plain = value.ToString(culture);
            Assert.Equal(value, AmountText.Read(plain, locale, "EUR").Value);
            var native = string.Concat(grouped.Select(c => char.IsAsciiDigit(c) ? culture.NumberFormat.NativeDigits[c - '0'] : c.ToString()));
            Assert.Equal(value, AmountText.Read(native, locale, "EUR").Value);
        }
    }

    [Fact]
    public void A_prefilled_fraction_is_written_for_the_culture_and_keeps_its_size()
    {
        var cut = RenderComponent<CurrencyInput>(p => p.Add(x => x.CurrencyCode, "EUR").Add(x => x.Locale, "de-DE").Add(x => x.Value, 12.5));
        Assert.Equal("12,5", cut.Find("input").GetAttribute("value"));
        cut.Find("input").Change("12,51");
        Assert.Equal(12.51, cut.Instance.Value);
    }

    [Fact]
    public void Currency_decimals_follow_the_platform_and_default_to_two()
    {
        Assert.Equal(0, AmountText.CurrencyDecimals("JPY"));
        Assert.Equal(2, AmountText.CurrencyDecimals("EUR"));
        Assert.Equal(2, AmountText.CurrencyDecimals("ZZZ"));
    }

    // tasks.md P65-T18: min and max, at and just outside each, with a decimal comma.
    [Theory]
    [InlineData("1,50", null)]
    [InlineData("1,49", "min")]
    [InlineData("1000", null)]
    [InlineData("1000,01", "max")]
    [InlineData("", null)]
    [InlineData("abc", null)]
    public void An_amount_beyond_a_limit_says_which_and_keeps_its_value(string text, string? issue)
    {
        var cut = RenderComponent<CurrencyInput>(p => p.Add(x => x.CurrencyCode, "EUR").Add(x => x.Locale, "fr-FR")
            .Add(x => x.Min, 1.5).Add(x => x.Max, 1000));
        cut.Find("input").Change(text);
        var input = cut.Find("input");
        Assert.Equal(issue, input.GetAttribute("data-amount-out-of-range"));
        Assert.Equal(issue is null ? null : "true", input.GetAttribute("aria-invalid"));
        Assert.Equal("1.5", input.GetAttribute("min"));
        Assert.Equal("1000", input.GetAttribute("max"));
        if (issue is not null) Assert.NotNull(cut.Instance.Value);
    }

    [Fact]
    public void Without_a_locale_a_value_from_outside_is_held_to_the_limits_too()
    {
        var cut = RenderComponent<CurrencyInput>(p => p.Add(x => x.CurrencyCode, "EUR").Add(x => x.Min, 0).Add(x => x.Value, -0.5));
        Assert.Equal("min", cut.Find("input").GetAttribute("data-amount-out-of-range"));
    }

    // tasks.md P65-T5.
    [Fact]
    public void An_edit_its_echo_then_an_undo_shows_the_earlier_value()
    {
        var cut = RenderComponent<CurrencyInput>(p => p.Add(x => x.CurrencyCode, "EUR").Add(x => x.Value, 10));
        cut.Find("input").Change("20");
        cut.SetParametersAndRender(p => p.Add(x => x.Value, 20));
        Assert.Equal("20", cut.Find("input").GetAttribute("value"));
        cut.SetParametersAndRender(p => p.Add(x => x.Value, 10));
        Assert.Equal("10", cut.Find("input").GetAttribute("value"));
    }

    [Fact]
    public void A_parent_that_never_passes_the_value_back_keeps_the_typed_text()
    {
        var cut = RenderComponent<CurrencyInput>(p => p.Add(x => x.CurrencyCode, "EUR").Add(x => x.Value, 10));
        cut.Find("input").Change("105");
        cut.SetParametersAndRender(p => p.Add(x => x.Value, 10));
        Assert.Equal("105", cut.Find("input").GetAttribute("value"));
    }

    // tasks.md P98-T16: without this, "12,50" typed in French is read as 1250 at the next edit in English.
    [Fact]
    public void A_new_locale_writes_a_readable_amount_for_it_and_leaves_other_text()
    {
        var cut = RenderComponent<CurrencyInput>(p => p.Add(x => x.CurrencyCode, "EUR").Add(x => x.Locale, "fr-FR"));
        cut.Find("input").Change("12,50");
        cut.SetParametersAndRender(p => p.Add(x => x.Locale, "en-GB"));
        Assert.Equal("12.5", cut.Find("input").GetAttribute("value"));
        cut.Find("input").Change("abc");
        cut.SetParametersAndRender(p => p.Add(x => x.Locale, "fr-FR"));
        Assert.Equal("abc", cut.Find("input").GetAttribute("value"));
        Assert.Equal("not-a-number", cut.Find("input").GetAttribute("data-amount-invalid"));
    }

    [Theory]
    [InlineData(null, "")]
    [InlineData("fr-FR", "-")]
    [InlineData("en-GB", "")]
    public void OverflowCannotReachTheBindingOrMasqueradeAsARangeError(string? locale, string sign)
    {
        double? reported = 0;
        var cut = RenderComponent<CurrencyInput>(p => p.Add(x => x.CurrencyCode, "EUR")
            .Add(x => x.Locale, locale).Add(x => x.Min, -10).Add(x => x.Max, 10)
            .Add(x => x.ValueChanged, v => reported = v));
        var text = sign + new string('9', 310);
        cut.Find("input").Change(text);
        var field = cut.Find("input");
        Assert.Null(reported);
        Assert.Equal(text, field.GetAttribute("value"));
        Assert.Equal("not-a-number", field.GetAttribute("data-amount-invalid"));
        Assert.False(field.HasAttribute("data-amount-out-of-range"));
        cut.Find("input").Change("5");
        Assert.Equal(5d, reported);
        Assert.False(cut.Find("input").HasAttribute("data-amount-invalid"));
    }

    [Fact]
    public void CurrencyPrecisionFollowsTheDraftAndPreservesItsDecimalSeparator()
    {
        var amounts = new List<double?>();
        var cut = RenderComponent<CurrencyInput>(p => p.Add(x => x.CurrencyCode, "EUR")
            .Add(x => x.Locale, "en-GB").Add(x => x.Max, 10).Add(x => x.ValueChanged, v => amounts.Add(v)));
        var field = cut.Find("input");
        field.Change("2.50");
        cut.SetParametersAndRender(p => p.Add(x => x.CurrencyCode, "JPY"));
        Assert.Equal("decimals", field.GetAttribute("data-amount-invalid"));
        Assert.Equal("2.50", field.GetAttribute("value"));
        cut.SetParametersAndRender(p => p.Add(x => x.CurrencyCode, "EUR"));
        Assert.False(field.HasAttribute("data-amount-invalid"));
        Assert.Equal("2.50", field.GetAttribute("value"));

        cut.SetParametersAndRender(p => p.Add(x => x.Locale, "fr-FR"));
        field.Change("1,234");
        cut.SetParametersAndRender(p => p.Add(x => x.Locale, "en-GB"));
        Assert.False(field.HasAttribute("data-amount-out-of-range"));
        Assert.Equal("1,234", field.GetAttribute("value"));
        cut.SetParametersAndRender(p => p.Add(x => x.CurrencyCode, "KWD"));
        Assert.Equal("1.234", field.GetAttribute("value"));
        Assert.False(field.HasAttribute("data-amount-invalid"));
        Assert.Equal(new double?[] { 2.5, null, 2.5, null, 1.234 }, amounts);
    }
}
