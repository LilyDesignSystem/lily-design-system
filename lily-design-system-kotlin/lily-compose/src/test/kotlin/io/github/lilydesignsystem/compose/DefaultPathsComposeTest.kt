// Paths the other tests do not reach: the date field's split, limits that are not numbers of items, the lazy summary and a
// former value shown struck through.
package io.github.lilydesignsystem.compose

import androidx.compose.foundation.text.BasicText
import androidx.compose.runtime.mutableStateListOf
import androidx.compose.ui.test.junit4.createComposeRule
import androidx.compose.ui.test.onNodeWithContentDescription
import androidx.compose.ui.test.onNodeWithText
import io.github.lilydesignsystem.core.DateFieldPrecision
import io.github.lilydesignsystem.core.DateParts
import io.github.lilydesignsystem.core.IpsSectionEntry
import io.github.lilydesignsystem.core.ObservationStatus
import org.junit.Assert.assertEquals
import org.junit.Rule
import org.junit.Test
import org.junit.runner.RunWith
import org.robolectric.RobolectricTestRunner
import org.robolectric.annotation.Config

@RunWith(RobolectricTestRunner::class)
@Config(sdk = [36])
class DefaultPathsComposeTest {
    @get:Rule val rule = createComposeRule()

    @Test fun aDateValueSplitsIntoItsParts() {
        assertEquals(DateParts("2026", "11", "05"), dateFieldParts("2026-11-05", DateFieldPrecision.Day))
    }

    @Test fun aLimitBelowZeroAllowsNeitherAddingNorRemoving() {
        assertEquals(false to false, repeatableAllowed(count = 1, min = -1, max = -1))
    }

    @Test fun theLazySummaryListsAMissingRequiredSectionAsOmitted() {
        rule.setContent {
            InternationalPatientSummaryLazy(
                label = "Patient summary",
                sections = listOf(IpsSectionEntry("allergies", "Allergies and intolerances")),
                requiredHeadings = mapOf("allergies" to "Allergies and intolerances", "medications" to "Medication summary", "problems" to "Problems"),
                omittedLabel = "Not included in this summary",
                content = { item { BasicText("Allergies section") } },
            )
        }
        rule.onNodeWithContentDescription("Patient summary").assertExists()
        rule.onNodeWithText("Allergies section").assertExists()
        rule.onNodeWithText("Medication summary", useUnmergedTree = true).assertExists()
    }

    @Test fun aSectionThatArrivesLaterIsNoLongerListedAsMissing() {
        val sections = mutableStateListOf<IpsSectionEntry>()
        val required = mapOf("allergies" to "Allergies and intolerances", "medications" to "Medication summary", "problems" to "Problems")
        rule.setContent { InternationalPatientSummaryLazy("Patient summary", sections, required, "Not included in this summary") }
        rule.onNodeWithText("Problems", useUnmergedTree = true).assertExists()
        rule.runOnIdle { sections.add(IpsSectionEntry("problems", "Problems")) }
        rule.onNodeWithText("Problems", useUnmergedTree = true).assertDoesNotExist()
        rule.onNodeWithText("Medication summary", useUnmergedTree = true).assertExists()
    }

    @Test fun theHistoryViewStillNamesAWithdrawnResultByItsStatus() {
        rule.setContent {
            ObservationView(
                value = "9.9", unit = "mmol/L", label = "Potassium", status = ObservationStatus.EnteredInError,
                statusLabel = "Entered in error", showWithdrawn = true,
            )
        }
        rule.onNodeWithContentDescription("Entered in error", substring = true).assertExists()
    }
}
