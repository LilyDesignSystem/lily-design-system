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
        Assert.Equal("7.25", cut.Find("input").GetAttribute("value"));
        Assert.Null(cut.Find("input").GetAttribute("data-amount-invalid"));
    }

    [Fact]
    public void Currency_decimals_follow_the_platform_and_default_to_two()
    {
        Assert.Equal(0, AmountText.CurrencyDecimals("JPY"));
        Assert.Equal(2, AmountText.CurrencyDecimals("EUR"));
        Assert.Equal(2, AmountText.CurrencyDecimals("ZZZ"));
    }
}
