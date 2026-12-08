// cspell:ignore RÉGION
// Every lily-compose component has a worked example, every example and the catalog compose, and the search uses Lily's folding.
package io.github.lilydesignsystem.compose.examples

import androidx.compose.ui.test.assertIsDisplayed
import androidx.compose.ui.test.hasContentDescription
import androidx.compose.ui.test.junit4.createComposeRule
import androidx.compose.ui.test.onNodeWithText
import androidx.compose.ui.test.performClick
import androidx.compose.ui.test.performTextInput
import androidx.compose.ui.test.onAllNodesWithText
import androidx.compose.ui.test.assertCountEquals
import org.junit.Assert.assertEquals
import org.junit.Assert.assertTrue
import org.junit.Rule
import org.junit.Test
import org.junit.runner.RunWith
import org.robolectric.RobolectricTestRunner
import org.robolectric.annotation.Config

@RunWith(RobolectricTestRunner::class)
@Config(sdk = [36])
class ExamplesTest {
    @get:Rule val rule = createComposeRule()

    @Test fun everyShippedComponentHasOneExample() {
        val slugs = Examples.all.map { it.slug }
        assertEquals(slugs.toSet().size, slugs.size)
        assertEquals(
            setOf(
                "field", "error-summary", "summary-list", "warning-text", "alert", "badge", "tag", "card", "inset-text",
                "observation-view", "age-view", "duration-view", "allergy-record-list",
                "medication-view", "early-warning-score-view", "decision-support-card",
                "record-list", "international-patient-summary", "england-national-health-service-number-input",
                "england-national-health-service-number-view", "disclosure", "date-field", "quantity-input",
                "repeatable-fieldset", "step-list", "rail-nav", "nest-nav", "chat-list", "streaming-text", "tool-call",
                "chat-composer",
            ),
            slugs.toSet(),
        )
        assertTrue(Examples.all.all { it.code.isNotEmpty() && it.summary.isNotEmpty() })
    }

    /**
     * Every public composable lily-compose ships with a capital name is used in some example's code, read from the module's
     * sources so a new component cannot be left out unnoticed (the slug list above is typed by hand, and once fell seven behind).
     */
    @Test fun everyPublicComposableInLilyComposeAppearsInAnExample() {
        val sources = java.io.File("../lily-compose/src/main/kotlin")
        assertTrue("sources not found from ${java.io.File(".").absolutePath}", sources.isDirectory)
        val declaration = Regex("""@Composable\s+public fun (?:<[^>]*>\s*)?([A-Z]\w*)\(""")
        val composables = sources.walk().filter { it.extension == "kt" }
            .flatMap { file -> declaration.findAll(file.readText()).map { it.groupValues[1] } }.toSet()
        assertTrue(composables.size > 20)
        val code = Examples.all.joinToString("\n") { it.code }
        val missing = composables.filter { "$it(" !in code && "$it {" !in code }.sorted()
        assertEquals("no example uses these", emptyList<String>(), missing)
    }

    @Test fun searchIgnoresCaseAndAccents() {
        assertEquals(Examples.all.size, Examples.matching("").size)
        assertEquals(listOf("summary-list"), Examples.matching("SUMMARY LIST").map { it.slug })
        assertEquals(listOf("alert", "badge"), Examples.matching("LIVE RÉGION").map { it.slug })
    }

    @Test fun everyExampleComposesInItsDetailView() {
        val index = androidx.compose.runtime.mutableIntStateOf(0)
        rule.setContent { ExampleDetail(Examples.all[index.intValue]) }
        for (i in Examples.all.indices) {
            index.intValue = i
            rule.waitForIdle()
            rule.onNodeWithText(Examples.all[i].summary).assertIsDisplayed()
        }
    }

    @Test fun theContactFormShowsItsErrorAfterContinue() {
        rule.setContent { ExampleDetail(Examples.all.first { it.slug == "field" }) }
        rule.onAllNodesWithText("There is a problem").assertCountEquals(0)
        rule.onNodeWithText("Continue").performClick()
        rule.onNodeWithText("There is a problem").assertIsDisplayed()
    }

    @Test fun theCatalogFiltersAndSelects() {
        var chosen = ""
        rule.setContent { ExampleCatalog(title = "Components", searchLabel = "Search components", onSelect = { chosen = it }) }
        rule.onNode(hasContentDescription("Search components")).performTextInput("inset")
        rule.onAllNodesWithText("SummaryList").assertCountEquals(0)
        rule.onNodeWithText("InsetText").performClick()
        assertEquals("inset-text", chosen)
    }

    @Test fun theCatalogShowsTheSelectedExample() {
        rule.setContent { ExampleCatalog(title = "Components", searchLabel = "Search", selected = "tag") }
        rule.onNodeWithText("A label on an item, spoken with its context.").assertIsDisplayed()
    }
}
