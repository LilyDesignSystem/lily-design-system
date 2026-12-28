// Each composed example screen driven through its own controls (tasks.md P45-T7): what a person taps, and the words they
// then read. ScreensTest checks the models' rules; this checks that the screens show them.
package io.github.lilydesignsystem.compose.examples

import androidx.compose.runtime.getValue
import androidx.compose.runtime.setValue
import androidx.compose.ui.semantics.SemanticsActions
import androidx.compose.ui.semantics.SemanticsProperties
import androidx.compose.ui.test.SemanticsMatcher
import androidx.compose.ui.test.junit4.createComposeRule
import androidx.compose.ui.test.onAllNodesWithContentDescription
import androidx.compose.ui.test.onAllNodesWithText
import androidx.compose.ui.test.onFirst
import androidx.compose.ui.test.onRoot
import androidx.compose.ui.test.printToString
import androidx.compose.ui.test.performSemanticsAction
import org.junit.Assert.assertEquals
import org.junit.Assert.assertTrue
import org.junit.Assert.fail
import org.junit.Rule
import org.junit.Test
import org.junit.runner.RunWith
import org.robolectric.RobolectricTestRunner
import org.robolectric.annotation.Config

@RunWith(RobolectricTestRunner::class)
@Config(sdk = [36])
class ScreenJourneysTest {
    @get:Rule val rule = createComposeRule()

    /** A failure prints what the screen did show, as TalkBack would be given it. */
    private fun shows(text: String) {
        if (rule.onAllNodesWithText(text, substring = true, useUnmergedTree = true).fetchSemanticsNodes().isNotEmpty()) return
        fail("Not on screen: \"$text\"\n" + rule.onRoot(useUnmergedTree = true).printToString(Int.MAX_VALUE))
    }

    private fun absent(text: String) {
        assertTrue(text, rule.onAllNodesWithText(text, substring = true, useUnmergedTree = true).fetchSemanticsNodes().isEmpty())
    }

    /** Activate a control by its words, as TalkBack does, wherever the screen has scrolled. */
    private fun tap(text: String, index: Int = 0) {
        rule.onAllNodesWithText(text)[index].performSemanticsAction(SemanticsActions.OnClick)
        rule.waitForIdle()
    }

    private fun change(block: () -> Unit) {
        rule.runOnIdle(block)
        rule.waitForIdle()
    }

    @Test fun theWardBoardShowsTheSnapshotAndComesBack() {
        rule.setContent { WardBoardScreen() }
        shows("1 free, 1 being cleaned, of 4 beds")
        shows("Patient: None")
        tap("Mark cleaning finished")
        shows("2 free, 0 being cleaned, of 4 beds")
        tap("View the 06:00 snapshot")
        shows(WardBoardModel.SNAPSHOT_HEADING)
        shows("0 free, 1 being cleaned, of 4 beds")
        tap("Return to the current board")
        shows("2 free, 0 being cleaned, of 4 beds")
    }

    @Test fun theChartShowsALaterReadingAndAConfirmedDictation() {
        val model = ObservationsChartModel()
        rule.setContent { ObservationsChartScreen(model) }
        shows("A dictated reading to review")
        tap("15 breaths/min")
        tap("Cancel")
        assertEquals(5, model.readings.size)
        tap("50 breaths/min")
        tap(model.confirmLabel)
        shows("19:00 (780 minutes since 06:00): 50")
        shows(model.dictationStatus)
        shows("NEWS2: not yet scored for the 19:00 reading")
        tap("Show the 22:00 reading")
        assertEquals(ObservationsChartModel.ALL.size, model.shown)
    }

    @Test fun theFlowBoardAndTheResultsInboxSayWhatAButtonDid() {
        val board = FlowBoardModel()
        val inbox = ResultsInboxModel()
        val first = inbox.results.first()
        var screen by androidx.compose.runtime.mutableStateOf(0)
        rule.setContent { if (screen == 0) FlowBoardScreen(board) else ResultsInboxScreen(inbox) }
        shows("Waiting over 20 minutes")
        tap("Refresh")
        shows("Updated: 2 waiting, 1 waiting over 20 minutes")
        change { screen = 1 }
        tap("Mark selected as urgent")
        shows("Select at least one result first.")
        tap("${first.test} for ${first.patient}")
        tap("Mark selected as urgent")
        shows("1 marked as urgent.")
        tap("${first.test} for ${first.patient}")
        tap("${first.test} for ${first.patient}")
        tap("Mark selected as reviewed")
        shows("Reviewed by")
    }

    @Test fun theHandoverNamesThePatientItIsFor() {
        rule.setContent { HandoverScreen() }
        tap(HandoverModel.PATIENTS[1])
        shows("This handover is for: ${HandoverModel.PATIENTS[1]}")
        tap("Rehearse handover")
        shows("Rehearsal only. Nothing was sent")
    }

    @Test fun coverageShowsADistrictsFollowUpOnlyToTheRoleThatMaySeeIt() {
        val model = ImmunizationCoverageModel()
        rule.setContent { ImmunizationCoverageScreen(model) }
        fun row(i: Int) = "${model.cells[i].district}: ${ImmunizationCoverageModel.words(model.cells[i])}"
        shows("No report received")
        shows("Not calculated: no children in the target group")
        shows("Estimated: ")
        tap(row(0))
        shows("Your role cannot see named follow-up lists for North.")
        tap(row(5))
        shows("Not shown: the figures for this district are suppressed.")
        tap("Viewing as: Regional analyst")
        shows("Viewing as: North district nurse")
        tap(row(0))
        assertEquals(ImmunizationCoverageModel.FOLLOW_UP.getValue("North"), model.followUp(model.cells[0]).first)
        model.followUp(model.cells[0]).first!!.forEach(::shows)
    }

    @Test fun fieldworkAppliesTheRevisionAndAVisitShowsEachStateOfSync() {
        val fieldwork = FieldworkModel()
        val visits = CommunityVisitsModel()
        var screen by androidx.compose.runtime.mutableStateOf(0)
        rule.setContent { if (screen == 0) FieldworkScreen(fieldwork) else CommunityVisitsScreen(visits) }
        shows("Unavailable: no report received")
        shows("80%")
        tap("Apply North's census revision (125 households)")
        shows("of 125")
        shows("64%")
        // Words for the two cells this report has none of, as the coverage register would give them.
        val register = ImmunizationCoverageModel().cells
        assertEquals("Not calculated: no households", FieldworkModel.words(register[4]))
        assertEquals("Suppressed", FieldworkModel.words(register[5]))
        change { screen = 1 }
        val (first, second) = visits.visits
        shows("Saved on this device, not sent")
        tap("Online")
        tap("Send: ${first.name}")
        shows("Not sent: no connection")
        tap("Online")
        tap("The server receives it, but its confirmation is lost")
        tap("Send again: ${first.name}")
        shows("Sent, no confirmation yet")
        tap("The server confirms it later")
        tap("Send: ${second.name}")
        tap("Deliver late confirmations (${visits.held.size})")
        shows("Confirmed by the server at")
    }

    @Test fun aBookingMovesAndItsClerkConfirmsTheInterpreter() {
        rule.setContent { BookingChangeScreen() }
        shows("Requested, not yet confirmed")
        tap("Ask to move this appointment")
        val (a, b) = BookingChangeModel.ALTERNATIVES
        tap(a.second)
        tap("Accept this time")
        tap(b.second)
        tap("Accept this time")
        shows("Moved from: ")
        tap("Interpreter service has confirmed")
        shows("Welsh interpreter: Confirmed")
    }

    @Test fun theSecondVolunteerIsOfferedAnotherShift() {
        val model = VolunteeringModel()
        val role = model.views.values.first().first { it.id == "pack-6" }
        rule.setContent { VolunteeringScreen(model) }
        val apply = "Apply: ${role.title}, ${role.time}"
        tap(apply, 0)
        shows("Confirmed")
        tap(apply, 1)
        shows("On the waiting list")
        shows("Places are still open on ")
        tap("Refresh the list", 1)
        shows("open-ended, no shift")
    }

    @Test fun aStreetlightReportIsCheckedSentAndReopened() {
        val model = StreetlightReportModel()
        rule.setContent { StreetlightReportScreen(model) }
        tap("Continue")
        shows("There is a problem")
        change { model.landmark = "the bus shelter"; model.name = "R. Example"; model.email = "r@example.org" }
        tap(StreetlightReportModel.PROBLEMS.getValue("out"))
        tap("Continue")
        shows("What the public sees")
        shows("What the council receives")
        tap("The service accepts reports")
        tap("Send the report")
        shows(model.submitError)
        tap("The service accepts reports")
        tap("Confirmation emails are delivered")
        tap("Send the report")
        shows("Reference SL-20481")
        shows("We could not send the email.")
        tap("The council transfers it")
        shows("Transferred from the Highways office")
        tap("The contractor marks it repaired")
        shows("Status: Marked repaired")
        tap("The light is still not working")
        shows("Status: Open")
        val emailed = StreetlightReportModel().apply { landmark = "x"; problem = "out"; name = "R"; email = "r@example.org" }
        emailed.check()
        emailed.submit()
        assertEquals("A copy was sent to r@example.org.", emailed.emailWords)
    }

    @Test fun theElectionPageFindsAPlaceAndNeverCountsAPracticeVote() {
        val model = ElectionModel()
        rule.setContent { ElectionInformationScreen(model) }
        change { model.query = "nowhere" }
        tap("Find")
        shows("No polling place found for \"nowhere\"")
        change { model.query = "river" }
        tap("Find")
        shows("Riverside Library (invented)")
        assertEquals(listOf("Riverside", "Hillfoot"), ElectionModel.SITES.map { it.first })
        tap("Cast practice vote")
        absent("Practice finished")
        tap("Apple (practice)")
        tap("Cast practice vote")
        shows("Practice finished: you chose Apple")
        shows("Not a result")
        tap("Simulate the declaration")
        shows("This is the official result.")
        shows(", elected")
    }

    @Test fun fundingKeepsEachCurrencyAndSaysWhatIsNotYetPaid() {
        rule.setContent { FundingScreen() }
        shows("Pledges, in their original currency")
        FundingData.PLEDGES.forEach { shows(it.donor) }
        shows("Not awarded yet")
        shows(FundingData.ESTIMATE)
    }

    @Test fun theRegisterKeepsDuplicatesApartAndSharesOnlyTheChosenRecord() {
        val model = RegistrationModel()
        rule.setContent { RegistrationScreen(model) }
        change { model.name = "nobody at all" }
        tap("Search the register")
        shows("No one matches")
        change { model.name = "ama" }
        tap("Search the register")
        shows("2 records match")
        shows("Possible duplicate")
        tap("Ama Example (invented), your child")
        shows("you are acting for them")
        tap("Share ${model.whose} immunization record")
        shows(model.shared)
    }

    @Test fun aReferralSaysWhereThePatientIsAfterEachStep() {
        rule.setContent { ReferralPathwayScreen() }
        shows("Stage: ${ReferralPathwayModel.INITIAL.stage}")
        tap("Admit to Ward 4")
        tap("Request a transfer to Ward 7")
        tap("Ward 7 confirms the move")
        tap("Refresh")
        shows("Location: Ward 7, bed 5, Riverside Hospital (invented)")
        tap("Request a transfer to Ward 7")
        tap("Ward 7 declines")
        shows("History")
    }

    @Test fun theSessionWarningAsksTheServiceAndSignsOut() {
        var now = 0.0
        rule.mainClock.autoAdvance = false
        rule.setContent { SessionTimeoutScreen(clock = { now }) }
        fun pass(milliseconds: Long) {
            // With the clock held, a change made by a press is applied when the looper idles, then drawn by the frames.
            rule.waitForIdle()
            rule.mainClock.advanceTimeBy(milliseconds)
            rule.mainClock.advanceTimeByFrame()
            rule.waitForIdle()
        }
        fun press(text: String) {
            rule.onAllNodesWithText(text).onFirst().performSemanticsAction(SemanticsActions.OnClick)
            pass(50)
        }
        pass(50)
        absent("You will be signed out soon")
        now = 61.0
        pass(1100)
        shows("You will be signed out in 0:59")
        press("The service will refuse after 2 seconds")
        press("Stay signed in")
        shows("Asking to extend your session")
        pass(2100)
        shows("Your session could not be extended.")
        press("Sign out")
        shows("You have been signed out")
        press("Start a new session")
        absent("You will be signed out")
        // The new session's first request has the same number and delay as the old one's: it must still be waited for.
        now = 130.0
        pass(1100)
        press("The service will accept after 2 seconds")
        press("Stay signed in")
        pass(2100)
        absent("You will be signed out soon")
    }

    @Test fun aSummaryLoadsResultsWhenAskedAgain() {
        val model = PatientSummaryModel()
        rule.setContent { PatientSummaryScreen(model) }
        tap("Try again")
        shows("Loading results for")
        rule.mainClock.advanceTimeBy(700)
        rule.waitForIdle()
        shows("Results loaded")
        shows(model.patient.result)
    }

    @Test fun findingAPatientListsEveryMatchAndOpensNoneItself() {
        val model = FindPatientModel()
        val opened = mutableListOf<String>()
        rule.setContent { FindPatientScreen(model) { opened += it.key } }
        change { model.family = "Nobody"; model.given = "At All" }
        tap("Search")
        shows("No patients match")
        shows("Check the spelling")
        change { model.family = "Jones"; model.given = "Mary" }
        tap("Search")
        shows(model.heading)
        shows("Possible duplicate record")
        assertEquals(emptyList<String>(), opened)
        rule.onAllNodesWithContentDescription("Open record for Mary", substring = true).onFirst()
            .performSemanticsAction(SemanticsActions.OnClick)
        assertEquals(listOf(model.results!!.first().key), opened)
        change { model.nhsNumber = "943 476 5927" }
        tap("Find by NHS number")
        shows("1 patient matches")
        change { model.nhsNumber = "943 476 5928" }
        tap("Find by NHS number")
        // The field gives its error to TalkBack as the field's error, not as text of its own.
        rule.onAllNodes(SemanticsMatcher.expectValue(SemanticsProperties.Error, model.nhsProblem!!.words)).onFirst().assertExists()
    }

    @Test fun theCatalogOpensAScreenAndTheNestedNavigationGoesInAndBack() {
        var screen by androidx.compose.runtime.mutableStateOf(0)
        val nest = Examples.all.first { it.slug == "nest-nav" }
        rule.setContent { if (screen == 0) ScreenCatalog("Pages", "ward-board", {}) else ExampleDetail(nest) }
        shows("Mark cleaning finished")
        change { screen = 1 }
        tap("Appointments")
        shows("Change or cancel")
        tap("All services")
        tap("Health records")
        shows("Test results")
    }
}
