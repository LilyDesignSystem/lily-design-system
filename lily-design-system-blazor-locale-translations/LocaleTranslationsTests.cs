using Xunit;

namespace LilyDesignSystem.Blazor.LocaleTranslations.Tests;

public class LocaleTranslationsTests
{
    [Fact]
    public void SortableMoveAnnouncement_keeps_literal_item_text_and_localizes_the_position_and_length()
    {
        Assert.All(LocaleTranslations.Locales, locale =>
        {
            var announce = LocaleTranslations.SortableMoveAnnouncement(locale);
            Assert.NotNull(announce);
            var text = announce("A {count} $&", 3, 5);
            Assert.Contains("A {count} $&", text);
            Assert.DoesNotContain("{position}", text);
            Assert.DoesNotContain("{count}", text.Replace("A {count} $&", ""));
        });
        Assert.Equal("Pain in my knee moved to position 3 of 5.",
            LocaleTranslations.SortableMoveAnnouncement("en-001")!("Pain in my knee", 3, 5));
        var persian = LocaleTranslations.SortableMoveAnnouncement("fa-001")!("A", 3, 5);
        Assert.Contains("۳", persian);
        Assert.Contains("۵", persian);
    }

    [Fact]
    public void TextSizeLabels_has_all_seven_sizes_in_every_pack()
    {
        string[] seven = ["largest", "larger", "large", "normal", "small", "smaller", "smallest"];
        Assert.Equal("el más grande", LocaleTranslations.TextSizeLabels("es-001")["largest"]);
        Assert.All(LocaleTranslations.Locales, l => Assert.All(seven, s => Assert.True(LocaleTranslations.TextSizeLabels(l).ContainsKey(s), $"{l} {s}")));
    }

    [Fact]
    public void TextSizeLabels_names_the_user_chosen_steps_in_English()
    {
        // tasks.md P96-T40: the three steps below smallest; the other packs await drafts (shared/label-pack.ts AWAITING_DRAFTS).
        var english = LocaleTranslations.TextSizeLabels("en-001");
        Assert.Equal(10, english.Count);
        Assert.Equal("tiniest", english["tiniest"]);
    }

    [Fact]
    public void DateTimeNowInputLabels_names_all_three_controls_in_every_pack()
    {
        Assert.Equal(new DateTimeNowInputLabels("Fecha", "Hora", "Ahora"), LocaleTranslations.DateTimeNowInputLabels("es-001"));
        Assert.Equal(new DateTimeNowInputLabels("Date", "Time", "Now"), LocaleTranslations.DateTimeNowInputLabels("en-001"));
        Assert.All(LocaleTranslations.Locales, l =>
        {
            var labels = LocaleTranslations.DateTimeNowInputLabels(l);
            Assert.False(string.IsNullOrEmpty(labels.Date));
            Assert.False(string.IsNullOrEmpty(labels.Time));
            Assert.False(string.IsNullOrEmpty(labels.Now));
        });
    }

    [Fact]
    public void PickerLabels_names_every_picker_in_every_pack()
    {
        var english = LocaleTranslations.PickerLabels("en-001");
        Assert.Equal("Places", english["link"]);
        Assert.Equal("Search", english["search"]);
        Assert.Equal("Themes", english["theme"]);
        Assert.Equal("Locales", english["locale"]);
        Assert.Equal("Text Sizes", english["textSize"]);
        Assert.Equal("Share", english["share"]);
        Assert.Equal("Temas", LocaleTranslations.PickerLabels("es-001")["theme"]);
        Assert.All(LocaleTranslations.Locales, l =>
        {
            var labels = LocaleTranslations.PickerLabels(l);
            Assert.Equal(LocaleTranslations.PickerLabelKeys.Count, labels.Count);
            Assert.All(labels.Values, v => Assert.False(string.IsNullOrWhiteSpace(v)));
        });
    }

    [Fact]
    public void ShareLabels_renames_the_three_messages_for_the_share_picker()
    {
        Assert.Equal(new ShareLabels("Copy link", "Link copied", "Could not copy the link"), LocaleTranslations.ShareLabels("en-001"));
        Assert.All(LocaleTranslations.Locales, l =>
        {
            var labels = LocaleTranslations.ShareLabels(l);
            Assert.False(string.IsNullOrEmpty(labels.Copy));
            Assert.False(string.IsNullOrEmpty(labels.Copied));
            Assert.False(string.IsNullOrEmpty(labels.CopyFailed));
        });
    }

    [Fact]
    public void Embeds_all_64_packs() => Assert.Equal(64, LocaleTranslations.Locales.Count);

    [Fact]
    public void Each_pack_names_itself()
    {
        foreach (var locale in LocaleTranslations.Locales)
            Assert.Contains($"\"locale\": \"{locale}\"", LocaleTranslations.Json(locale));
    }

    [Fact]
    public void Only_english_is_reviewed()
    {
        Assert.True(LocaleTranslations.Reviewed("en-001"));
        Assert.All(LocaleTranslations.Locales.Where(l => l != "en-001"), l => Assert.False(LocaleTranslations.Reviewed(l)));
    }

    [Fact]
    public void Names_the_language_in_itself_and_in_others()
    {
        Assert.Equal("Cymraeg", LocaleTranslations.Endonym("cy-001"));
        Assert.Equal("Welsh", LocaleTranslations.Exonym("cy-001", "en-001"));
        Assert.Null(LocaleTranslations.Exonym("cy-001", "bh-001"));
    }

    [Fact]
    public void Embeds_a_zone_name_pack_for_every_label_pack_locale()
        => Assert.Equal(LocaleTranslations.Locales, LocaleTranslations.ZoneNameLocales);

    [Fact]
    public void Zone_names_are_cldrs_in_the_packs_language()
    {
        var fr = LocaleTranslations.ZoneNames("fr-001");
        Assert.Contains("Europe centrale", fr["Europe/Paris"].Standard);
        Assert.NotNull(fr["Europe/Paris"].Daylight);
        Assert.NotEqual(fr["Europe/Paris"].Standard, fr["Europe/Paris"].Daylight);
        Assert.Equal("日本標準時", LocaleTranslations.ZoneNames("ja-001")["Asia/Tokyo"].Standard);
        Assert.Equal("Central European Standard Time", LocaleTranslations.ZoneNames("en-001")["Europe/Paris"].Standard);
    }

    [Fact]
    public void A_zone_with_one_name_all_year_has_no_daylight_name()
        => Assert.Null(LocaleTranslations.ZoneNames("en-001")["Asia/Tokyo"].Daylight);

    [Fact]
    public void Current_iana_ids_are_named_not_only_the_legacy_ones()
    {
        var names = LocaleTranslations.ZoneNames("hi-001");
        Assert.Contains("Asia/Kolkata", names.Keys);
        Assert.Contains("Europe/Kyiv", names.Keys);
    }

    [Fact]
    public void Cornish_scots_and_wu_have_no_cldr_zone_names()
    {
        foreach (var locale in new[] { "kw-001", "sco-001", "wuu-001" }) Assert.Empty(LocaleTranslations.ZoneNames(locale));
    }

    [Fact]
    public void Each_zone_name_pack_says_which_cldr_it_is() => Assert.Matches(@"^\d+(\.\d+)?$", LocaleTranslations.ZoneNamesCldrVersion("fr-001"));

    [Fact]
    public void Unknown_zone_name_locale_throws() => Assert.Throws<ArgumentException>(() => LocaleTranslations.ZoneNames("xx-001"));

    [Fact]
    public void Unknown_locale_throws() => Assert.Throws<ArgumentException>(() => LocaleTranslations.Json("xx-001"));
}
