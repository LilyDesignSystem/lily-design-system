// The Compose form parts (tasks.md P62-T3), read from the semantics tree TalkBack reads. Robolectric runs them on the JVM.
package io.github.lilydesignsystem.compose

import androidx.compose.foundation.text.BasicText
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.setValue
import androidx.compose.ui.semantics.SemanticsActions
import androidx.compose.ui.semantics.SemanticsProperties
import androidx.compose.ui.test.SemanticsMatcher
import androidx.compose.ui.test.assert
import androidx.compose.ui.test.assertCountEquals
import androidx.compose.ui.test.junit4.createComposeRule
import androidx.compose.ui.test.onAllNodesWithText
import androidx.compose.ui.test.onNodeWithContentDescription
import androidx.compose.ui.test.onNodeWithText
import androidx.compose.ui.test.onParent
import androidx.compose.ui.test.performClick
import androidx.compose.ui.test.performSemanticsAction
import androidx.compose.ui.test.performTextInput
import io.github.lilydesignsystem.core.DateFieldOrder
import io.github.lilydesignsystem.core.DateFieldPart
import io.github.lilydesignsystem.core.DateFieldPrecision
import io.github.lilydesignsystem.core.QuantityProblem
import io.github.lilydesignsystem.core.StepStatus
import org.junit.Assert.assertEquals
import org.junit.Rule
import org.junit.Test
import org.junit.runner.RunWith
import org.robolectric.RobolectricTestRunner
import org.robolectric.annotation.Config

@RunWith(RobolectricTestRunner::class)
@Config(sdk = [36])
class FormPartsComposeTest {
    @get:Rule val rule = createComposeRule()

    private val parts = mapOf(DateFieldPart.Day to "Day", DateFieldPart.Month to "Month", DateFieldPart.Year to "Year")

    @Test fun dateFieldPartsAreSpokenWithTheDateAndJoinToIso() {
        var value by mutableStateOf("")
        rule.setContent { DateField("Date of birth", parts, DateFieldOrder.Dmy, value, { value = it }, error = "Enter a date") }
        rule.onNodeWithContentDescription("Date of birth\nDay").assert(SemanticsMatcher.expectValue(SemanticsProperties.Error, "Enter a date"))
        rule.onNodeWithContentDescription("Date of birth\nDay").performTextInput("3")
        rule.onNodeWithContentDescription("Date of birth\nMonth").performTextInput("2")
        rule.onNodeWithContentDescription("Date of birth\nYear").performTextInput("1949")
        rule.waitForIdle()
        assertEquals("1949-02-03", value)
    }

    @Test fun aPrecisionChangeReadsTheBoundValueEvenWhenItHasNotChanged() {
        var value by mutableStateOf("2024-02-29")
        var precision by mutableStateOf(DateFieldPrecision.Day)
        rule.setContent { DateField("Date", parts, DateFieldOrder.Dmy, value, { value = it }, precision = precision) }
        fun text(part: String) = rule.onNodeWithContentDescription("Date\n$part")
            .fetchSemanticsNode().config[SemanticsProperties.EditableText].text
        assertEquals("29", text("Day"))
        rule.runOnIdle { precision = DateFieldPrecision.Month }
        assertEquals("", text("Month"))
        assertEquals("", text("Year"))
        assertEquals("2024-02-29", value)
        rule.onNodeWithContentDescription("Date\nMonth").performTextInput("3")
        assertEquals("3", text("Month"))
        assertEquals("", value)
        rule.runOnIdle { precision = DateFieldPrecision.Day }
        assertEquals("", text("Day"))
        assertEquals("", text("Month"))
        rule.runOnIdle {
            precision = DateFieldPrecision.Year
            value = "1998"
        }
        assertEquals("1998", text("Year"))
    }

    @Test fun anEmptyModelDoesNotCarryPartialPartsIntoAnotherPrecision() {
        var precision by mutableStateOf(DateFieldPrecision.Day)
        rule.setContent { DateField("Date", parts, DateFieldOrder.Ymd, "", {}, precision = precision) }
        val year = rule.onNodeWithContentDescription("Date\nYear")
        year.performTextInput("7")
        rule.runOnIdle { precision = DateFieldPrecision.Year }
        assertEquals("", year.fetchSemanticsNode().config[SemanticsProperties.EditableText].text)
    }

    @Test fun aDateFieldWarnsForAMissingPartLabel() {
        assertEquals(2, dateFieldWarnings(DateFieldPrecision.Day, mapOf(DateFieldPart.Year to "Year")).size)
        assertEquals(0, dateFieldWarnings(DateFieldPrecision.Year, mapOf(DateFieldPart.Year to "Year")).size)
    }

    @Test fun dateWarningsRequireSpokenLabelsOnlyForShownParts() {
        val labels = parts + mapOf(DateFieldPart.Day to "\u3000", DateFieldPart.Month to "\t\u00a0", DateFieldPart.Year to "  年  ")
        assertEquals(2, dateFieldWarnings(DateFieldPrecision.Day, labels).size)
        assertEquals(1, dateFieldWarnings(DateFieldPrecision.Month, labels).size)
        assertEquals(0, dateFieldWarnings(DateFieldPrecision.Year, labels).size)
    }

    @Test fun blankErrorsAreAbsentFromDateAndQuantitySemantics() {
        val units = listOf(QuantityUnit("kg", "kilograms", 1.0, 400.0))
        var problem by mutableStateOf("\t\u00A0")
        rule.setContent {
            androidx.compose.foundation.layout.Column {
                DateField("Date", parts, DateFieldOrder.Dmy, "", {}, error = problem)
                QuantityInput("Mass", "Value", units, "", {}, "kg", {}, error = problem)
            }
        }
        val fields = listOf("Date\nDay", "Date\nMonth", "Date\nYear", "Mass\nValue\nkilograms")
        fields.forEach { name ->
            rule.onNodeWithContentDescription(name).assert(SemanticsMatcher.keyNotDefined(SemanticsProperties.Error))
        }
        rule.runOnIdle { problem = "  必須  " }
        fields.forEach { name ->
            rule.onNodeWithContentDescription(name).assert(SemanticsMatcher.expectValue(SemanticsProperties.Error, "  必須  "))
        }
        rule.runOnIdle { problem = "\u3000" }
        fields.forEach { name ->
            rule.onNodeWithContentDescription(name).assert(SemanticsMatcher.keyNotDefined(SemanticsProperties.Error))
        }
    }

    @Test fun aUnitGroupClearsABlankNameAndReadsTheReplacementLabel() {
        val units = listOf(QuantityUnit("kg", "kilograms"), QuantityUnit("lb", "pounds"))
        var name by mutableStateOf("Unit")
        rule.setContent { QuantityInput("Mass", "Amount", units, "70", {}, "kg", {}, unitLabel = name) }
        rule.onNodeWithContentDescription("Unit").assertExists()
        rule.runOnIdle { name = "\u3000" }
        rule.onNodeWithText("kilograms").onParent().assert(SemanticsMatcher.keyNotDefined(SemanticsProperties.ContentDescription))
        rule.runOnIdle { name = "  単位  " }
        rule.onNodeWithContentDescription("  単位  ").assertExists()
    }

    @Test fun aQuantityKeepsToItsUnitsLimitsAndTheUnitsAreRadios() {
        val units = listOf(QuantityUnit("kg", "kilograms", 1.0, 400.0), QuantityUnit("lb", "pounds", 2.0, 880.0))
        assertEquals(QuantityProblem.AboveMaximum, quantityInputProblem("500", "kg", units))
        assertEquals(null, quantityInputProblem("500", "lb", units))
        var unit by mutableStateOf("kg")
        rule.setContent { QuantityInput("Your weight", "Weight", units, "70", {}, unit, { unit = it }, unitLabel = "Weight unit") }
        rule.onNodeWithText("pounds").assert(SemanticsMatcher.expectValue(SemanticsProperties.Selected, false)).performClick()
        rule.waitForIdle()
        assertEquals("lb", unit)
    }

    @Test fun aRepeatableFieldsetAddsAndRemovesWithinItsLimits() {
        var items by mutableStateOf(listOf("Ramipril"))
        rule.setContent {
            RepeatableFieldset(
                "Medicines", items, { items = it }, { "" }, { "Medicine $it" }, "Add a medicine", { "Remove medicine $it" },
                min = 1, max = 2, addedLabel = { "Medicine $it added" },
            ) { name, _ -> BasicText(name) }
        }
        rule.onAllNodesWithText("Remove medicine 1").assertCountEquals(0)
        rule.onNodeWithText("Add a medicine").performClick()
        rule.waitForIdle()
        assertEquals(2, items.size)
        rule.onNodeWithText("Medicine 2 added").assertExists()
        rule.onNodeWithText("Add a medicine").assert(SemanticsMatcher.keyIsDefined(SemanticsProperties.Disabled))
        rule.onNodeWithText("Remove medicine 2").performClick()
        rule.waitForIdle()
        assertEquals(listOf("Ramipril"), items)
    }

    @Test fun fieldsetFeedbackWaitsForTheControlledRowsAndDoesNotReplay() {
        var items by mutableStateOf(listOf("A"))
        var requested = emptyList<String>()
        rule.setContent {
            RepeatableFieldset(
                "Rows", items, { requested = it }, { "B" }, { "Row $it" }, "Add", { "Remove $it" },
                addedLabel = { "Added $it" }, removedLabel = { "Removed $it" },
            ) { name, _ -> BasicText(name) }
        }
        rule.onNodeWithText("Add").performClick()
        rule.onAllNodesWithText("Added 2").assertCountEquals(0)
        items = requested
        rule.onNodeWithText("Added 2").assert(SemanticsMatcher.keyIsDefined(SemanticsProperties.LiveRegion))
        rule.onNodeWithText("Remove 1").performClick()
        rule.onAllNodesWithText("Removed 1").assertCountEquals(0)
        items = requested
        rule.onNodeWithText("Removed 1").assertExists()
        items = listOf("C", "D")
        rule.onAllNodesWithText("Added 2").assertCountEquals(0)
        rule.onAllNodesWithText("Removed 1").assertCountEquals(0)
    }

    @Test fun staleFieldsetActionsCannotEditReplacementRowsOrExceedTheLimit() {
        val items = mutableListOf("A", "B")
        var changes = 0
        var created = 0
        rule.setContent {
            RepeatableFieldset(
                "Rows", items, { changes++ }, { created++; "C" }, { "Row $it" }, "Add", { "Remove $it" }, max = 2,
            ) { name, _ -> BasicText(name) }
        }
        rule.onNodeWithText("Add").performSemanticsAction(SemanticsActions.OnClick)
        assertEquals(0, created)
        items[1] = "replacement"
        rule.onNodeWithText("Remove 2").performClick()
        items.clear()
        rule.onNodeWithText("Remove 1").performClick()
        assertEquals(0, changes)
    }

    @Test fun replacingAnItemInPlaceDuringCreationSupersedesThePendingAdd() {
        val items = mutableListOf("A")
        var changes = 0
        var announcements = 0
        rule.setContent {
            RepeatableFieldset(
                "Rows", items, { changes++ }, { items[0] = "B"; "stale" }, { "Row $it" },
                "Add", { "Remove $it" }, max = 2, addedLabel = { announcements++; "Added $it" },
            ) { name, _ -> BasicText(name) }
        }
        rule.onNodeWithText("Add").performClick()
        rule.waitForIdle()
        assertEquals(listOf("B"), items)
        assertEquals(0, changes)
        assertEquals(0, announcements)
    }

    @Test fun blankFieldsetFeedbackIsQuietAndTheNewPositionUsesTheOriginalCount() {
        val items = mutableListOf("A")
        var position = 0
        rule.setContent {
            RepeatableFieldset(
                "Rows", items, { rows -> items.clear(); items.addAll(rows) }, { "B" }, { "Row $it" },
                "Add", { "Remove $it" }, addedLabel = { position = it; "\u3000" },
            ) { name, _ -> BasicText(name) }
        }
        rule.onNodeWithText("Add").performClick()
        rule.waitForIdle()
        assertEquals(2, position)
        rule.onNodeWithText("\u3000").assert(SemanticsMatcher.keyNotDefined(SemanticsProperties.LiveRegion))
    }

    @Test fun eachStepSaysItsStatusInWords() {
        rule.setContent { StepList("Questions", listOf("About you", "Medicines"), 1, { it.key }) }
        rule.onNodeWithContentDescription("About you\nfinished").assertExists()
        rule.onNodeWithContentDescription("Medicines\nin-progress").assert(SemanticsMatcher.expectValue(SemanticsProperties.Selected, true))
        assertEquals(listOf(StepStatus.Waiting, StepStatus.Waiting), stepListStatuses(2, -1))
    }
}
