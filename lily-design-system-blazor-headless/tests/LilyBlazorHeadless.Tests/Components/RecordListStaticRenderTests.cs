using LilyBlazorHeadless.Components;
using Microsoft.AspNetCore.Components;
using Microsoft.AspNetCore.Components.Web;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Logging;
using Xunit;

namespace LilyBlazorHeadless.Tests.Components;

// A static server render (HtmlRenderer, as a page with no interactive render mode): OnAfterRender never runs, so what the first
// response says is all a reader, a printer or a page whose script failed will ever have (HC-C17, tasks.md P86-T8).
public class RecordListStaticRenderTests
{
    private const string None = "No known records";
    private const string Conflict = "Check the source: one is listed.";

    public static TheoryData<Type, Type> Lists => new()
    {
        { typeof(RecordList), typeof(RecordListItem) },
        { typeof(AllergyRecordList), typeof(AllergyRecordListItem) },
        { typeof(MedicationRecordList), typeof(MedicationRecordListItem) },
        { typeof(ProblemRecordList), typeof(ProblemRecordListItem) },
        { typeof(ImmunizationRecordList), typeof(ImmunizationRecordListItem) },
        { typeof(ProcedureRecordList), typeof(ProcedureRecordListItem) },
        { typeof(DeviceRecordList), typeof(DeviceRecordListItem) },
    };

    private static async Task<string> Render(Type component, Dictionary<string, object?> given)
    {
        await using var services = new ServiceCollection().AddLogging().BuildServiceProvider();
        await using var renderer = new HtmlRenderer(services, services.GetRequiredService<ILoggerFactory>());
        return await renderer.Dispatcher.InvokeAsync(async () =>
            (await renderer.RenderComponentAsync(component, ParameterView.FromDictionary(given))).ToHtmlString());
    }

    private static Dictionary<string, object?> Given(RenderFragment? content) => new()
    {
        ["Status"] = "none-known",
        ["StatusLabel"] = None,
        ["ConflictLabel"] = Conflict,
        ["ChildContent"] = content,
    };

    private static RenderFragment Item(Type item) => builder =>
    {
        builder.OpenComponent(0, item);
        builder.AddAttribute(1, "ChildContent", (RenderFragment)(b => b.AddContent(0, "Penicillin")));
        builder.CloseComponent();
    };

    private static Dictionary<string, object?> Section(Type list, RenderFragment? content) => new()
    {
        ["Section"] = "allergies",
        ["Heading"] = "Allergies",
        ["Status"] = "none-known",
        ["StatusLabel"] = None,
        ["ChildContent"] = (RenderFragment)(builder =>
        {
            builder.OpenComponent(0, list);
            builder.AddMultipleAttributes(1, Given(content).Where(p => p.Value is not null)!);
            builder.CloseComponent();
        }),
    };

    [Theory]
    [MemberData(nameof(Lists))]
    public async Task Static_conflicts_drop_copies_of_the_status(Type list, Type item)
    {
        var given = Given(Item(item));
        given["Label"] = "No\u00a0known records ";
        given["ConflictLabel"] = " No known  records";
        var html = await Render(list, given);
        Assert.Contains("data-status=\"conflict\"", html);
        Assert.DoesNotContain("aria-label=", html);
        Assert.DoesNotContain("known", html);
        Assert.Contains("Penicillin", html);
    }

    // HC-C17
    [Theory]
    [MemberData(nameof(Lists))]
    public async Task A_list_with_an_entry_says_the_conflict(Type list, Type item)
    {
        var html = await Render(list, Given(Item(item)));
        Assert.Contains("Penicillin", html);
        Assert.Contains(Conflict, html);
        Assert.Contains("data-status=\"conflict\"", html);
        Assert.DoesNotContain(None, html);
        Assert.Contains(None, await Render(list, Given(null)));
    }

    // HC-C17: a plain li cannot tell its list it is there, so the app counts it.
    [Theory]
    [MemberData(nameof(Lists))]
    public async Task A_counted_plain_entry_is_a_conflict_too(Type list, Type item)
    {
        Assert.NotNull(item);
        RenderFragment plain = builder => builder.AddMarkupContent(0, "<li>Penicillin</li>");
        foreach (var (count, conflict) in new[] { (1, true), (0, false) })
        {
            var html = await Render(list, new(Given(plain)) { ["EntryCount"] = count });
            Assert.Equal(conflict, html.Contains(Conflict));
            Assert.Equal(!conflict, html.Contains(None));
            var section = await Render(typeof(InternationalPatientSummarySection), new(Section(list, null)) { ["EntryCount"] = count });
            Assert.Equal(!conflict, section.Contains("international-patient-summary-section-status"));
        }
    }

    // HC-C17, P50-T29
    [Theory]
    [MemberData(nameof(Lists))]
    public async Task A_section_does_not_say_none_known_above_the_entry(Type list, Type item)
    {
        var html = await Render(typeof(InternationalPatientSummarySection), Section(list, Item(item)));
        Assert.Contains("Penicillin", html);
        Assert.Contains(Conflict, html);
        Assert.DoesNotContain(None, html);
        Assert.Contains("international-patient-summary-section-status", await Render(typeof(InternationalPatientSummarySection), Section(list, null)));
    }
}
