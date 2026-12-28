// The last six screens, the native forms of the web apps' /report-a-streetlight (P54-T4), /election-information (P54-T6), /funding
// (P54-T8), /registration (P53-T5), /referral-pathway (P53-T2) and the /dialog-flow session timeout (P58-T2), as in the Swift
// examples. ScreensTest checks the models. All of it is invented.
package io.github.lilydesignsystem.compose.examples

import androidx.compose.foundation.selection.selectable
import androidx.compose.foundation.text.BasicText
import androidx.compose.foundation.text.BasicTextField
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Modifier
import androidx.compose.ui.semantics.Role
import io.github.lilydesignsystem.compose.ErrorSummary
import io.github.lilydesignsystem.compose.Field
import io.github.lilydesignsystem.compose.Problem
import kotlinx.coroutines.delay
import java.math.BigDecimal
import java.text.NumberFormat
import java.util.Currency
import java.util.Locale

// Report a streetlight -----------------------------------------------------------------------------------------------------

public class StreetlightReportModel {
    public var street: String by mutableStateOf("")
    public var landmark: String by mutableStateOf("")
    public var problem: String by mutableStateOf("")
    public var name: String by mutableStateOf("")
    public var email: String by mutableStateOf("")
    public var serviceAccepts: Boolean by mutableStateOf(true)
    public var emailWorks: Boolean by mutableStateOf(true)
    /** "report", "check" or "received". */
    public var step: String by mutableStateOf("report")
        private set
    public var errors: List<String> by mutableStateOf(emptyList())
        private set
    public var submitError: String by mutableStateOf("")
        private set
    public var reference: String by mutableStateOf("")
        private set
    public var emailSent: Boolean? by mutableStateOf(null)
        private set
    public var caseOpen: Boolean by mutableStateOf(true)
        private set
    public var timeline: List<String> by mutableStateOf(emptyList())
        private set

    public val location: String get() = street.trim().ifEmpty { "Near: ${landmark.trim()}" }

    public fun check() {
        val e = mutableListOf<String>()
        if (street.isBlank() && landmark.isBlank()) e += "Enter a street address, or describe a landmark near the light"
        if (PROBLEMS[problem] == null) e += "Choose what is wrong with the light"
        if (email.isNotBlank() && '@' !in email) e += "Enter an email address in the correct format, like name@example.com"
        errors = e
        if (e.isEmpty()) step = "check"
    }

    /** What the public sees: the location and the problem, never the reporter. */
    public val publicPreview: List<String> get() = listOf(location, PROBLEMS[problem].orEmpty())
    public val councilPreview: List<String> get() = publicPreview + listOf(name.ifBlank { "Not given" }, email.ifBlank { "Not given: no receipt by email" })

    /** Nothing was received when the service refuses, so there is no reference and no receipt. */
    public fun submit() {
        if (!serviceAccepts) {
            submitError = "The council's service did not accept the report. Nothing has been sent. Try again, or call 0300 000 0000 (invented)."
            return
        }
        submitError = ""
        reference = "SL-20481"
        emailSent = if (email.isBlank()) null else emailWorks
        timeline = listOf("1 Dec 09:12: Reported by a resident")
        caseOpen = true
        step = "received"
    }

    public val emailWords: String
        get() = when (emailSent) {
            null -> "No email given, so no email was sent. Keep your reference."
            true -> "A copy was sent to $email."
            false -> "We could not send the email. Your report is still open; keep your reference."
        }

    public fun transfer() { timeline = timeline + "2 Dec 08:30: Transferred from the Highways office to the street lighting contractor (invented)" }
    public fun repaired() { timeline = timeline + "4 Dec 15:00: Contractor marked it repaired"; caseOpen = false }
    public fun notFixed() { timeline = timeline + "5 Dec 19:40: Resident replied: the light is still not working. Reopened."; caseOpen = true }

    public companion object {
        public val PROBLEMS: Map<String, String> = mapOf("out" to "The light is out", "day-on" to "The light is on during the day", "damaged" to "The column is damaged")
    }
}

@Composable
public fun StreetlightReportScreen(model: StreetlightReportModel = remember { StreetlightReportModel() }) {
    ScreenColumn {
        BasicText("The service accepts reports", Modifier.selectable(selected = model.serviceAccepts, role = Role.Switch) { model.serviceAccepts = !model.serviceAccepts })
        BasicText("Confirmation emails are delivered", Modifier.selectable(selected = model.emailWorks, role = Role.Switch) { model.emailWorks = !model.emailWorks })
        when (model.step) {
            "report" -> {
                if (model.errors.isNotEmpty()) ErrorSummary(title = "There is a problem", problems = model.errors.map { Problem(it) {} })
                Field(label = "Street address") { BasicTextField(model.street, { model.street = it }, it) }
                Field(label = "Or describe a landmark near it") { BasicTextField(model.landmark, { model.landmark = it }, it) }
                StreetlightReportModel.PROBLEMS.forEach { (k, words) ->
                    BasicText(words, Modifier.selectable(selected = model.problem == k, role = Role.RadioButton) { model.problem = k })
                }
                Field(label = "Your name (only the council sees it)") { BasicTextField(model.name, { model.name = it }, it) }
                Field(label = "Email for your receipt (only the council sees it)") { BasicTextField(model.email, { model.email = it }, it) }
                ExampleButton("Continue") { model.check() }
            }
            "check" -> {
                SectionHeading("What the public sees")
                model.publicPreview.forEach { BasicText(it) }
                SectionHeading("What the council receives")
                model.councilPreview.forEach { BasicText(it) }
                if (model.submitError.isNotEmpty()) BasicText(model.submitError)
                ExampleButton("Send the report") { model.submit() }
            }
            else -> {
                SectionHeading("Report received")
                BasicText("Reference ${model.reference}. Handled by the Highways office, Example Council (invented). We will tell you within 5 working days what will happen next.")
                BasicText(model.emailWords)
                BasicText("Status: ${if (model.caseOpen) "Open" else "Marked repaired"}")
                BasicText("Location: ${model.location}. Problem: ${StreetlightReportModel.PROBLEMS[model.problem]}.")
                model.timeline.forEach { BasicText(it) }
                ExampleButton("The council transfers it") { model.transfer() }
                ExampleButton("The contractor marks it repaired") { model.repaired() }
                if (!model.caseOpen) ExampleButton("The light is still not working") { model.notFixed() }
            }
        }
    }
}

// Election information -----------------------------------------------------------------------------------------------------

public class ElectionModel {
    public var query: String by mutableStateOf("")
    public var found: List<String>? by mutableStateOf(null)
        private set
    public var practiceChoice: String by mutableStateOf("")
    public var practiceDone: Boolean by mutableStateOf(false)
        private set
    public var declared: Boolean by mutableStateOf(false)
        private set

    public fun search() {
        val q = query.trim().lowercase()
        found = SITES.filter { q.isNotEmpty() && it.first.lowercase().startsWith(q) }.map { it.second }
    }

    public fun castPractice() { if (practiceChoice.isNotEmpty()) practiceDone = true }

    public val tallies: List<Pair<String, Int>>
        get() = if (declared) listOf("A Candidate (invented)" to 10120, "B Candidate (invented)" to 10890) else listOf("A Candidate (invented)" to 4210, "B Candidate (invented)" to 3980)

    public val publication: String
        get() = if (declared) "Declared by the returning officer (invented). This is the official result." else "Provisional: 12 of 30 counting areas reported. Not a result; no winner yet."

    /** The winner, only once declared: a partial count names none. */
    public val elected: String? get() = if (declared) tallies.maxByOrNull { it.second }?.first else null

    public fun declare() { declared = true }

    public companion object {
        public val SITES: List<Pair<String, String>> = listOf(
            "Riverside" to "Riverside Library (invented), Riverside. Open 07:00 to 22:00. Help in English, Welsh, Polish. Step-free; a large-print ballot and a tactile voting device.",
            "Hillfoot" to "Hillfoot Community Hall (invented), Hillfoot. Open 07:00 to 22:00. Help in English, Welsh. Ramp at the side door; seating while you wait.",
        )
    }
}

@Composable
public fun ElectionInformationScreen(model: ElectionModel = remember { ElectionModel() }) {
    ScreenColumn {
        SectionHeading("Where to vote")
        Field(label = "Town or area") { BasicTextField(model.query, { model.query = it }, it) }
        ExampleButton("Find") { model.search() }
        model.found?.let { list -> if (list.isEmpty()) BasicText("No polling place found for \"${model.query}\". Check the spelling, or call 0300 000 0001 (invented).") else list.forEach { BasicText(it) } }
        SectionHeading("Practice ballot: not a real vote")
        if (model.practiceDone) {
            BasicText("Practice finished: you chose ${model.practiceChoice}. This was practice. Nothing was recorded or sent, and you have not voted.")
        } else {
            listOf("Apple", "Pear").forEach { c -> BasicText("$c (practice)", Modifier.selectable(selected = model.practiceChoice == c, role = Role.RadioButton) { model.practiceChoice = c }) }
            ExampleButton("Cast practice vote") { model.castPractice() }
        }
        SectionHeading("Riverside ward (invented)")
        BasicText(model.publication)
        model.tallies.forEach { (c, v) -> BasicText("$c${if (model.elected == c) ", elected" else ""}: ${NumberFormat.getIntegerInstance(Locale.UK).format(v)}") }
        if (!model.declared) ExampleButton("Simulate the declaration") { model.declare() }
    }
}

// Funding ------------------------------------------------------------------------------------------------------------------

/** Money in minor units of its own currency, never converted. */
public data class Money(val currency: String, val minor: Long) {
    /** The amount in its own currency for a locale, with the currency's own decimals (JPY 0, GBP 2, KWD 3) from the platform. */
    public fun formatted(locale: Locale = Locale.UK): String {
        val c = Currency.getInstance(currency)
        val f = NumberFormat.getCurrencyInstance(locale).apply { this.currency = c; minimumFractionDigits = c.defaultFractionDigits; maximumFractionDigits = c.defaultFractionDigits }
        return f.format(BigDecimal.valueOf(minor, c.defaultFractionDigits))
    }
}

public data class Pledge(val donor: String, val pledged: Money, val schedule: String, val payments: List<Money>) {
    /** Received and outstanding in the pledge's own currency, and overpaid when more arrived (said, not hidden as zero). */
    public fun balance(): Triple<Money, Money, Money?> {
        val received = payments.sumOf { it.minor }
        val left = pledged.minor - received
        val c = pledged.currency
        return Triple(Money(c, received), Money(c, maxOf(left, 0)), if (left < 0) Money(c, -left) else null)
    }
}

public object FundingData {
    public val PLEDGES: List<Pledge> = listOf(
        Pledge("A Foundation (invented)", Money("EUR", 10000), "Four quarterly payments of €25", listOf(Money("EUR", 2500))),
        Pledge("B Trust (invented)", Money("GBP", 50000), "One payment", emptyList()),
    )
    /** Recommended, awarded and paid out are different stages, never added together. */
    public val GRANTS: List<Pair<String, List<Money?>>> = listOf(
        "Reading club (invented)" to listOf(Money("GBP", 300000), Money("GBP", 300000), Money("GBP", 150000)),
        "Winter warm space (invented)" to listOf(Money("GBP", 200000), null, null),
    )
    public const val ESTIMATE: String = "Children reached by the reading club by the end of 2027: an estimate of 1,200 children (80% interval 900 to 1,600), Reach model version 2.1 (invented), run 20 November 2026"
}

@Composable
public fun FundingScreen() {
    ScreenColumn {
        SectionHeading("Pledges, in their original currency")
        FundingData.PLEDGES.forEach { p ->
            val (received, outstanding, over) = p.balance()
            BasicText("${p.donor}: pledged ${p.pledged.formatted()}, ${p.schedule}. Received ${received.formatted()}, outstanding ${outstanding.formatted()}${over?.let { "; overpaid by ${it.formatted()}" } ?: ""}.")
        }
        SectionHeading("Grants by stage")
        FundingData.GRANTS.forEach { (project, stages) ->
            BasicText("$project: recommended ${stages[0]?.formatted() ?: "Not recommended"}; awarded ${stages[1]?.formatted() ?: "Not awarded yet"}; paid out ${stages[2]?.formatted() ?: "Nothing paid out yet"}.")
        }
        SectionHeading("A modelled estimate")
        BasicText(FundingData.ESTIMATE)
    }
}

// Registration -------------------------------------------------------------------------------------------------------------

public data class RegisterRecord(val key: String, val names: List<String>, val year: Int, val month: Int?, val provisional: Boolean, val identifier: String, val duplicateOf: String? = null) {
    public val nameWords: String get() = if (names.size == 1) "${names[0]} (one name)" else names.joinToString(" ")
    /** A birth date known only to the year or the month says so; no day is made up. */
    public val bornWords: String get() = month?.let { "${ScreenFormat.monthName(it)} $year (day not known)" } ?: "$year (year only)"
}

public class RegistrationModel {
    public var name: String by mutableStateOf("")
    public var year: String by mutableStateOf("")
    public var results: List<RegisterRecord>? by mutableStateOf(null)
        private set
    public var actingForChild: Boolean by mutableStateOf(false)
        private set
    public var shared: String by mutableStateOf("")
        private set

    public fun search() {
        val n = name.trim().lowercase()
        val y = year.trim()
        results = REGISTER.filter { r -> (n.isEmpty() || r.names.any { it.lowercase().startsWith(n) }) && (y.isEmpty() || r.year.toString() == y) }
    }

    public fun actFor(child: Boolean) {
        if (child != actingForChild) shared = ""
        actingForChild = child
    }

    public val heading: String get() = if (actingForChild) "Records for Ama Example (you are acting for them)" else "Your records"
    public val whose: String get() = if (actingForChild) "Ama Example's" else "your"

    public fun share() {
        shared = "Shared $whose immunization record with the school nurse (invented), for school entry, from 1 December 2026 to 31 January 2027."
    }

    public companion object {
        public val REGISTER: List<RegisterRecord> = listOf(
            RegisterRecord("p1", listOf("Amara"), 1987, null, true, "Hospital number RH-004213, issued by Riverside Hospital (invented). Issued here at registration."),
            RegisterRecord("p2", listOf("Amara"), 1987, 6, true, "Clinic number HC-118, issued by Hillfoot Clinic (invented). Not checked against a document.", duplicateOf = "p1"),
            RegisterRecord("p3", listOf("João", "Silva"), 1990, 3, false, "Passport CB123456 (invented), issued by Portugal. Seen by the registrar."),
        )

        public fun possibleDuplicate(r: RegisterRecord): Boolean = r.duplicateOf != null || REGISTER.any { it.duplicateOf == r.key }
    }
}

@Composable
public fun RegistrationScreen(model: RegistrationModel = remember { RegistrationModel() }) {
    ScreenColumn {
        Field(label = "Any name") { BasicTextField(model.name, { model.name = it }, it) }
        Field(label = "Year of birth") { BasicTextField(model.year, { model.year = it }, it) }
        ExampleButton("Search the register") { model.search() }
        model.results?.let { results ->
            SectionHeading(if (results.size == 1) "1 record matches" else if (results.isEmpty()) "No one matches" else "${results.size} records match")
            BasicText("Searched: this example's invented local register only.")
            results.forEach { r ->
                BasicText(r.nameWords)
                BasicText("Born ${r.bornWords}. ${if (r.provisional) "Provisional: not yet confirmed" else "Confirmed"}. National number: none held.")
                BasicText(r.identifier)
                if (RegistrationModel.possibleDuplicate(r)) BasicText("Possible duplicate: another record may be the same person. Kept apart until a person reviews both.")
            }
        }
        SectionHeading("Acting for someone else")
        listOf(false to "Yourself, Kofi Example (invented)", true to "Ama Example (invented), your child").forEach { (child, words) ->
            BasicText(words, Modifier.selectable(selected = model.actingForChild == child, role = Role.RadioButton) { model.actFor(child) })
        }
        SectionHeading(model.heading)
        ExampleButton("Share ${model.whose} immunization record") { model.share() }
        if (model.shared.isNotEmpty()) BasicText(model.shared)
    }
}

// Referral pathway ---------------------------------------------------------------------------------------------------------

public data class PathwayStatus(val stage: String, val location: String, val team: String, val handoff: String?, val next: String, val owner: String, val due: String, val changed: String)

public class ReferralPathwayModel {
    private var server = INITIAL
    public var shown: PathwayStatus by mutableStateOf(INITIAL)
        private set
    public var transferPending: Boolean by mutableStateOf(false)
        private set
    public var history: List<String> by mutableStateOf(listOf("2 Dec 10:15: returned by Cardiology for more information"))
        private set

    private fun set(next: PathwayStatus, event: String) {
        server = next
        shown = next
        history = history + event
    }

    public fun refresh() { shown = server }

    public fun admit(): Unit = set(
        PathwayStatus("Admitted", "Ward 4, bed 2, Riverside Hospital (invented)", "Medical admissions, Ward 4 (invented)", null, "Transfer to the cardiology ward when a bed is free", "Ward 4 nurse in charge (invented)", "9 December 2026", "8 December 2026, 14:30"),
        "8 Dec 14:30: admitted to Ward 4, bed 2",
    )

    /** Until the move is confirmed, the bed stays. */
    public fun requestTransfer() {
        transferPending = true
        set(server.copy(stage = "Transfer requested; the patient stays in Ward 4, bed 2 until the move is confirmed", handoff = "From Medical admissions, Ward 4 (invented) to Cardiology, Ward 7 (invented)", next = "Ward 7 to accept or decline the transfer", owner = "Ward 7 nurse in charge (invented)", changed = "9 December 2026, 08:10"), "9 Dec 08:10: transfer to Ward 7 requested")
    }

    public fun decline() {
        transferPending = false
        set(PathwayStatus("Transfer declined by Ward 7: no cardiology bed", "Ward 4, bed 2, Riverside Hospital (invented)", "Medical admissions, Ward 4 (invented)", null, "Ask the bed manager for another cardiology bed", "Ward 4 nurse in charge (invented)", "9 December 2026, 12:00", "9 December 2026, 09:05"), "9 Dec 09:05: Ward 7 declined the transfer; still in Ward 4, bed 2")
    }

    public fun confirmMove() {
        transferPending = false
        set(PathwayStatus("Moved", "Ward 7, bed 5, Riverside Hospital (invented)", "Cardiology, Ward 7 (invented)", "From Medical admissions, Ward 4 (invented) to Cardiology, Ward 7 (invented)", "Plan discharge", "Cardiology registrar (invented)", "11 December 2026", "9 December 2026, 16:40"), "9 Dec 16:40: moved to Ward 7, bed 5")
    }

    public companion object {
        public val INITIAL: PathwayStatus = PathwayStatus("Referral returned for more information", "At home", "Example Practice (invented), the GP", "From Cardiology, Riverside Hospital (invented) to Example Practice (invented)", "Send the recent blood pressure readings", "Dr A Example, GP (invented)", "5 December 2026", "2 December 2026, 10:15")
    }
}

@Composable
public fun ReferralPathwayScreen(model: ReferralPathwayModel = remember { ReferralPathwayModel() }) {
    val s = model.shown
    ScreenColumn {
        SectionHeading("Where things stand")
        BasicText("Stage: ${s.stage}")
        BasicText("Location: ${s.location}")
        BasicText("Responsible team: ${s.team}")
        s.handoff?.let { BasicText("Handoff: $it") }
        BasicText("Next action: ${s.next}. Owner: ${s.owner}. Due: ${s.due}. Status changed: ${s.changed}.")
        ExampleButton("Refresh") { model.refresh() }
        ExampleButton("Admit to Ward 4") { model.admit() }
        ExampleButton("Request a transfer to Ward 7") { model.requestTransfer() }
        if (model.transferPending) {
            ExampleButton("Ward 7 declines") { model.decline() }
            ExampleButton("Ward 7 confirms the move") { model.confirmMove() }
        }
        SectionHeading("History")
        model.history.forEach { BasicText(it) }
    }
}

// Session timeout ----------------------------------------------------------------------------------------------------------

/** A two-minute invented session on a clock the screen supplies; extended only when the service says so, never by a late answer. */
public class SessionTimeoutModel(now: Double) {
    /** "accept", "refuse" or "late". */
    public var response: String by mutableStateOf("accept")
    public var now: Double by mutableStateOf(now)
        private set
    public var ends: Double by mutableStateOf(now + SESSION_SECONDS)
        private set
    public var ended: Double? by mutableStateOf(null)
        private set
    public var renewing: Boolean by mutableStateOf(false)
        private set
    public var refused: Boolean by mutableStateOf(false)
        private set
    public var announcement: String by mutableStateOf("")
        private set
    public var extendedUntil: Double? by mutableStateOf(null)
        private set
    private val announced = mutableSetOf<Int>()
    private var request = 0

    public val remaining: Int get() = maxOf(0, kotlin.math.ceil(ends - now).toInt())
    public val warningOpen: Boolean get() = ended != null || remaining <= 60
    public val countdown: String get() = "${remaining / 60}:${(remaining % 60).toString().padStart(2, '0')}"

    /** The clock's tick: the countdown follows it; the announcement changes only at 60, 30 and 10 seconds. */
    public fun tick(time: Double) {
        now = time
        if (ended != null) return
        if (remaining == 0) {
            ended = ends
            renewing = false
            request++
            announcement = "You have been signed out"
            return
        }
        listOf(60, 30, 10).firstOrNull { remaining <= it && it !in announced }?.let { due ->
            listOf(60, 30, 10).filter { it >= due }.forEach { announced += it }
            announcement = if (due == 60) "You will be signed out in 1 minute" else "You will be signed out in $due seconds"
        }
    }

    /** Asks the service; returns the request and the seconds after which [answer] should be called. */
    public fun staySignedIn(): Pair<Int, Long> {
        renewing = true
        refused = false
        announcement = "Asking to extend your session…"
        request++
        return request to if (response == "late") 90L else 2L
    }

    public fun answer(asked: Int, time: Double) {
        if (asked != request || ended != null) return
        // The deadline decides, not the tick: an answer can arrive before the tick that says the session has ended.
        if (time >= ends) return tick(time)
        renewing = false
        if (response == "refuse") {
            refused = true
            announcement = "Your session could not be extended. Copy your notes somewhere safe before the time runs out."
            return
        }
        now = time
        ends = time + SESSION_SECONDS
        announced.clear()
        announcement = ""
        extendedUntil = ends
    }

    public fun signOut() {
        ended = now
        renewing = false
        request++
        announcement = "You have been signed out"
    }

    public companion object {
        public const val SESSION_SECONDS: Int = 120
    }
}

@Composable
public fun SessionTimeoutScreen(clock: () -> Double = { System.currentTimeMillis() / 1000.0 }) {
    var model by remember { mutableStateOf(SessionTimeoutModel(clock())) }
    var pending by remember { mutableStateOf<Pair<Int, Long>?>(null) }
    LaunchedEffect(model) {
        while (true) {
            delay(1000)
            model.tick(clock())
        }
    }
    LaunchedEffect(pending) {
        val (asked, after) = pending ?: return@LaunchedEffect
        delay(after * 1000)
        model.answer(asked, clock())
    }
    ScreenColumn {
        BasicText("An invented session of two minutes. The warning opens with one minute left.")
        listOf("accept" to "The service will accept after 2 seconds", "refuse" to "The service will refuse after 2 seconds", "late" to "The service will accept after 90 seconds, too late").forEach { (r, words) ->
            BasicText(words, Modifier.selectable(selected = model.response == r, role = Role.RadioButton) { model.response = r })
        }
        if (model.warningOpen) {
            if (model.ended != null) {
                SectionHeading("You have been signed out")
                BasicText("Nothing was sent.")
                // A new session numbers its requests from the start again, so the last one asked must be forgotten, or an equal
                    // first request would start no new wait and the button would stay on "Asking…" until signed out.
                    ExampleButton("Start a new session") { pending = null; model = SessionTimeoutModel(clock()) }
            } else {
                SectionHeading("You will be signed out soon")
                BasicText("You will be signed out in ${model.countdown}.")
                if (model.refused) BasicText("Your session could not be extended. Copy your notes somewhere safe before the time runs out.")
                ExampleButton(if (model.renewing) "Asking to extend your session…" else "Stay signed in", enabled = !model.renewing) { pending = model.staySignedIn() }
                ExampleButton("Sign out") { model.signOut() }
            }
            BasicText(model.announcement)
        }
    }
}
