// One test per rule of allergy-record-list and its item, matching LilyCore's AllergyTests in Swift.
package io.github.lilydesignsystem.core

import kotlin.test.Test
import kotlin.test.assertEquals
import kotlin.test.assertFailsWith
import kotlin.test.assertTrue

class AllergyTest {
    @Test fun dismissRequiresAnExactNonblankCodeAndBlankIdsFallBackToTheCard() {
        for (blank in listOf("", "\t", "\u3000")) {
            assertEquals(DismissOutcome.Refused, DecisionSupportRules.dismiss(listOf(blank), blank))
            assertEquals(listOf("S", "info", "R"), DecisionSupportRules.identity(blank, "S", DecisionSupportIndicator.Info, "R"))
        }
        assertEquals(DismissOutcome.Refused, DecisionSupportRules.dismiss(listOf(" 0 "), "0"))
        assertEquals(DismissOutcome.Dismissed(" 0 "), DecisionSupportRules.dismiss(listOf(" 0 "), " 0 "))
    }

    @Test fun blankAllergyLabelsLeaveTheStatusAndSpokenOrderIntact() {
        assertEquals("不明", AllergyRules.listName("\t\u3000", "不明"))
        assertEquals("  記録  ", AllergyRules.listName("  記録  ", "不明"))
        assertEquals(1, AllergyRules.listWarnings("\u00a0").size)
        val words = AllergyWords(
            "  卵  ", subject = "母", reaction = "\t", severity = " ", criticality = "\u3000",
            clinicalStatus = "\n", verificationStatus = "\u00a0", updated = "昨日",
        )
        val codes = AllergyCodes("severe", "high", "active", "confirmed")
        assertEquals(4, AllergyRules.itemWarnings(codes, words).size)
        assertEquals("母\n  卵  \n昨日", AllergyRules.spoken(words))
    }

    @Test fun blankDecisionLabelsDoNotHideTheSummaryOrSuppressWarnings() {
        assertEquals("要約", DecisionSupportRules.name("\t\u3000", "要約"))
        assertEquals("  説明  ", DecisionSupportRules.name("  説明  ", "要約"))
        assertEquals(3, DecisionSupportRules.warnings("S", " ", "\t", true, "\u00a0").size)
    }

    @Test fun scoreSkipsBlankSpeechAndKeepsLocalizedWordsAndZero() {
        assertEquals(1, EarlyWarningScoreRules.warnings("a", "\u3000").size)
        assertEquals("  値  \n0\n次", EarlyWarningScoreRules.spoken("  値  ", "\t", "0", "\u00a0", "次"))
    }

    @Test fun anyStatusButKnownShowsItsWordsAsTheOneItem() {
        AllergyListStatus.entries.forEach { assertEquals(it != AllergyListStatus.Known, AllergyRules.showsStatusItem(it)) }
    }

    @Test fun theListIsNamedByItsLabelElseItsStatusWords() {
        assertEquals("Allergies", AllergyRules.listName("Allergies", "No known allergies"))
        assertEquals("No known allergies", AllergyRules.listName(null, "No known allergies"))
        assertEquals("Not recorded", AllergyRules.listName("", "Not recorded"))
    }

    // HC-C5
    @Test fun aMissingStatusLabelWarns() {
        assertEquals(1, AllergyRules.listWarnings(null).size)
        assertEquals(1, AllergyRules.listWarnings("").size)
        assertTrue(AllergyRules.listWarnings("Known allergies").isEmpty())
    }

    @Test fun everyCodeWithoutWordsWarns() {
        val codes = AllergyCodes("severe", "high", "active", "refuted")
        assertEquals(4, AllergyRules.itemWarnings(codes, AllergyWords("Penicillin")).size)
        val words = AllergyWords("Penicillin", severity = "Severe", criticality = "High risk", clinicalStatus = "Active",
            verificationStatus = "Refuted")
        assertTrue(AllergyRules.itemWarnings(codes, words).isEmpty())
        assertTrue(AllergyRules.itemWarnings(AllergyCodes(), AllergyWords("Penicillin")).isEmpty())
    }

    // HC-C11
    @Test fun anItemSpeaksWhoseItIsFirstThenEveryPartInOrder() {
        val words = AllergyWords("Peanut", "Mother", "Anaphylaxis", "Severe", "High risk", "Active", "Confirmed", "Allergy",
            "Food", "3 Nov 2026")
        assertEquals("Mother\nPeanut\nAnaphylaxis\nSevere\nHigh risk\nActive\nConfirmed\nAllergy\nFood\n3 Nov 2026",
            AllergyRules.spoken(words))
        assertEquals("Latex", AllergyRules.spoken(AllergyWords("Latex", reaction = "")))
    }
}

class MedicationTest {
    @Test fun segmentsJoinIntoOneSpokenName() {
        val segments = listOf(MedicationNameSegment("hydr"), MedicationNameSegment("OXY", tallMan = true), MedicationNameSegment("zine"))
        assertEquals("hydrOXYzine", MedicationRules.name("ignored", segments))
        assertEquals("Paracetamol", MedicationRules.name("Paracetamol", emptyList()))
        assertEquals(null, MedicationRules.name(null, emptyList()))
        assertEquals(
            "Medication\nhydrOXYzine\n25 mg\ntablet\noral\ntwice a day",
            MedicationRules.spoken("Medication", null, segments, "25 mg", "tablet", "oral", "twice a day", ""),
        )
    }
}

class EarlyWarningScoreTest {
    @Test fun bandsNeedWordsAndSpeakInOrder() {
        assertEquals(1, EarlyWarningScoreRules.warnings("high", null).size)
        assertEquals(1, EarlyWarningScoreRules.warnings("high", "").size)
        assertTrue(EarlyWarningScoreRules.warnings("high", "High clinical risk").isEmpty())
        assertTrue(EarlyWarningScoreRules.warnings(null, null).isEmpty())
        assertEquals(
            "Early warning score\nNEWS2\n7\nHigh clinical risk\nCall the critical care outreach team",
            EarlyWarningScoreRules.spoken("Early warning score", "NEWS2", "7", "High clinical risk",
                "Call the critical care outreach team"),
        )
    }
}

class DecisionSupportTest {
    // HC-C8, HC-C15
    @Test fun namesItselfAndRefusesADismissalWithoutAReason() {
        assertEquals("S", DecisionSupportRules.name(null, "S"))
        assertEquals("S", DecisionSupportRules.name("", "S"))
        assertEquals("Alert", DecisionSupportRules.name("Alert", "S"))
        assertEquals(DismissOutcome.Dismissed(null), DecisionSupportRules.dismiss(emptyList(), null))
        assertEquals(DismissOutcome.Refused, DecisionSupportRules.dismiss(listOf("patient-declined"), null))
        assertEquals(DismissOutcome.Refused, DecisionSupportRules.dismiss(listOf("patient-declined"), ""))
        assertEquals(DismissOutcome.Dismissed("patient-declined"), DecisionSupportRules.dismiss(listOf("patient-declined"), "patient-declined"))
        // HC-C15: a reason this card does not offer is refused.
        assertEquals(DismissOutcome.Refused, DecisionSupportRules.dismiss(listOf("renal"), "patient-declined"))
        assertEquals(listOf("a"), DecisionSupportRules.identity("a", "S", DecisionSupportIndicator.Info, "R"))
        assertEquals(listOf("S", "info", "R"), DecisionSupportRules.identity(null, "S", DecisionSupportIndicator.Info, "R"))
        assertEquals(4, DecisionSupportRules.warnings("a".repeat(141), "", "", reasonsOffered = true).size)
        assertTrue(DecisionSupportRules.warnings("Short", "Warning", "Formulary", true, "Reason").isEmpty())
        assertTrue(DecisionSupportRules.warnings("Short", "Warning", "Formulary").isEmpty())
        assertEquals(listOf("info", "warning", "critical"), DecisionSupportIndicator.entries.map { it.key })
    }
}

class RecordListTest {
    @Test fun blankOrRepeatedRecordLabelsCannotHideTheCurrentState() {
        val blank = "\t\u3000"
        assertEquals("Known", RecordRules.listName(blank, "Known"))
        assertEquals(1, RecordRules.listWarnings(blank).size)
        assertEquals(2, RecordRules.itemWarnings("active", blank, RecordEntryState.Withheld, blank).size)
        fun shown(label: String, conflict: String) =
            RecordListShown.of(false, true, "No known allergies", conflict, label, true)
        val repeated = " No\u00a0known  allergies "
        assertEquals("  確認  ", shown(blank, "  確認  ").name)
        assertEquals("確認", shown(repeated, "確認").name)
        assertEquals(null, shown(repeated, repeated).name)
        assertEquals("  記録  ", shown("  記録  ", repeated).name)
        assertEquals(null, shown("  記録  ", repeated).item)
        assertEquals(1, shown(blank, repeated).warnings("RecordList").size)
    }

    @Test fun rulesNeverHideARecordSilently() {
        RecordListStatus.entries.forEach { assertEquals(it != RecordListStatus.Known, RecordRules.showsStatusItem(it)) }
        assertEquals("Immunisations", RecordRules.listName("Immunisations", "Known"))
        assertEquals("None recorded", RecordRules.listName(null, "None recorded"))
        assertTrue(RecordRules.showsContent(null) && RecordRules.showsContent(RecordEntryState.EnteredInError))
        assertTrue(!RecordRules.showsContent(RecordEntryState.Withheld))
        assertTrue(RecordRules.strikesContent(RecordEntryState.EnteredInError) && !RecordRules.strikesContent(null))
        assertEquals(1, RecordRules.listWarnings(null).size)
        assertTrue(RecordRules.listWarnings("Known").isEmpty())
        assertEquals(2, RecordRules.itemWarnings("active", null, RecordEntryState.Withheld, "").size)
        assertTrue(RecordRules.itemWarnings("", null, null, null).isEmpty())
        assertTrue(RecordRules.itemWarnings("active", "Active", RecordEntryState.Withheld, "Withheld").isEmpty())
        assertEquals(listOf("withheld", "entered-in-error"), RecordEntryState.entries.map { it.key })
    }
}

class IpsSectionsTest {
    @Test fun defaultsAndTheRegistry() {
        assertEquals("international-patient-summary-allergies", ipsSectionId("allergies"))
        assertEquals(16, IPS_SECTIONS.size)
        assertEquals(listOf("medications", "allergies", "problems"), IPS_REQUIRED_SECTIONS)
        val headings = mapOf("medications" to "Medicines", "allergies" to "Allergies", "problems" to "Problems")
        assertEquals(3, ipsContents(emptyList(), headings).size)
        val missing = assertFailsWith<IpsSectionsException> { ipsContents(emptyList(), emptyMap()) }
        assertEquals("heading", missing.reason)
        assertEquals("idPrefix", assertFailsWith<IpsSectionsException> { ipsSectionId("allergies", idPrefix = "") }.reason)
        assertEquals(null, IpsSectionStatus.fromKey("unknown"))
    }
}

class IpsRulesTest {
    @Test fun warningsRequireWordsForHeadingsAndLabels() {
        val blank = "\t\u3000"
        val headings = mapOf("medications" to "薬", "allergies" to blank, "problems" to "0")
        assertEquals(3, IpsRules.summaryWarnings(blank, blank, headings).size)
        assertEquals(3, IpsRules.sectionWarnings(blank, IpsSectionStatus.Omitted, blank, IpsStatusPlacement.Heading, true, blank).size)
    }

    @Test fun sectionsSayTheirStatusOnceAndWarnForMissingWords() {
        assertTrue(IpsRules.showsStatusLine(IpsSectionStatus.Omitted, IpsStatusPlacement.Heading))
        assertTrue(!IpsRules.showsStatusLine(IpsSectionStatus.Omitted, IpsStatusPlacement.List))
        assertTrue(!IpsRules.showsStatusLine(IpsSectionStatus.Known, IpsStatusPlacement.Heading))
        assertEquals(3, IpsRules.sectionWarnings("", IpsSectionStatus.NoneKnown, null, IpsStatusPlacement.Heading, true, null).size)
        assertTrue(IpsRules.sectionWarnings("A", IpsSectionStatus.NoneKnown, null, IpsStatusPlacement.List, false, null).isEmpty())
        assertTrue(IpsRules.sectionWarnings("A", IpsSectionStatus.NoneKnown, "None", IpsStatusPlacement.Heading, true, "T").isEmpty())
        assertEquals(5, IpsRules.summaryWarnings("", "", emptyMap()).size)
        assertTrue(IpsRules.summaryWarnings("S", "M", mapOf("medications" to "M", "allergies" to "A", "problems" to "P")).isEmpty())
    }
}

class WheelPickerDefaultsTest {
    @Test
    fun typeaheadDiscardsUnrepresentableIntervals() {
        for ((start, end) in listOf(Long.MIN_VALUE to Long.MAX_VALUE, Long.MAX_VALUE to Long.MIN_VALUE)) {
            assertEquals(WheelTypeahead("j", end), nextWheelPrefix(WheelTypeahead("m", start), "j", end))
        }
    }

    @Test fun defaults() {
        val options = listOf(WheelOption("a", "Ålesund"), WheelOption("b", "Bergen"))
        assertEquals(WheelMoveKey.ArrowDown, wheelMoveKey("ArrowDown"))
        assertEquals(1, nextWheelIndex(options, 0, WheelMoveKey.ArrowDown))
        assertEquals(WheelTypeahead("ab", 700), nextWheelPrefix(WheelTypeahead("a", 0), "b", 700))
        assertEquals(WheelTypeahead(), WheelTypeahead("", 0))
        assertEquals(null, WheelMoveKey.fromKey("Enter"))
    }

    // HC-C17: a record list never says "none known" beside an entry.
    @Test fun noneKnownBesideAnEntrySaysTheConflict() {
        fun shown(conflict: String?, label: String? = null, entries: Boolean = true, noneKnown: Boolean = true) =
            RecordListShown.of(false, noneKnown, "No known allergies", conflict, label, entries)
        assertEquals(RecordListShown("Check", "Check", entries = true, conflict = true), shown("Check"))
        for (blank in listOf(null, "", "   ", "\u00a0")) {
            assertEquals(RecordListShown(null, null, entries = true, conflict = true), shown(blank))
            assertEquals(1, shown(blank).warnings("AllergyRecordList").size)
        }
        assertEquals("Allergies", shown("Check", label = "Allergies").name)
        assertEquals("Check", shown("Check", label = "No known allergies").name)
        assertEquals("No known allergies", shown("Check", entries = false).item)
        assertEquals(emptyList(), shown("Check", entries = false).warnings("AllergyRecordList"))
        assertEquals("No known allergies", shown("Check", noneKnown = false).item)
        assertEquals(false, shown("Check", noneKnown = false).entries)
    }

    // HC-C17: a withdrawn entry does not contradict "none known".
    @Test fun aWithdrawnEntryIsNotAConflict() {
        assertEquals(true, AllergyRules.isWithdrawn(AllergyCodes(verificationStatus = "refuted")))
        assertEquals(true, AllergyRules.isWithdrawn(AllergyCodes(verificationStatus = "entered-in-error")))
        assertEquals(false, AllergyRules.isWithdrawn(AllergyCodes(clinicalStatus = "resolved", verificationStatus = "confirmed")))
        assertEquals(false, AllergyRules.isWithdrawn(null))
        assertEquals(true, RecordRules.isWithdrawn(null, RecordEntryState.EnteredInError))
        assertEquals(true, RecordRules.isWithdrawn("entered-in-error", null))
        assertEquals(false, RecordRules.isWithdrawn("active", RecordEntryState.Withheld))
    }
}
