// The patient summary and find a patient screens, the native forms of the web apps' /patient-summary (spec/healthcare-ui items 9
// and 21) and /find-patient (tasks.md P30-T4). The models carry the behaviour; ScreensTest checks them. The words are English demo
// content through the parameters an app localises.
package io.github.lilydesignsystem.compose.examples

import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.selection.selectable
import androidx.compose.foundation.text.BasicText
import androidx.compose.foundation.text.BasicTextField
import androidx.compose.foundation.verticalScroll
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Modifier
import androidx.compose.ui.semantics.Role
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.semantics.heading
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.unit.dp
import io.github.lilydesignsystem.compose.AllergyRecordList
import io.github.lilydesignsystem.compose.AllergyRecordListItem
import io.github.lilydesignsystem.compose.Field
import io.github.lilydesignsystem.compose.InternationalPatientSummary
import io.github.lilydesignsystem.compose.InternationalPatientSummarySection
import io.github.lilydesignsystem.compose.MedicationView
import io.github.lilydesignsystem.compose.RecordList
import io.github.lilydesignsystem.core.AllergyListStatus
import io.github.lilydesignsystem.core.AllergyCodes
import io.github.lilydesignsystem.core.AllergyWords
import io.github.lilydesignsystem.core.IpsSectionEntry
import io.github.lilydesignsystem.core.IpsSectionStatus
import io.github.lilydesignsystem.core.IpsStatusPlacement
import io.github.lilydesignsystem.core.RecordListStatus
import io.github.lilydesignsystem.core.ageParts
import kotlinx.coroutines.delay
import java.text.DateFormatSymbols
import java.text.SimpleDateFormat
import java.util.Locale
import java.util.TimeZone

/** Dates and doses in the app's words, as the web apps write them. */
public object ScreenFormat {
    // java.text, not java.time: the examples run from API 24, and java.time needs 26 (or desugaring).
    private fun dateFormat(pattern: String) =
        SimpleDateFormat(pattern, Locale.UK).apply { isLenient = false; timeZone = TimeZone.getTimeZone("UTC") }

    /** "February" for 2; a month outside 1 to 12 is an error, never a blank. */
    public fun monthName(month: Int): String {
        require(month in 1..12) { "month $month is not 1 to 12" }
        return DateFormatSymbols(Locale.UK).months[month - 1]
    }

    /** "3 February 1949". */
    public fun born(iso: String): String {
        require(Regex("""\d{4}-\d{2}-\d{2}""").matches(iso)) { "$iso is not YYYY-MM-DD" }
        return dateFormat("d MMMM yyyy").format(dateFormat("yyyy-MM-dd").parse(iso)!!)
    }

    /** "500 mg", "0.05 mg", never "500.0 mg". */
    public fun strength(value: Double): String = "${value.toBigDecimal().stripTrailingZeros().toPlainString()} mg"

    /** The age in words on 25 November 2026, the demo's today. */
    public fun age(born: String): String = ageParts(born, "2026-11-25").joinToString(" ") { "${it.value} ${it.unit.key}" }
}

/** What the patient summary screen shows and does, apart from how it is drawn. */
public class PatientSummaryModel(patient: DemoPatient = DemoPatients.all[0]) {
    public var patient: DemoPatient by mutableStateOf(patient)
        private set
    public var switched: String by mutableStateOf("")
        private set
    /** The results text, or null while the section is unavailable. */
    public var results: String? by mutableStateOf(null)
        private set
    public var resultsStatus: String by mutableStateOf("")
        private set
    public var showCodes: Boolean by mutableStateOf(false)
    private var request = 0
    private var askedFor: String? = null

    /** The allergy list's status in words: "No known allergies" only when a clinician confirmed it. */
    public val allergyLabel: String
        get() = when (patient.allergyStatus) {
            AllergyListStatus.Known -> "Known allergies"
            AllergyListStatus.NoneKnown -> "No known allergies"
            AllergyListStatus.NotRecorded -> "Allergies not recorded"
            else -> "Allergy record unavailable. This does not mean there are none."
        }

    /** Opens another patient: a request still running is dropped, so its answer never reaches the new patient's screen. */
    public fun switchTo(next: DemoPatient) {
        request++
        results = null
        resultsStatus = ""
        patient = next
        switched = "Now showing ${next.name}, born ${ScreenFormat.born(next.born)}"
    }

    /** Asks the results service again; the screen calls [answer] with the returned request when the service replies. */
    public fun retryResults(): Int {
        request++
        askedFor = patient.key
        resultsStatus = "Loading results for ${patient.name}"
        return request
    }

    /** The service's reply: it belongs to the patient it was asked for, and is dropped if anything changed since. */
    public fun answer(asked: Int) {
        if (asked != request || askedFor != patient.key) return
        results = patient.result
        resultsStatus = "Results loaded"
    }
}

@Composable
public fun PatientSummaryScreen(model: PatientSummaryModel = remember { PatientSummaryModel() }) {
    var pending by remember { mutableStateOf<Int?>(null) }
    LaunchedEffect(pending) {
        val asked = pending ?: return@LaunchedEffect
        delay(600)
        model.answer(asked)
    }
    val p = model.patient
    Column(Modifier.verticalScroll(rememberScrollState()), verticalArrangement = Arrangement.spacedBy(16.dp)) {
        BasicText("Patient", Modifier.semantics { heading() })
        DemoPatients.all.forEach { option ->
            BasicText(
                "${option.name}, born ${ScreenFormat.born(option.born)}",
                Modifier.selectable(selected = option.key == p.key, role = Role.RadioButton) { model.switchTo(option) },
            )
        }
        if (model.switched.isNotEmpty()) BasicText(model.switched)
        BasicText(
            "Show codes",
            Modifier.selectable(selected = model.showCodes, role = Role.Switch) { model.showCodes = !model.showCodes },
        )
        InternationalPatientSummary(
            label = "Patient summary",
            sections = listOf(
                IpsSectionEntry("allergies", "Allergies and intolerances"),
                IpsSectionEntry("medications", "Medication summary"),
                IpsSectionEntry("problems", "Problems", IpsSectionStatus.NotRecorded),
                IpsSectionEntry("results", "Results"),
            ),
            requiredHeadings = mapOf("medications" to "Medication summary", "allergies" to "Allergies and intolerances", "problems" to "Problems"),
            omittedLabel = "Section missing from document",
            contentsLabel = "Contents",
            banner = {
                Column(Modifier.semantics(mergeDescendants = true) { contentDescription = "Patient details: ${p.name}" }) {
                    BasicText(p.name)
                    BasicText("Born ${ScreenFormat.born(p.born)} (${ScreenFormat.age(p.born)})")
                    BasicText("NHS No. ${p.number}")
                }
            },
        ) {
            InternationalPatientSummarySection(
                "allergies", "Allergies and intolerances",
                status = IpsSectionStatus.fromKey(p.allergyStatus.key) ?: IpsSectionStatus.Unavailable,
                statusPlacement = IpsStatusPlacement.List,
            ) {
                AllergyRecordList(p.allergyStatus, model.allergyLabel) {
                    p.allergies.forEach { allergy ->
                        AllergyRecordListItem(
                            AllergyWords(
                                allergy.substance, reaction = allergy.reaction, severity = allergy.severity?.label,
                                criticality = allergy.criticality?.label, verificationStatus = allergy.verification?.label,
                                updated = allergy.updated,
                            ),
                            codes = AllergyCodes(
                                severity = allergy.severity?.value, criticality = allergy.criticality?.value,
                                verificationStatus = allergy.verification?.value,
                            ),
                        ) { if (model.showCodes) BasicText(allergy.code) }
                    }
                }
            }
            InternationalPatientSummarySection("medications", "Medication summary") {
                Column {
                    p.medicines.forEach { m ->
                        MedicationView(nameSegments = m.segments, strength = ScreenFormat.strength(m.strength), form = m.form, route = m.route, frequency = m.frequency)
                        if (model.showCodes) BasicText(m.code)
                    }
                }
            }
            InternationalPatientSummarySection(
                "problems", "Problems", status = IpsSectionStatus.NotRecorded, statusLabel = "Not recorded",
                narrativeLabel = "Narrative from the document", narrativeOpen = true,
                narrative = { BasicText("No problems were recorded at the last review.") },
            ) { RecordList(RecordListStatus.NotRecorded, "No information about current problems is available") }
            val results = model.results
            if (results == null) {
                InternationalPatientSummarySection("results", "Results", status = IpsSectionStatus.Unavailable, statusLabel = "Unavailable") {
                    Column {
                        BasicText("The results service did not answer, so results cannot be shown. This does not mean there are none.")
                        BasicText("Try again", Modifier.selectable(selected = false, role = Role.Button) { pending = model.retryResults() })
                        if (model.resultsStatus.isNotEmpty()) BasicText(model.resultsStatus)
                    }
                }
            } else {
                InternationalPatientSummarySection("results", "Results") {
                    Column {
                        BasicText(results)
                        BasicText(model.resultsStatus)
                    }
                }
            }
        }
    }
}

/** Why an NHS number is not valid, as the web apps' shared validator says it (the example's own Modulus 11 check). */
public enum class NhsNumberProblem(public val words: String) {
    Empty("Enter an NHS number"),
    Characters("An NHS number has numbers only, with spaces if you like"),
    Length("An NHS number is 10 digits long"),
    Checksum("This is not a valid NHS number. Check each digit and try again");

    public companion object {
        /** The problem with [typed], or null when it is a valid NHS number. */
        public fun of(typed: String): NhsNumberProblem? {
            val trimmed = typed.trim()
            if (trimmed.isEmpty()) return Empty
            val digits = trimmed.replace(" ", "")
            if (!digits.all { it in '0'..'9' }) return Characters
            if (digits.length != 10) return Length
            val values = digits.map { it - '0' }
            val sum = (0 until 9).sumOf { values[it] * (10 - it) }
            val check = 11 - sum % 11
            val expected = if (check == 11) 0 else check
            return if (expected == 10 || expected != values[9]) Checksum else null
        }
    }
}

public class FindPatientModel {
    public var family: String by mutableStateOf("")
    public var given: String by mutableStateOf("")
    public var nhsNumber: String by mutableStateOf("")
    public var nhsProblem: NhsNumberProblem? by mutableStateOf(null)
        private set
    public var results: List<DemoPatient>? by mutableStateOf(null)
        private set

    /** A name search: the query and the stored names are folded the same way, and the results show the stored spelling. */
    public fun search() {
        val f = DemoPatients.searchKey(family)
        val g = DemoPatients.searchKey(given)
        results = DemoPatients.all.filter {
            (f.isEmpty() || DemoPatients.searchKey(it.family).startsWith(f)) && (g.isEmpty() || DemoPatients.searchKey(it.given).startsWith(g))
        }
    }

    /** An exact NHS number: checked before any search, kept as typed when it fails, matched on its digits alone. */
    public fun searchNumber() {
        val problem = NhsNumberProblem.of(nhsNumber)
        nhsProblem = problem
        if (problem != null) {
            results = null
            return
        }
        val digits = nhsNumber.replace(" ", "")
        results = DemoPatients.all.filter { it.number.replace(" ", "") == digits }
    }

    public val heading: String
        get() = when (val n = results?.size ?: 0) {
            0 -> "No patients match"
            1 -> "1 patient matches"
            else -> "$n patients match"
        }

    /** Records with the same name and birth date may be one person: shown side by side, marked, never merged. */
    public fun isPossibleDuplicate(p: DemoPatient): Boolean =
        (results ?: emptyList()).count { it.family == p.family && it.given == p.given && it.born == p.born } > 1
}

@Composable
public fun FindPatientScreen(model: FindPatientModel = remember { FindPatientModel() }, onOpen: (DemoPatient) -> Unit = {}) {
    Column(Modifier.verticalScroll(rememberScrollState()), verticalArrangement = Arrangement.spacedBy(16.dp)) {
        BasicText("Search by name, or by an exact NHS number. Every result shows a date of birth and an NHS number, a single match is never opened for you, and records that may be the same person are shown side by side.")
        Field(label = "Family name") { BasicTextField(model.family, { model.family = it }, it) }
        Field(label = "Given name") { BasicTextField(model.given, { model.given = it }, it) }
        BasicText("Search", Modifier.selectable(selected = false, role = Role.Button) { model.search() })
        Field(label = "NHS number", error = model.nhsProblem?.words) { BasicTextField(model.nhsNumber, { model.nhsNumber = it }, it) }
        BasicText("Find by NHS number", Modifier.selectable(selected = false, role = Role.Button) { model.searchNumber() })
        model.results?.let { results ->
            BasicText(model.heading, Modifier.semantics { heading() })
            BasicText("Searched: this example's invented patients only, not a national or local register.")
            if (results.isEmpty()) BasicText("Check the spelling, or search with fewer details.")
            results.forEach { p ->
                Column(
                    Modifier
                        .semantics(mergeDescendants = true) {
                            contentDescription = "Open record for ${p.given} ${p.family}, ${ScreenFormat.born(p.born)}, NHS number ${p.number}"
                        }
                        .selectable(selected = false, role = Role.Button) { onOpen(p) },
                ) {
                    BasicText(p.name)
                    if (model.isPossibleDuplicate(p)) BasicText("Possible duplicate record")
                    BasicText("Born ${ScreenFormat.born(p.born)}, NHS number ${p.number}")
                }
            }
        }
    }
}
