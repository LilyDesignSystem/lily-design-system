// The composed example screens: the native form of the web apps' composed pages (tasks.md P53, P54, P59, P61), as in the Swift
// examples. ScreenCatalog lists them, as ExampleCatalog lists the components.
package io.github.lilydesignsystem.compose.examples

import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.verticalScroll
import androidx.compose.foundation.selection.selectable
import androidx.compose.foundation.text.BasicText
import androidx.compose.runtime.Composable
import androidx.compose.ui.Modifier
import androidx.compose.ui.semantics.Role
import androidx.compose.ui.semantics.heading
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.unit.dp

/** One composed screen: its route-like slug, its title, a one-line summary and the content. */
public class ExampleScreen(
    public val slug: String,
    public val title: String,
    public val summary: String,
    public val content: @Composable () -> Unit,
)

public object ExampleScreens {
    /** Every composed screen, in the web apps' home-page order (by slug). */
    public val all: List<ExampleScreen> = listOf(
        ExampleScreen("flow-board", "Clinic flow board", "Statuses and an overdue wait in words, nothing animated, updated only on Refresh") { FlowBoardScreen() },
        ExampleScreen("handover", "Handover rehearsal", "An SBAR handover that sends nothing and says so, with a draft kept per patient") { HandoverScreen() },
        ExampleScreen("observations-chart", "Observations chart", "A vital sign over elapsed time with its readings, a dictated reading reviewed before it is added") { ObservationsChartScreen() },
        ExampleScreen("results-inbox", "Results inbox", "Results to review with flags in words, a selection, and bulk actions") { ResultsInboxScreen() },
        ExampleScreen("ward-board", "Ward board", "Bed states in words, one status line for changes, and a read-only snapshot") { WardBoardScreen() },
        ExampleScreen("booking-change", "A booking that changes", "Patient and clerk views of one appointment: a failed move, the original kept, the interpreter apart") { BookingChangeScreen() },
        ExampleScreen("chat-interface", "Chat interface", "A scripted conversation: a failed tool call in words, a reply announced once it settles, and Stop") { ChatInterfaceScreen() },
        ExampleScreen("community-visits", "Community visits", "Visits recorded offline, each confirmed only by its own receipt, with a clinic correction beside them") { CommunityVisitsScreen() },
        ExampleScreen("fieldwork", "Fieldwork", "An interview queue with each state in words, and a report that counts only what was received") { FieldworkScreen() },
        ExampleScreen("immunization-coverage", "Immunization coverage", "A population indicator with its denominator, four kinds of blank, and suppression kept everywhere") { ImmunizationCoverageScreen() },
        ExampleScreen("volunteering", "Volunteering", "Two applicants for the last place: the server decides, a waiting list, and a real alternative") { VolunteeringScreen() },
        ExampleScreen("election-information", "Election information", "Where to vote, a practice ballot that says so, and results that name no early winner") { ElectionInformationScreen() },
        ExampleScreen("funding", "Funding", "Pledges in their own currency, grant stages never added together, and an estimate with its uncertainty") { FundingScreen() },
        ExampleScreen("referral-pathway", "Referral pathway", "Who is responsible from referral to discharge, a declined transfer that keeps the bed") { ReferralPathwayScreen() },
        ExampleScreen("registration", "Registration", "A register for one-name and year-only patients, duplicates kept apart, and acting for a dependent") { RegistrationScreen() },
        ExampleScreen("report-a-streetlight", "Report a streetlight", "A resident report with an address or a landmark, a receipt only once accepted, and a right of reply") { StreetlightReportScreen() },
        ExampleScreen("session-timeout", "Session timeout", "A session warning that speaks at 60, 30 and 10 seconds, and is extended only when the service says so") { SessionTimeoutScreen() },
        ExampleScreen("find-patient", "Find a patient", "Search by name or an exact NHS number; two identifiers on every result, nothing opened for you") { FindPatientScreen() },
        ExampleScreen("patient-summary", "Patient summary", "An International Patient Summary: allergies, medicines and problems, never blank") { PatientSummaryScreen() },
    ).sortedBy { it.slug }
}

/**
 * The list of composed screens, or the one chosen. Navigation is the app's: pass [selected] and [onSelect].
 *
 * @param title the list's title, in the app's language.
 */
@Composable
public fun ScreenCatalog(title: String, selected: String?, onSelect: (String?) -> Unit, modifier: Modifier = Modifier) {
    val screen = ExampleScreens.all.firstOrNull { it.slug == selected }
    Column(modifier, verticalArrangement = Arrangement.spacedBy(12.dp)) {
        if (screen != null) {
            BasicText(screen.title, Modifier.semantics { heading() })
            screen.content()
        } else {
            // The list scrolls itself; a chosen screen scrolls its own content, so the two never nest.
            Column(Modifier.verticalScroll(rememberScrollState()), verticalArrangement = Arrangement.spacedBy(12.dp)) {
                BasicText(title, Modifier.semantics { heading() })
                ExampleScreens.all.forEach { s ->
                    Column(Modifier.selectable(selected = false, role = Role.Button) { onSelect(s.slug) }) {
                        BasicText(s.title)
                        BasicText(s.summary)
                    }
                }
            }
        }
    }
}
