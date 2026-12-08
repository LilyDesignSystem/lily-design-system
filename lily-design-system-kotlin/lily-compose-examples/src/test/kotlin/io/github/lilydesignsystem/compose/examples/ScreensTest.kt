// The composed example screens' models (tasks.md P53, P59): the same rules the web apps' end-to-end tests and the Swift examples'
// ScreensTests check, plus a composition of each screen.
package io.github.lilydesignsystem.compose.examples

import androidx.compose.ui.test.assertIsDisplayed
import androidx.compose.ui.test.junit4.createComposeRule
import androidx.compose.ui.test.onAllNodesWithText
import androidx.compose.ui.test.onFirst
import androidx.compose.ui.test.performClick
import androidx.compose.ui.test.onRoot
import androidx.compose.ui.test.printToString
import androidx.compose.ui.test.onRoot
import androidx.compose.ui.test.printToString
import io.github.lilydesignsystem.core.AllergyListStatus
import org.junit.Assert.assertEquals
import org.junit.Assert.assertNull
import org.junit.Assert.assertTrue
import org.junit.Rule
import org.junit.Test
import org.junit.runner.RunWith
import org.robolectric.RobolectricTestRunner
import org.robolectric.annotation.Config

@RunWith(RobolectricTestRunner::class)
@Config(sdk = [36])
class ScreensTest {
    @get:Rule val rule = createComposeRule()

    @Test fun everyScreenComposesInTheCatalog() {
        val slugs = ExampleScreens.all.map { it.slug }
        assertEquals(slugs.toSet().size, slugs.size)
        rule.setContent { ScreenCatalog("Pages", null, {}) }
        ExampleScreens.all.forEach { rule.onAllNodesWithText(it.title).onFirst().assertExists() }
    }

    @Test fun thePatientSummaryComposes() {
        rule.setContent { PatientSummaryScreen() }
        rule.onAllNodesWithText("Allergies and intolerances").onFirst().assertExists()
    }

    @Test fun theDemoPatientsAreTheWebAppsAndAKeyNamesOneOrNone() {
        assertEquals(listOf("r7k2", "q4m9", "t8w3", "h2c6", "m5p1", "c9d4", "w3n8"), DemoPatients.all.map { it.key })
        assertNull(DemoPatients.patient("nobody"))
        assertEquals("ap Gruffydd, Si\u00E2n", DemoPatients.patient("w3n8")?.name)
        assertEquals("ap gruffydd", DemoPatients.searchKey("  AP   Gruffydd "))
        assertEquals(DemoPatients.searchKey("Si\u00E2n"), DemoPatients.searchKey("Sia\u0302n"))
        DemoPatients.all.forEach { assertEquals(it.allergyStatus == AllergyListStatus.Known, it.allergies.isNotEmpty()) }
        DemoPatients.all.forEach { assertNull(it.number, NhsNumberProblem.of(it.number)) }
    }

    @Test fun anEmptyAllergyListSaysWhyAndDatesAndDosesAreWrittenAsOnTheWeb() {
        assertEquals(
            listOf("Known allergies", "No known allergies", "Known allergies", "Allergies not recorded",
                "Allergy record unavailable. This does not mean there are none.", "Known allergies", "No known allergies"),
            DemoPatients.all.map { PatientSummaryModel(it).allergyLabel },
        )
        assertEquals("3 February 1949", ScreenFormat.born("1949-02-03"))
        // java.text in place of java.time (API 24): a malformed or impossible date is still an error, never a guess.
        for (bad in listOf("1949-02-30", "1949-2-3", "03/02/1949", "1949-02-03x")) {
            assertTrue(bad, runCatching { ScreenFormat.born(bad) }.isFailure)
        }
        assertEquals(listOf("January", "December"), listOf(ScreenFormat.monthName(1), ScreenFormat.monthName(12)))
        assertTrue(runCatching { ScreenFormat.monthName(13) }.isFailure)
        assertTrue(runCatching { ScreenFormat.monthName(0) }.isFailure)
        assertEquals(listOf("500 mg", "0.05 mg"), listOf(ScreenFormat.strength(500.0), ScreenFormat.strength(0.05)))
    }

    @Test fun eachRecordCarriesItsOwnClinicalFactsAndAMissingOneStaysMissing() {
        fun allergy(key: String) = DemoPatients.patient(key)!!.allergies[0]
        assertEquals("confirmed", allergy("r7k2").verification?.value)
        assertEquals("unconfirmed", allergy("t8w3").verification?.value)
        assertNull(allergy("c9d4").severity)
        assertNull(allergy("c9d4").updated)
        assertNull(DemoPatients.patient("c9d4")!!.medicines[0].route)
        assertEquals("capsule", DemoPatients.patient("t8w3")!!.medicines[0].form)
    }

    @Test fun aLateAnswerIsNeverShownUnderAnotherPatient() {
        val model = PatientSummaryModel()
        val late = model.retryResults()
        assertEquals("Loading results for EXAMPLE, Alexandra", model.resultsStatus)
        model.switchTo(DemoPatients.patient("q4m9")!!)
        model.answer(late)
        assertNull(model.results)
        assertEquals("", model.resultsStatus)
        assertEquals("Now showing EXAMPLE, Alexander, born 3 February 1979", model.switched)
        model.answer(model.retryResults())
        assertEquals("Potassium 3.9 mmol/L, 5 November 2026.", model.results)
    }

    @Test fun aWelshNameFindsOneRecordInItsOwnSpellingAndAnNhsNumberIsChecked() {
        listOf("ap Gruffydd" to "Si\u00E2n", "AP GRUFFYDD" to "Sia\u0302n", "Ap  gruffydd " to "SI\u00C2N").forEach { (f, g) ->
            val model = FindPatientModel().apply { family = f; given = g }
            model.search()
            assertEquals(listOf("ap Gruffydd, Si\u00E2n"), model.results?.map { it.name })
        }
        listOf("943 476 5927", "9434765927").forEach { typed ->
            val model = FindPatientModel().apply { nhsNumber = typed }
            model.searchNumber()
            assertEquals(listOf("h2c6"), model.results?.map { it.key })
        }
        mapOf("943 476 5928" to NhsNumberProblem.Checksum, "943 476 592" to NhsNumberProblem.Length,
            "943-476-59x7" to NhsNumberProblem.Characters, "" to NhsNumberProblem.Empty).forEach { (typed, problem) ->
            val model = FindPatientModel().apply { nhsNumber = typed }
            model.searchNumber()
            assertEquals(problem, model.nhsProblem)
            assertNull(model.results)
        }
        val jones = FindPatientModel().apply { family = "Jones"; given = "Mary" }
        jones.search()
        assertTrue(jones.results!!.all(jones::isPossibleDuplicate))
    }

    @Test fun theWardBoardSummarisesAChangeAndTheSnapshotNeverChanges() {
        val model = WardBoardModel()
        assertEquals("1 free, 1 being cleaned, of 4 beds", model.summary)
        model.finishCleaning()
        assertEquals("2 free, 0 being cleaned, of 4 beds", model.summary)
        assertEquals("0 free, 1 being cleaned, of 4 beds", WardBoardModel.summarise(WardBoardModel.snapshot))
    }

    @Test fun theChartPlotsElapsedTimeAndADictatedReadingIsAddedOnlyOnConfirmOnce() {
        val model = ObservationsChartModel()
        assertEquals(listOf(0, 60, 240, 480, 720), model.readings.map { ObservationsChartModel.elapsed(it.time) })
        model.shown = ObservationsChartModel.ALL.size
        assertEquals(960, ObservationsChartModel.elapsed(model.latest.time))
        model.shown = 5
        model.choose("15")
        model.cancelDictation()
        assertEquals(5, model.readings.size)
        assertTrue(!model.confirmDictation())
        model.choose("50")
        assertEquals("Confirm 50 breaths/min at 19:00", model.confirmLabel)
        assertTrue(model.confirmDictation())
        assertEquals(listOf(50), model.readings.filter { it.time == "19:00" }.map { it.rate })
        assertEquals("High", model.latest.flag)
        assertNull(model.latest.score)
        assertTrue(!model.confirmDictation())
        assertEquals(6, model.readings.size)
    }

    @Test fun theFlowBoardChangesOnlyOnRefreshAndSaysSoOnce() {
        val model = FlowBoardModel()
        assertEquals(listOf("NGUYEN, Linh"), model.appointments.filter(FlowBoardModel::overdue).map { it.patient })
        assertEquals("", model.summary)
        model.refresh()
        assertEquals("Updated: 2 waiting, 1 waiting over 20 minutes", model.summary)
    }

    @Test fun aBulkActionNeedsASelectionAndAHandoverDraftStaysWithItsPatient() {
        val inbox = ResultsInboxModel()
        inbox.markReviewed()
        assertEquals("Select at least one result first.", inbox.summary)
        inbox.selected = setOf("r3")
        inbox.markReviewed()
        assertEquals("Dr A. Rahman at 09:30", inbox.results.first { it.id == "r3" }.reviewedBy)
        assertNull(inbox.results.first { it.id == "r1" }.reviewedBy)
        val handover = HandoverModel()
        handover.setDraft("situation", "About the first person")
        handover.choose(1)
        assertEquals("", handover.draft("situation"))
        handover.choose(0)
        handover.rehearse()
        assertEquals("About the first person", handover.draft("situation"))
        assertTrue(handover.message.startsWith("Rehearsal only. Nothing was sent"))
    }

    @Test fun coverageIsPublishedAsTheWebAppsPublishItAndTheFollowUpListIsGuarded() {
        val model = ImmunizationCoverageModel()
        assertEquals(listOf("coverage", "coverage", "coverage", "missing", "zero-denominator", "suppressed"), model.cells.map { it.kind })
        assertEquals("80% (80 of 100)", ImmunizationCoverageModel.words(model.cells[0]))
        assertEquals("64% (80 of 125, estimated)", ImmunizationCoverageModel.words(model.cells[1]))
        assertEquals(CoverageTotal(160, 315, 160.0 / 315, true, listOf("West", "Lakes", "Hills")), model.total)
        val csv = CoverageFigures.csv(model.cells)
        assertTrue(csv.contains("Hills,suppressed,,,,\n"))
        assertTrue(csv.contains("East,reported,80,125,census projection for 2026,64%"))
        assertEquals("Your role cannot see named follow-up lists for North.", model.followUp(model.cells[0]).second)
        model.northNurse = true
        assertEquals(2, model.followUp(model.cells[0]).first?.size)
        assertEquals("Not shown: the figures for this district are suppressed.", model.followUp(model.cells[5]).second)
        val field = FieldworkModel()
        assertEquals(listOf("80%", "0%", "Unavailable: no report received"), field.cells.map(FieldworkModel::words))
        field.revised = true
        assertEquals("64%", FieldworkModel.words(field.cells[0]))
    }

    @Test fun aVisitIsConfirmedOnlyByItsOwnReceiptAndAFailedRebookingChangesNothing() {
        val visits = CommunityVisitsModel()
        visits.mode = "lose"
        visits.send("visit-1")
        visits.online = false
        visits.send("visit-1")
        assertEquals("offline", visits.visits[0].status)
        visits.online = true
        visits.mode = "hold"
        visits.send("visit-1")
        assertEquals(listOf("visit-1"), visits.serverCopies)
        visits.deliverHeld()
        assertEquals(listOf("confirmed", "saved"), visits.visits.map { it.status })
        val booking = BookingChangeModel()
        booking.requestMove()
        booking.choice = "a"
        booking.accept()
        assertEquals("Tuesday 8 December at 10:30", booking.current)
        assertNull(booking.movedFrom)
        booking.choice = "b"
        booking.accept()
        assertEquals("Tuesday 8 December at 10:30", booking.movedFrom)
    }

    @Test fun theServerDecidesTheLastPlaceAndOffersARealAlternative() {
        val model = VolunteeringModel()
        model.apply("Applicant A", "pack-6")
        assertEquals("Confirmed", model.outcomes["Applicant A"]?.first)
        model.apply("Applicant B", "pack-6")
        val b = model.outcomes["Applicant B"]!!
        assertEquals("On the waiting list", b.first)
        assertTrue(b.second.contains("waiting list, number 1"))
        assertEquals("pack-13", b.third?.id)
        assertEquals(1, model.views["Applicant B"]!!.first().places)
        model.refresh("Applicant B")
        assertEquals(0, model.views["Applicant B"]!!.first().places)
    }

    @Test fun aStreetlightReportGetsAReferenceOnlyOnceAcceptedAndTheElectionNamesNoEarlyWinner() {
        val report = StreetlightReportModel()
        report.check()
        assertEquals(2, report.errors.size)
        report.landmark = "the bus shelter"
        report.problem = "out"
        report.name = "R. Example"
        report.check()
        assertEquals("check", report.step)
        assertEquals(listOf("Near: the bus shelter", "The light is out"), report.publicPreview)
        report.serviceAccepts = false
        report.submit()
        assertEquals("", report.reference)
        report.serviceAccepts = true
        report.submit()
        assertEquals("SL-20481", report.reference)
        assertEquals("No email given, so no email was sent. Keep your reference.", report.emailWords)
        report.repaired()
        report.notFixed()
        assertTrue(report.caseOpen)
        val election = ElectionModel()
        assertNull(election.elected)
        election.declare()
        assertEquals("B Candidate (invented)", election.elected)
    }

    @Test fun moneyKeepsItsOwnCurrencyAndARegisterKeepsDuplicatesApart() {
        assertTrue(Money("JPY", 1000).formatted().endsWith("1,000"))
        assertTrue(Money("KWD", 1234).formatted().endsWith("1.234"))
        assertTrue(Money("GBP", 1234).formatted().endsWith("12.34"))
        val over = Pledge("X", Money("EUR", 100), "", listOf(Money("EUR", 150))).balance()
        assertEquals(Money("EUR", 0), over.second)
        assertEquals(Money("EUR", 50), over.third)
        val reg = RegistrationModel()
        reg.name = "ama"
        reg.search()
        assertEquals(listOf("p1", "p2"), reg.results?.map { it.key })
        assertTrue(reg.results!!.all(RegistrationModel::possibleDuplicate))
        assertEquals("June 1987 (day not known)", reg.results!![1].bornWords)
        reg.share()
        reg.actFor(true)
        assertEquals("", reg.shared)
    }

    @Test fun aDeclinedTransferKeepsTheBedAndALateAnswerNeverExtendsAnEndedSession() {
        val path = ReferralPathwayModel()
        path.admit()
        path.requestTransfer()
        path.decline()
        assertEquals("Ward 4, bed 2, Riverside Hospital (invented)", path.shown.location)
        val session = SessionTimeoutModel(0.0)
        session.tick(59.0)
        assertEquals("", session.announcement)
        session.tick(61.0)
        assertEquals("You will be signed out in 1 minute", session.announcement)
        session.tick(95.0)
        assertEquals("You will be signed out in 30 seconds", session.announcement)
        session.response = "late"
        val (asked, _) = session.staySignedIn()
        session.tick(120.0)
        assertEquals(120.0, session.ended)
        session.answer(asked, 185.0)
        assertNull(session.extendedUntil)
        val ok = SessionTimeoutModel(0.0)
        val (a2, _) = ok.staySignedIn()
        ok.answer(a2, 70.0)
        assertEquals(190.0, ok.extendedUntil)
        // P65-T11: an answer at the deadline or after it, with no tick having said so, ends the session instead.
        val late = SessionTimeoutModel(0.0)
        val (a3, _) = late.staySignedIn()
        late.answer(a3, 121.0)
        assertEquals(120.0, late.ended)
        assertNull(late.extendedUntil)
    }

    @Test fun chatReplyStreamsWordByWordAndStopKeepsWhatArrived() {
        val model = ChatConversationModel()
        assertEquals(2, model.messages.size)
        model.draft = "Is it open?"
        model.send("  Is it open?\n")
        assertEquals("", model.draft)
        assertEquals("Is it open?", model.messages.last().text)
        assertTrue(model.streaming)
        assertTrue(model.step())
        assertEquals("This ", model.streamed)
        assertTrue(model.step())
        model.finish(stopped = true)
        assertTrue(!model.streaming)
        assertEquals(ChatConversationModel.Message(4, ChatConversationModel.Author.Assistant, "This is ", stopped = true), model.messages.last())
        assertTrue(!model.step())
        model.send("And Sunday?")
        while (model.step()) Unit
        assertEquals(ChatConversationModel.replies[1], model.messages.last().text)
        assertTrue(!model.messages.last().stopped)
    }

    @Test fun theChatScreenSendsAndStopsByItsButtons() {
        val model = ChatConversationModel()
        rule.mainClock.autoAdvance = false
        rule.setContent { ChatInterfaceScreen(model) }
        val frames = { n: Int -> repeat(n) { rule.mainClock.advanceTimeByFrame() } }
        frames(2)
        rule.onAllNodesWithText("opening_hours").onFirst().assertExists()
        model.draft = "Is it open?"
        frames(2)
        rule.onAllNodesWithText("Send").onFirst().performClick()
        frames(20) // about 320ms: two or three words
        assertTrue(model.streaming)
        rule.onAllNodesWithText("Stop").onFirst().performClick()
        assertTrue("stopped", model.messages.last().stopped)
        assertTrue("words kept", model.messages.last().text.isNotEmpty())
        assertTrue(!model.streaming)
        frames(20)
        rule.onAllNodesWithText("Stopped before the reply was complete.", useUnmergedTree = true).onFirst().assertExists()
    }
}
