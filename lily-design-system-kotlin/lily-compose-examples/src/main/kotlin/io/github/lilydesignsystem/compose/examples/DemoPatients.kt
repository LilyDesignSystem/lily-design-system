// The synthetic patients of the composed example screens, the same list as the web apps' shared/demo-patients.ts and the Swift
// examples' DemoPatients (tasks.md P53-T1, P59-T1, P59-T3). Every name, date and number is invented; the NHS numbers pass the
// Modulus 11 check and belong to no one. A screen opens a patient by key, an opaque demo record key, never by a health identifier.
package io.github.lilydesignsystem.compose.examples

import io.github.lilydesignsystem.core.AllergyListStatus
import io.github.lilydesignsystem.core.MedicationNameSegment
import java.text.Normalizer

public data class DemoAllergy(val substance: String, val reaction: String, val code: String)

public data class DemoMedicine(val segments: List<MedicationNameSegment>, val strength: Double, val frequency: String, val code: String)

/** An empty allergy list says why it is empty (P59-T1): only [AllergyListStatus.NoneKnown] may read "No known allergies". */
public data class DemoPatient(
    val key: String,
    val family: String,
    val given: String,
    val born: String,
    val number: String,
    val allergyStatus: AllergyListStatus,
    val allergies: List<DemoAllergy>,
    val medicines: List<DemoMedicine>,
    val result: String,
) {
    /** The name as a record shows it: FAMILY, Given, in the record's own spelling. */
    val name: String get() = "$family, $given"
}

public object DemoPatients {
    private fun med(name: String, strength: Double, frequency: String, code: String) =
        DemoMedicine(listOf(MedicationNameSegment(name)), strength, frequency, code)

    public val all: List<DemoPatient> = listOf(
        DemoPatient(
            "r7k2", "EXAMPLE", "Alexandra", "1949-02-03", "943 476 5919", AllergyListStatus.Known,
            listOf(DemoAllergy("Penicillin", "Anaphylaxis", "SNOMED CT 373270004")),
            listOf(
                med("metformin", 500.0, "twice daily", "ATC A10BA02"),
                DemoMedicine(listOf(MedicationNameSegment("hydr"), MedicationNameSegment("ALAZINE", tallMan = true)), 25.0, "twice daily", "ATC C02DB02"),
                med("levothyroxine", 0.05, "once daily", "ATC H03AA01"),
            ),
            "Potassium 4.6 mmol/L, 3 November 2026.",
        ),
        DemoPatient(
            "q4m9", "EXAMPLE", "Alexander", "1979-02-03", "943 476 5870", AllergyListStatus.NoneKnown, emptyList(),
            listOf(med("amlodipine", 5.0, "once daily", "ATC C08CA01")), "Potassium 3.9 mmol/L, 5 November 2026.",
        ),
        DemoPatient(
            "t8w3", "JONES", "Mary", "1958-03-04", "943 476 5994", AllergyListStatus.Known,
            listOf(DemoAllergy("Latex", "Rash", "SNOMED CT 300916003")),
            listOf(med("ramipril", 5.0, "once daily", "ATC C09AA05")), "Sodium 139 mmol/L, 2 November 2026.",
        ),
        DemoPatient(
            "h2c6", "JONES", "Mary", "1958-03-04", "943 476 5927", AllergyListStatus.NotRecorded, emptyList(),
            listOf(med("atorvastatin", 20.0, "once daily", "ATC C10AA05")), "Cholesterol 4.1 mmol/L, 30 October 2026.",
        ),
        DemoPatient(
            "m5p1", "JONES", "Martin", "1949-11-21", "943 476 5889", AllergyListStatus.Unavailable, emptyList(),
            listOf(med("omeprazole", 20.0, "once daily", "ATC A02BC01")), "Haemoglobin 141 g/L, 4 November 2026.",
        ),
        DemoPatient(
            "c9d4", "OKAFOR", "Chidi", "1990-07-12", "943 476 5897", AllergyListStatus.Known,
            listOf(DemoAllergy("Peanut", "Hives", "SNOMED CT 91935009")),
            listOf(med("salbutamol", 0.1, "when needed", "ATC R03AC02")), "Peak flow 480 L/min, 1 November 2026.",
        ),
        // A Welsh name, spelt as the person spells it (P59-T3): an accented given name and a lower-case patronymic particle.
        DemoPatient(
            "w3n8", "ap Gruffydd", "Siân", "1984-06-15", "943 476 5935", AllergyListStatus.NoneKnown, emptyList(),
            listOf(med("sertraline", 50.0, "once daily", "ATC N06AB06")), "Haemoglobin 128 g/L, 28 October 2026.",
        ),
    )

    /** The patient a key names, or null: an unknown key never falls back to someone else. */
    public fun patient(key: String?): DemoPatient? = all.firstOrNull { it.key == key }

    /** A name as search compares it: one Unicode form, lower case, single spaces; for the query and the stored name alike. */
    public fun searchKey(name: String): String =
        Normalizer.normalize(name, Normalizer.Form.NFC).lowercase().trim().split(Regex("\\s+")).filter { it.isNotEmpty() }.joinToString(" ")
}
