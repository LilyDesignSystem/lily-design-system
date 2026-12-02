// Five journeys, the native forms of the web apps' /immunization-coverage (P53-T4), /fieldwork (P54-T5), /community-visits
// (P53-T3), /booking-change (P53-T12) and /volunteering (P54-T7), as in the Swift examples. ScreensTest checks the models. All of it
// is invented.
package io.github.lilydesignsystem.compose.examples

import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.selection.selectable
import androidx.compose.foundation.text.BasicText
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Modifier
import androidx.compose.ui.semantics.Role

// Immunization coverage ----------------------------------------------------------------------------------------------------

public class ImmunizationCoverageModel {
    public val cells: List<CoverageCell> = CoverageFigures.RAW_REPORTS.map(CoverageFigures::publish)
    /** true: the North district nurse, who may see North's names; false: a regional analyst, who may see none. */
    public var northNurse: Boolean by mutableStateOf(false)
    public var selected: String? by mutableStateOf(null)
    public val total: CoverageTotal get() = CoverageFigures.total(cells)

    /** The drill-down's follow-up list as names, or why it is not shown. */
    public fun followUp(cell: CoverageCell): Pair<List<String>?, String?> = when {
        cell is CoverageCell.Suppressed -> null to "Not shown: the figures for this district are suppressed."
        !(northNurse && cell.district == "North") -> null to "Your role cannot see named follow-up lists for ${cell.district}."
        else -> (FOLLOW_UP[cell.district] ?: emptyList()) to null
    }

    public companion object {
        /** Invented follow-up lists, by district. */
        public val FOLLOW_UP: Map<String, List<String>> = mapOf(
            "North" to listOf("Child A (invented), due MMR dose 1", "Child B (invented), due DTP dose 3"),
            "East" to listOf("Child C (invented), due MMR dose 2"),
        )

        /** What a cell says, in words, in the list and the drill-down alike. */
        public fun words(cell: CoverageCell): String = when (cell) {
            is CoverageCell.Coverage -> "${CoverageFigures.percent(cell.percent)} (${cell.numerator} of ${cell.denominator.value}${if (cell.denominator.estimated) ", estimated" else ""})"
            is CoverageCell.ZeroDenominator -> "Not calculated: no children in the target group"
            is CoverageCell.Missing -> "No report received"
            is CoverageCell.Suppressed -> "Suppressed: fewer than ${CoverageFigures.SUPPRESS_BELOW} children"
        }
    }
}

@Composable
public fun ImmunizationCoverageScreen(model: ImmunizationCoverageModel = remember { ImmunizationCoverageModel() }) {
    ScreenColumn {
        BasicText("Children aged 12 to 23 months who have had MMR dose 1, of all children aged 12 to 23 months. District immunization registers (invented), 1 July to 30 September 2026; 5 of 6 districts reported.")
        model.cells.forEach { c ->
            Column(Modifier.selectable(selected = model.selected == c.district, role = Role.Button) { model.selected = c.district }) {
                BasicText("${c.district}: ${ImmunizationCoverageModel.words(c)}")
                if (c is CoverageCell.Coverage && c.denominator.estimateSource != null) BasicText("Estimated: ${c.denominator.estimateSource}")
            }
        }
        val t = model.total
        BasicText("Total of districts with a figure: ${t.numerator} of ${t.denominator}, ${t.percent?.let(CoverageFigures::percent) ?: "not calculated"}. Leaves out ${t.excluded.joinToString(", ")}.")
        BasicText(
            if (model.northNurse) "Viewing as: North district nurse" else "Viewing as: Regional analyst",
            Modifier.selectable(selected = model.northNurse, role = Role.Switch) { model.northNurse = !model.northNurse },
        )
        model.cells.firstOrNull { it.district == model.selected }?.let { cell ->
            SectionHeading(cell.district)
            BasicText(ImmunizationCoverageModel.words(cell))
            val (names, why) = model.followUp(cell)
            if (why != null) BasicText(why) else if (names.isNullOrEmpty()) BasicText("No children to follow up.") else names.forEach { BasicText(it) }
        }
    }
}

// Fieldwork ----------------------------------------------------------------------------------------------------------------

public class FieldworkModel {
    public var revised: Boolean by mutableStateOf(false)

    /** Households with a bed net, of all households; only what the office received is counted. */
    public val cells: List<CoverageCell>
        get() = listOf(
            RawReport("North", 80, if (revised) Denominator(125, revised = "20 November 2026") else Denominator(100)),
            RawReport("East", 0, Denominator(60)),
            RawReport("South"),
        ).map(CoverageFigures::publish)

    public companion object {
        public val QUEUE: List<String> = (0 until 10).map { "Household ${101 + it} (invented): Finalized on this device, not yet received" } +
            listOf(
                "Household 111 (invented): Draft, not finished",
                "Household 87 (invented): Returned for correction: Age of the youngest child is missing",
                "Household 86 (invented): Received by the district office",
            )

        public fun words(cell: CoverageCell): String = when (cell) {
            is CoverageCell.Coverage -> CoverageFigures.percent(cell.percent)
            is CoverageCell.Missing -> "Unavailable: no report received"
            is CoverageCell.ZeroDenominator -> "Not calculated: no households"
            is CoverageCell.Suppressed -> "Suppressed"
        }
    }
}

@Composable
public fun FieldworkScreen(model: FieldworkModel = remember { FieldworkModel() }) {
    ScreenColumn {
        SectionHeading("Your interviews")
        BasicText("On this device, offline since 28 Nov, 17:05.")
        FieldworkModel.QUEUE.forEach { BasicText(it) }
        SectionHeading("District report")
        BasicText("Households with a bed net, November 2026. Interviews finalized since the last synchronization are not counted.")
        BasicText("Apply North's census revision (125 households)", Modifier.selectable(selected = model.revised, role = Role.Switch) { model.revised = !model.revised })
        model.cells.forEach { c ->
            if (c is CoverageCell.Coverage) {
                BasicText("${c.district}: ${c.numerator} of ${c.denominator.value}${c.denominator.revised?.let { ", revised $it" } ?: ""}, ${FieldworkModel.words(c)}")
            } else BasicText("${c.district}: ${FieldworkModel.words(c)}")
        }
    }
}

// Community visits ---------------------------------------------------------------------------------------------------------

public data class CommunityVisit(val id: String, val patient: String, val status: String, val confirmedAt: String? = null) {
    public val name: String get() = "Visit ${id.substringAfter("-")}, $patient"
    public val syncWords: String
        get() = when (status) {
            "saved" -> "Saved on this device, not sent"
            "sent" -> "Sent, no confirmation yet"
            "offline" -> "Not sent: no connection"
            else -> "Confirmed by the server at $confirmedAt"
        }
}

public class CommunityVisitsModel {
    public var visits: List<CommunityVisit> by mutableStateOf(listOf(CommunityVisit("visit-1", "EXAMPLE, Alexandra", "saved"), CommunityVisit("visit-2", "JONES, Mary", "saved")))
        private set
    public var online: Boolean by mutableStateOf(true)
    /** "confirm", "lose" (the confirmation is lost) or "hold" (it arrives later). */
    public var mode: String by mutableStateOf("confirm")
    public var serverCopies: List<String> by mutableStateOf(emptyList())
        private set
    public var held: List<Pair<String, String>> by mutableStateOf(emptyList())
        private set
    public var status: String by mutableStateOf("")
        private set
    private var minute = 0

    private fun set(id: String, status: String, at: String? = null) {
        visits = visits.map { if (it.id == id) it.copy(status = status, confirmedAt = at) else it }
    }

    public fun send(id: String) {
        val v = visits.firstOrNull { it.id == id } ?: return
        if (!online) {
            set(id, "offline")
            status = "${v.name}: not sent, no connection"
            return
        }
        if (id !in serverCopies) serverCopies = serverCopies + id
        set(id, "sent")
        minute++
        val receipt = id to "10:${minute.toString().padStart(2, '0')}"
        when (mode) {
            "confirm" -> receive(receipt)
            "hold" -> held = held + receipt
            else -> status = "${v.name}: sent, no confirmation yet"
        }
    }

    /** A receipt completes the visit it names and nothing else; a receipt for a confirmed or unknown visit changes nothing. */
    private fun receive(receipt: Pair<String, String>) {
        val v = visits.firstOrNull { it.id == receipt.first } ?: return
        if (v.status == "confirmed") return
        set(v.id, "confirmed", receipt.second)
        status = "${v.name} confirmed by the server at ${receipt.second}"
    }

    public fun deliverHeld() {
        val due = held
        held = emptyList()
        due.forEach(::receive)
    }
}

@Composable
public fun CommunityVisitsScreen(model: CommunityVisitsModel = remember { CommunityVisitsModel() }) {
    ScreenColumn {
        BasicText("Online", Modifier.selectable(selected = model.online, role = Role.Switch) { model.online = !model.online })
        listOf("confirm" to "The server confirms a visit at once", "lose" to "The server receives it, but its confirmation is lost", "hold" to "The server confirms it later").forEach { (m, words) ->
            BasicText(words, Modifier.selectable(selected = model.mode == m, role = Role.RadioButton) { model.mode = m })
        }
        ExampleButton("Deliver late confirmations (${model.held.size})", enabled = model.held.isNotEmpty()) { model.deliverHeld() }
        BasicText("Copies held by the server: ${model.serverCopies.size}")
        BasicText("Nurse K Example's round (invented), 1 December 2026, on this device only.")
        model.visits.forEach { v ->
            BasicText(v.name)
            BasicText(v.syncWords)
            if (v.status != "confirmed") ExampleButton(if (v.status == "saved") "Send: ${v.name}" else "Send again: ${v.name}") { model.send(v.id) }
        }
        if (model.status.isNotEmpty()) BasicText(model.status)
        BasicText("Visit 1 blood pressure: 148/92 mmHg by Nurse K Example on the visit; 138/88 mmHg by Dr A Example, a clinic correction. Both are kept.")
    }
}

// Booking change -----------------------------------------------------------------------------------------------------------

public class BookingChangeModel {
    public var current: String by mutableStateOf("Tuesday 8 December at 10:30")
        private set
    public var movedFrom: String? by mutableStateOf(null)
        private set
    public var requested: Boolean by mutableStateOf(false)
        private set
    public var choice: String? by mutableStateOf(null)
    public var interpreterConfirmed: Boolean by mutableStateOf(false)
    public var outcome: String by mutableStateOf("")
        private set
    public var history: List<String> by mutableStateOf(listOf("Booked for Tuesday 8 December at 10:30"))
        private set

    public fun requestMove() {
        requested = true
        history = history + "Patient asked to move it, with a Welsh interpreter"
    }

    public fun accept() {
        val slot = ALTERNATIVES.firstOrNull { it.first == choice } ?: return run { outcome = "Choose a new time" }
        val (_, words, available) = slot
        if (!available) {
            outcome = "$words was taken before you accepted it. Your appointment has not changed: it is still $current, $ZONE_WORDS."
            history = history + "Move to $words failed: taken first"
            choice = null
            return
        }
        movedFrom = current
        current = words
        requested = false
        outcome = "Moved to $words, $ZONE_WORDS"
        history = history + "Moved to $words"
    }

    public companion object {
        public const val ZONE_WORDS: String = "UK time"
        /** Alternative a is taken by another patient between being offered and being accepted (simulated). */
        public val ALTERNATIVES: List<Triple<String, String, Boolean>> = listOf(
            Triple("a", "Thursday 10 December at 09:00", false),
            Triple("b", "Friday 11 December at 14:00", true),
        )
    }
}

@Composable
public fun BookingChangeScreen(model: BookingChangeModel = remember { BookingChangeModel() }) {
    ScreenColumn {
        BasicText("When: ${model.current}, ${BookingChangeModel.ZONE_WORDS} (the clinic's time zone)")
        model.movedFrom?.let { BasicText("Moved from: $it, ${BookingChangeModel.ZONE_WORDS}") }
        BasicText("Where: Riverside Clinic, Cardiff (invented)")
        BasicText("Welsh interpreter: ${if (model.interpreterConfirmed) "Confirmed" else "Requested, not yet confirmed"}")
        if (!model.requested) ExampleButton("Ask to move this appointment") { model.requestMove() }
        else {
            BookingChangeModel.ALTERNATIVES.forEach { (id, words, _) ->
                BasicText(words, Modifier.selectable(selected = model.choice == id, role = Role.RadioButton) { model.choice = id })
            }
            ExampleButton("Accept this time") { model.accept() }
        }
        if (model.outcome.isNotEmpty()) BasicText(model.outcome)
        SectionHeading("For the clinic clerk")
        BasicText("Interpreter service has confirmed", Modifier.selectable(selected = model.interpreterConfirmed, role = Role.Switch) { model.interpreterConfirmed = !model.interpreterConfirmed })
        model.history.forEach { BasicText(it) }
    }
}

// Volunteering -------------------------------------------------------------------------------------------------------------

public data class VolunteerRole(val id: String, val title: String, val time: String?, val places: Int)

public class VolunteeringModel {
    public var server: List<VolunteerRole> by mutableStateOf(
        listOf(
            VolunteerRole("pack-6", "Food bank packing", "Saturday 6 December, 10:00 to 13:00", 1),
            VolunteerRole("pack-13", "Food bank packing", "Saturday 13 December, 10:00 to 13:00", 4),
            VolunteerRole("reading", "Reading buddy at the library", null, 3),
        ),
    )
        private set
    public var views: Map<String, List<VolunteerRole>> by mutableStateOf(APPLICANTS.associateWith { server })
        private set
    /** Per applicant: the state in words ("Applied", "Confirmed", "On the waiting list"), the words, and any real alternative. */
    public var outcomes: Map<String, Triple<String, String, VolunteerRole?>> by mutableStateOf(emptyMap())
        private set
    private val waiting = mutableMapOf<String, MutableList<String>>()

    public fun refresh(who: String) {
        views = views + (who to server)
    }

    public fun apply(who: String, roleId: String) {
        val role = server.firstOrNull { it.id == roleId } ?: return
        val time = role.time
        val outcome = when {
            time == null -> Triple("Applied", "Applied for ${role.title}. A coordinator will contact you within a week; there is no shift to book.", null)
            role.places > 0 -> {
                server = server.map { if (it.id == roleId) it.copy(places = it.places - 1) else it }
                Triple("Confirmed", "Confirmed: ${role.title}, $time.", null)
            }
            else -> {
                val queue = waiting.getOrPut(roleId) { mutableListOf() }.apply { add(who) }
                Triple(
                    "On the waiting list",
                    "The last place on $time was taken just before you. You are on its waiting list, number ${queue.size}.",
                    server.firstOrNull { it.id != roleId && it.title == role.title && it.places > 0 },
                )
            }
        }
        outcomes = outcomes + (who to outcome)
    }

    public companion object {
        public val APPLICANTS: List<String> = listOf("Applicant A", "Applicant B")
    }
}

@Composable
public fun VolunteeringScreen(model: VolunteeringModel = remember { VolunteeringModel() }) {
    ScreenColumn {
        VolunteeringModel.APPLICANTS.forEach { who ->
            SectionHeading(who)
            model.views[who].orEmpty().forEach { r ->
                BasicText("${r.title}, ${r.time?.let { "$it: ${if (r.places == 1) "1 place left" else "${r.places} places left"}" } ?: "open-ended, no shift"}")
                ExampleButton("Apply: ${r.title}, ${r.time ?: "open-ended"}", enabled = model.outcomes[who] == null) { model.apply(who, r.id) }
            }
            ExampleButton("Refresh the list") { model.refresh(who) }
            model.outcomes[who]?.let { (state, words, alt) ->
                BasicText("$state. $words")
                alt?.time?.let { BasicText("Places are still open on $it: ${alt.places} left.") }
            }
        }
        BasicText("Public preview of a listing: Help at a winter coat swap, in Riverside, with Riverside Residents (invented). The contact's details are for the checker only.")
    }
}
