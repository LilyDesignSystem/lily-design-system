// The synthetic patients of the find-a-patient and patient-summary examples, ported from shared/demo-patients.ts: one list, so a
// search result opens the person it names (tasks.md P53-T1). Every name, date and number is invented; the NHS numbers pass the
// Modulus 11 check and belong to no one. Two pairs are alike on purpose (two Mary Joneses born the same day; Alexandra and
// Alexander EXAMPLE): only the date of birth and the number tell them apart.
//
// A page links to a patient by Key, an opaque demo record key, never by a health identifier, so no NHS number reaches the address
// bar, the browser history or a server log. A real service resolves its own record key, and authorizes every lookup.

using System.Text;
using System.Text.RegularExpressions;

namespace LilyBlazorWebExamples.Data;

public sealed record DemoCoded(string Value, string Label);

public sealed record DemoUpdated(string Date, string Label);

// A clinical fact is on the record or it is not: a page shows only what is here, and never fills a gap (P65-T2).
public sealed record DemoAllergy(string Substance, string Reaction, string Code, DemoCoded? Severity = null, DemoCoded? Criticality = null,
    DemoCoded? Verification = null, DemoUpdated? Updated = null);

// An empty allergy list says nothing by itself, so each record says why it is empty (tasks.md P59-T1): "none-known" is a
// clinician's confirmation that there are none, "not-recorded" means nobody has asked, and "unavailable" means the record could
// not be read. Only the first may be shown as "No known allergies".
public sealed record DemoAllergies(string Status, IReadOnlyList<DemoAllergy> Entries)
{
    public static DemoAllergies Known(params DemoAllergy[] entries) => new("known", entries);
    public static readonly DemoAllergies NoneKnown = new("none-known", []);
    public static readonly DemoAllergies NotRecorded = new("not-recorded", []);
    public static readonly DemoAllergies Unavailable = new("unavailable", []);
}

public sealed record DemoSegment(string Text, bool TallMan = false);

public sealed record DemoMedicine(IReadOnlyList<DemoSegment> Segments, decimal Strength, string Frequency, string Code, string? Form = null,
    string? Route = null);

public sealed record DemoPatient(string Key, string Family, string Given, string Born, string Number, DemoAllergies Allergies,
    IReadOnlyList<DemoMedicine> Medicines, string Result);

public static partial class DemoPatients
{
    private static DemoMedicine Medicine(string name, decimal strength, string frequency, string code, string? form = null, string? route = null) =>
        new([new(name)], strength, frequency, code, form, route);

    public static readonly IReadOnlyList<DemoPatient> All =
    [
        new("r7k2", "EXAMPLE", "Alexandra", "1949-02-03", "943 476 5919", DemoAllergies.Known(new DemoAllergy("Penicillin", "Anaphylaxis", "SNOMED CT 373270004", new("severe", "Severe"), new("high", "High risk"),
            new("confirmed", "Confirmed"), new("2026-11-03", "Updated 3 Nov 2026"))),
            [
                Medicine("metformin", 500, "twice daily", "ATC A10BA02", "tablet", "oral"),
                new([new("hydr"), new("ALAZINE", true)], 25, "twice daily", "ATC C02DB02", "tablet", "oral"),
                Medicine("levothyroxine", 0.05m, "once daily", "ATC H03AA01", "tablet", "oral"),
            ], "Potassium 4.6 mmol/L, 3 November 2026."),
        new("q4m9", "EXAMPLE", "Alexander", "1979-02-03", "943 476 5870", DemoAllergies.NoneKnown,
            [Medicine("amlodipine", 5, "once daily", "ATC C08CA01", "tablet", "oral")], "Potassium 3.9 mmol/L, 5 November 2026."),
        new("t8w3", "JONES", "Mary", "1958-03-04", "943 476 5994", DemoAllergies.Known(new DemoAllergy("Latex", "Rash", "SNOMED CT 300916003", new("mild", "Mild"), new("low", "Low risk"),
            new("unconfirmed", "Unconfirmed"), new("2026-09-18", "Updated 18 Sep 2026"))),
            [Medicine("ramipril", 5, "once daily", "ATC C09AA05", "capsule", "oral")], "Sodium 139 mmol/L, 2 November 2026."),
        new("h2c6", "JONES", "Mary", "1958-03-04", "943 476 5927", DemoAllergies.NotRecorded,
            [Medicine("atorvastatin", 20, "once daily", "ATC C10AA05", "tablet", "oral")], "Cholesterol 4.1 mmol/L, 30 October 2026."),
        new("m5p1", "JONES", "Martin", "1949-11-21", "943 476 5889", DemoAllergies.Unavailable,
            [Medicine("omeprazole", 20, "once daily", "ATC A02BC01", "capsule", "oral")], "Haemoglobin 141 g/L, 4 November 2026."),
        new("c9d4", "OKAFOR", "Chidi", "1990-07-12", "943 476 5897", DemoAllergies.Known(new DemoAllergy("Peanut", "Hives", "SNOMED CT 91935009", Verification: new("confirmed", "Confirmed"))),
            [Medicine("salbutamol", 0.1m, "when needed", "ATC R03AC02", "inhaler")], "Peak flow 480 L/min, 1 November 2026."),
        // A Welsh name, spelt as the person spells it (P59-T3): an accented given name and a lower-case patronymic particle. Search
        // folds case and Unicode form on both sides; every page shows this spelling, never an upper-cased or unaccented copy.
        new("w3n8", "ap Gruffydd", "Siân", "1984-06-15", "943 476 5935", DemoAllergies.NoneKnown,
            [Medicine("sertraline", 50, "once daily", "ATC N06AB06", "tablet", "oral")], "Haemoglobin 128 g/L, 28 October 2026."),
    ];

    /// <summary>The patient a key names, or null: an unknown key never falls back to someone else.</summary>
    public static DemoPatient? Find(string? key) => All.FirstOrDefault(p => p.Key == key);

    /// <summary>The name as a record shows it: <c>FAMILY, Given</c>, in the record's own spelling.</summary>
    public static string Name(DemoPatient p) => $"{p.Family}, {p.Given}";

    /// <summary>A name as search compares it: one Unicode form (NFC), lower case, single spaces. Used for the query and the stored
    /// name alike; never shown.</summary>
    public static string SearchKey(string name) => Spaces().Replace(name.Normalize(NormalizationForm.FormC).ToLowerInvariant().Trim(), " ");

    [GeneratedRegex(@"\s+")]
    private static partial Regex Spaces();
}
