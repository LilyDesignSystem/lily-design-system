// The composed example screens' models (tasks.md P53, P59): the same rules the web apps' end-to-end tests and the Swift examples'
// ScreensTests check, plus a composition of each screen.
package io.github.lilydesignsystem.compose.examples

import androidx.compose.ui.test.assertIsDisplayed
import androidx.compose.ui.test.junit4.createComposeRule
import androidx.compose.ui.test.onAllNodesWithText
import androidx.compose.ui.test.onFirst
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
        assertEquals(listOf("500 mg", "0.05 mg"), listOf(ScreenFormat.strength(500.0), ScreenFormat.strength(0.05)))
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
}
