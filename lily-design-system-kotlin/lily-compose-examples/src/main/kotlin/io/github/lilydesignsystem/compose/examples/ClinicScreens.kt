// Five clinic screens, the native forms of the web apps' /ward-board, /observations-chart, /flow-board, /results-inbox and
// /handover, as in the Swift examples. Each state, flag and priority is words, never colour alone; a list names its scope
// (P53-T11); a change is summarised once. ScreensTest checks the models. All of it is invented.
package io.github.lilydesignsystem.compose.examples

import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.selection.selectable
import androidx.compose.foundation.text.BasicText
import androidx.compose.foundation.text.BasicTextField
import androidx.compose.foundation.verticalScroll
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Modifier
import androidx.compose.ui.semantics.Role
import androidx.compose.ui.semantics.heading
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.unit.dp
import io.github.lilydesignsystem.compose.DurationView
import io.github.lilydesignsystem.compose.EarlyWarningScoreView
import io.github.lilydesignsystem.compose.Field
import io.github.lilydesignsystem.compose.ObservationView

/** A text button in the examples: a real button for TalkBack, at least the minimum touch target. */
@Composable
internal fun ExampleButton(label: String, enabled: Boolean = true, onClick: () -> Unit) {
    BasicText(label, Modifier.selectable(selected = false, enabled = enabled, role = Role.Button, onClick = onClick))
}

@Composable
internal fun ScreenColumn(content: @Composable () -> Unit) {
    Column(Modifier.verticalScroll(rememberScrollState()), verticalArrangement = Arrangement.spacedBy(12.dp)) { content() }
}

@Composable
internal fun SectionHeading(text: String) {
    BasicText(text, Modifier.semantics { heading() })
}

// Ward board ---------------------------------------------------------------------------------------------------------------

public data class WardBed(val bed: String, val state: String, val patient: String, val score: Int? = null, val band: String? = null) {
    public val stateWords: String get() = when (state) { "occupied" -> "Occupied"; "free" -> "Free"; else -> "Being cleaned" }
}

public class WardBoardModel {
    public var beds: List<WardBed> by mutableStateOf(
        listOf(
            WardBed("Bed 1", "occupied", "JONES, Mary", 1, "low"),
            WardBed("Bed 2", "occupied", "OKAFOR, Chidi", 6, "medium"),
            WardBed("Bed 3", "cleaning", ""),
            WardBed("Bed 4", "free", ""),
        ),
    )
        private set
    public var showingSnapshot: Boolean by mutableStateOf(false)
    public val summary: String get() = summarise(beds)

    public fun finishCleaning() {
        beds = beds.map { if (it.state == "cleaning") it.copy(state = "free") else it }
    }

    public companion object {
        /** Invented, and a constant: nothing on the current board can change it. */
        public val snapshot: List<WardBed> = listOf(
            WardBed("Bed 1", "occupied", "JONES, Mary", 2, "low"),
            WardBed("Bed 2", "occupied", "OKAFOR, Chidi", 3, "low"),
            WardBed("Bed 3", "cleaning", ""),
            WardBed("Bed 4", "occupied", "EXAMPLE, Alexander", 0, "low"),
        )
        public const val SNAPSHOT_HEADING: String = "Ward 7 as it was at 14 November 2026, 06:00"

        public fun summarise(beds: List<WardBed>): String =
            "${beds.count { it.state == "free" }} free, ${beds.count { it.state == "cleaning" }} being cleaned, of ${beds.size} beds"
    }
}

@Composable
public fun WardBoardScreen(model: WardBoardModel = remember { WardBoardModel() }) {
    @Composable fun beds(list: List<WardBed>) = list.forEach { b ->
        Column(Modifier.semantics(mergeDescendants = true) {}) {
            BasicText("${b.bed}: ${b.stateWords}")
            BasicText(if (b.patient.isEmpty()) "Patient: None" else "Patient: ${b.patient}")
            if (b.score != null && b.band != null) {
                EarlyWarningScoreView(score = b.score.toString(), system = "NEWS2", band = b.band, bandLabel = b.band.replaceFirstChar { it.uppercase() })
            } else BasicText("Early warning score: not applicable")
        }
    }
    ScreenColumn {
        if (model.showingSnapshot) {
            SectionHeading(WardBoardModel.SNAPSHOT_HEADING)
            BasicText("A snapshot: read-only, and not the current state of the ward.")
            BasicText(WardBoardModel.summarise(WardBoardModel.snapshot))
            beds(WardBoardModel.snapshot)
            ExampleButton("Return to the current board") { model.showingSnapshot = false }
        } else {
            ExampleButton("View the 06:00 snapshot") { model.showingSnapshot = true }
            BasicText("Ward 7, Riverside Hospital (invented), now. Other wards are not shown.")
            BasicText(model.summary)
            beds(model.beds)
            ExampleButton("Mark cleaning finished") { model.finishCleaning() }
        }
    }
}

// Observations chart -------------------------------------------------------------------------------------------------------

public data class RespirationReading(
    val time: String, val rate: Int, val code: String, val flag: String? = null,
    val score: Int? = null, val band: String? = null, val bandWords: String? = null, val escalation: String? = null,
)

public class ObservationsChartModel {
    public var shown: Int by mutableStateOf(5)
    public var added: List<RespirationReading> by mutableStateOf(emptyList())
        private set
    public var draft: String by mutableStateOf("")
    public var draftError: String by mutableStateOf("")
        private set
    public var dictationStatus: String by mutableStateOf("")
        private set

    /** The readings in time order: the headline, the chart and the list all read this, so they cannot disagree. */
    public val readings: List<RespirationReading> get() = (ALL.take(shown) + added).sortedBy { minutes(it.time) }
    public val latest: RespirationReading get() = readings.last()

    /** The rate the person reviewed, when the field holds a whole number. */
    public val reviewed: Int? get() = draft.trim().takeIf { it.length in 1..3 && it.all { c -> c in '0'..'9' } }?.toInt()
    public val confirmLabel: String get() = reviewed?.let { "Confirm $it breaths/min at $DICTATED_AT" } ?: "Confirm the reading"

    public fun choose(value: String) {
        draft = value
        draftError = ""
    }

    public fun cancelDictation() {
        draft = ""
        draftError = ""
        dictationStatus = "Dictated reading discarded; the chart is unchanged"
    }

    /** Adds exactly one reading, with the reviewed value, at the dictation time; nothing reaches the chart before this. */
    public fun confirmDictation(): Boolean {
        val value = reviewed
        if (value == null || value < 1) {
            draftError = "Choose what was said, or type the rate as a whole number of breaths per minute"
            dictationStatus = ""
            return false
        }
        val high = value > 20
        val low = value < 12
        added = added + RespirationReading(DICTATED_AT, value, if (high) "H" else if (low) "L" else "N", if (high) "High" else if (low) "Low" else null)
        dictationStatus = "Added $value breaths/min at $DICTATED_AT"
        draft = ""
        draftError = ""
        return true
    }

    public companion object {
        public val ALL: List<RespirationReading> = listOf(
            RespirationReading("06:00", 18, "N", null, 0, "low", "Low", "Routine monitoring"),
            RespirationReading("07:00", 19, "N", null, 0, "low", "Low", "Routine monitoring"),
            RespirationReading("10:00", 20, "N", null, 0, "low", "Low", "Routine monitoring"),
            RespirationReading("14:00", 23, "H", "High", 2, "low", "Low", "Ward-based response"),
            RespirationReading("18:00", 26, "H", "High", 5, "medium", "Medium", "Urgent ward-based response"),
            RespirationReading("22:00", 16, "N", null, 1, "low", "Low", "Ward-based response"),
        )
        public const val DICTATED_AT: String = "19:00"
        public val CANDIDATES: List<String> = listOf("15", "50")

        public fun minutes(time: String): Int = time.split(":").let { it[0].toInt() * 60 + it[1].toInt() }

        /** Minutes since 06:00: the chart's x, so an hour is the same width anywhere on the axis (GTAB-085). */
        public fun elapsed(time: String): Int = minutes(time) - minutes("06:00")
    }
}

@Composable
public fun ObservationsChartScreen(model: ObservationsChartModel = remember { ObservationsChartModel() }) {
    val latest = model.latest
    ScreenColumn {
        BasicText("Respiration rate for an invented patient on 14 November 2026, with the latest reading and the early warning score your own validated code computed.")
        ObservationView(value = latest.rate.toString(), unit = "breaths/min", interpretation = latest.code, flagLabel = latest.flag, range = "12–20", label = "Respiration rate, latest, ${latest.time}")
        if (latest.score != null && latest.band != null) {
            EarlyWarningScoreView(score = latest.score.toString(), system = "NEWS2", band = latest.band, bandLabel = latest.bandWords, escalation = latest.escalation)
        } else BasicText("NEWS2: not yet scored for the ${latest.time} reading")
        ExampleButton("Show the 22:00 reading", enabled = model.shown < ObservationsChartModel.ALL.size) { model.shown = ObservationsChartModel.ALL.size }
        SectionHeading("Respiration rate, breaths per minute")
        model.readings.forEach { r ->
            BasicText("${r.time} (${ObservationsChartModel.elapsed(r.time)} minutes since 06:00): ${r.rate}, flag ${r.flag ?: "None"}")
        }
        SectionHeading("A dictated reading to review")
        BasicText("Dictated at ${ObservationsChartModel.DICTATED_AT} (a scripted, invented transcript): “Respiration rate fifteen… fifty, breaths per minute.”")
        ObservationsChartModel.CANDIDATES.forEach { c ->
            BasicText("$c breaths/min", Modifier.selectable(selected = model.draft == c, role = Role.RadioButton) { model.choose(c) })
        }
        Field(label = "Rate to add, breaths/min", error = model.draftError.ifEmpty { null }) { BasicTextField(model.draft, { model.draft = it }, it) }
        ExampleButton(model.confirmLabel) { model.confirmDictation() }
        ExampleButton("Cancel") { model.cancelDictation() }
        if (model.dictationStatus.isNotEmpty()) BasicText(model.dictationStatus)
    }
}

// Flow board ---------------------------------------------------------------------------------------------------------------

public data class ClinicAppointment(
    val timeLabel: String, val patient: String, val status: String, val urgent: Boolean, val room: String, val minutes: Int,
) {
    public val statusWords: String
        get() = when (status) { "booked" -> "Booked"; "arrived" -> "Arrived, waiting"; "in-room" -> "In the consulting room"; else -> "Seen" }
}

public class FlowBoardModel {
    public var appointments: List<ClinicAppointment> by mutableStateOf(
        listOf(
            ClinicAppointment("09:00", "JONES, Mary", "done", false, "Room 1", 0),
            ClinicAppointment("09:20", "OKAFOR, Chidi", "in-room", true, "Room 2", 12),
            ClinicAppointment("09:40", "NGUYEN, Linh", "arrived", false, "", 25),
            ClinicAppointment("10:00", "SINGH, Harpreet", "booked", false, "", 0),
        ),
    )
        private set
    public var summary: String by mutableStateOf("")
        private set
    public val waiting: Int get() = appointments.count { it.status == "arrived" }

    /** New data from the clinic system: it arrives when asked for, never on a timer. */
    public fun refresh() {
        appointments = appointments.map {
            when (it.status) {
                "booked" -> it.copy(status = "arrived", minutes = 1)
                "arrived" -> it.copy(minutes = it.minutes + 5)
                else -> it
            }
        }
        summary = "Updated: $waiting waiting, ${appointments.count(::overdue)} waiting over $OVERDUE_AFTER minutes"
    }

    public companion object {
        /** Waiting longer than this is overdue; the clinic sets the rule, the screen only shows it. */
        public const val OVERDUE_AFTER: Int = 20
        public fun overdue(a: ClinicAppointment): Boolean = a.status == "arrived" && a.minutes > OVERDUE_AFTER
    }
}

@Composable
public fun FlowBoardScreen(model: FlowBoardModel = remember { FlowBoardModel() }) {
    ScreenColumn {
        BasicText("Riverside Clinic outpatients (invented), today only: ${model.appointments.size} appointments, in time order; ${model.waiting} waiting. Updated only when you press Refresh.")
        ExampleButton("Refresh") { model.refresh() }
        if (model.summary.isNotEmpty()) BasicText(model.summary)
        model.appointments.forEach { a ->
            Column(Modifier.semantics(mergeDescendants = true) {}) {
                BasicText("${a.timeLabel}, ${a.patient}")
                BasicText("${a.statusWords}. ${if (a.urgent) "Urgent" else "Routine"}. ${a.room.ifEmpty { "Room not yet given" }}.")
                if (FlowBoardModel.overdue(a)) BasicText("Waiting over ${FlowBoardModel.OVERDUE_AFTER} minutes")
                if (a.status == "arrived" || a.status == "in-room") DurationView("${a.minutes} minutes", "PT${a.minutes}M", label = "Time in status")
            }
        }
    }
}

// Results inbox ------------------------------------------------------------------------------------------------------------

public data class InboxResult(
    val id: String, val patient: String, val test: String, val value: String, val unit: String, val interpretation: String,
    val flagLabel: String?, val range: String, val urgent: Boolean, val reviewedBy: String? = null,
)

public class ResultsInboxModel {
    public var results: List<InboxResult> by mutableStateOf(
        listOf(
            InboxResult("r1", "JONES, Mary", "Potassium", "5.9", "mmol/L", "H", "High", "3.5–5.3", true),
            InboxResult("r2", "OKAFOR, Chidi", "Haemoglobin", "131", "g/L", "N", null, "130–170", false),
            InboxResult("r3", "NGUYEN, Linh", "Sodium", "128", "mmol/L", "L", "Low", "133–146", false),
        ),
    )
        private set
    public var selected: Set<String> by mutableStateOf(emptySet())
    public var summary: String by mutableStateOf("")
        private set
    public val unreviewed: Int get() = results.count { it.reviewedBy == null }

    public fun markReviewed() {
        if (selected.isEmpty()) return run { summary = "Select at least one result first." }
        results = results.map { if (it.id in selected) it.copy(reviewedBy = "$REVIEWER at 09:30") else it }
        summary = "${selected.size} marked as reviewed."
        selected = emptySet()
    }

    public fun markUrgent() {
        if (selected.isEmpty()) return run { summary = "Select at least one result first." }
        results = results.map { if (it.id in selected) it.copy(urgent = true) else it }
        summary = "${selected.size} marked as urgent."
    }

    public companion object {
        /** The reviewer is the signed-in clinician; the time is when the action was taken. Both are the application's. */
        public const val REVIEWER: String = "Dr A. Rahman"
    }
}

@Composable
public fun ResultsInboxScreen(model: ResultsInboxModel = remember { ResultsInboxModel() }) {
    ScreenColumn {
        BasicText("Example General Practice (invented), results received today: ${model.results.size}, oldest first; ${model.unreviewed} not yet reviewed. Results for other practices and earlier days are not in this list.")
        ExampleButton("Mark selected as reviewed") { model.markReviewed() }
        ExampleButton("Mark selected as urgent") { model.markUrgent() }
        if (model.summary.isNotEmpty()) BasicText(model.summary)
        model.results.forEach { r ->
            Column(
                Modifier.selectable(selected = r.id in model.selected, role = Role.Checkbox) {
                    model.selected = if (r.id in model.selected) model.selected - r.id else model.selected + r.id
                },
            ) {
                BasicText("${r.test} for ${r.patient}")
                ObservationView(value = r.value, unit = r.unit, interpretation = r.interpretation, flagLabel = r.flagLabel, range = r.range)
                BasicText("${if (r.urgent) "Urgent" else "Routine"}. ${r.reviewedBy?.let { "Reviewed by $it" } ?: "Not reviewed"}.")
            }
        }
    }
}

// Handover rehearsal -------------------------------------------------------------------------------------------------------

public class HandoverModel {
    public var patient: Int by mutableStateOf(0)
        private set
    public var drafts: List<Map<String, String>> by mutableStateOf(PATIENTS.map { emptyMap() })
        private set
    public var message: String by mutableStateOf("")
        private set

    public fun choose(index: Int) {
        if (index != patient) message = ""
        patient = index
    }

    public fun draft(part: String): String = drafts[patient][part] ?: ""
    public fun setDraft(part: String, text: String) {
        drafts = drafts.mapIndexed { i, d -> if (i == patient) d + (part to text) else d }
    }

    /** Sends nothing, says so, and keeps the text where it was. */
    public fun rehearse() {
        message = "Rehearsal only. Nothing was sent, and the text is still here, under ${PATIENTS[patient]}."
    }

    public companion object {
        public val PARTS: List<Triple<String, String, String>> = listOf(
            Triple("situation", "Situation", "What is happening now"), Triple("background", "Background", "What led to it"),
            Triple("assessment", "Assessment", "What you think the problem is"), Triple("recommendation", "Recommendation", "What you need, and by when"),
        )
        /** Invented people: no record is anywhere in this repository. */
        public val PATIENTS: List<String> = listOf("Example, Alex (born 3 Feb 1949)", "Example, Alexis (born 3 Feb 1979)")
    }
}

@Composable
public fun HandoverScreen(model: HandoverModel = remember { HandoverModel() }) {
    ScreenColumn {
        BasicText("This page is a local rehearsal. It sends nothing to anyone. Use invented text, never a real person's details.")
        HandoverModel.PATIENTS.forEachIndexed { i, name ->
            BasicText(name, Modifier.selectable(selected = model.patient == i, role = Role.RadioButton) { model.choose(i) })
        }
        BasicText("This handover is for: ${HandoverModel.PATIENTS[model.patient]}. Destination in this rehearsal: Ward 4B night team (invented).")
        HandoverModel.PARTS.forEach { (id, label, hint) ->
            Field(label = label, description = hint) { BasicTextField(model.draft(id), { model.setDraft(id, it) }, it) }
        }
        ExampleButton("Rehearse handover") { model.rehearse() }
        if (model.message.isNotEmpty()) BasicText(model.message)
    }
}
