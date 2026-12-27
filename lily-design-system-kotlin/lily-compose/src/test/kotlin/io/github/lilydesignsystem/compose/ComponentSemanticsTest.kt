// One test per contract clause of the first lily-compose slice (spec/android-kotlin, Testing), read from the semantics tree
// that TalkBack and the Accessibility Test Framework read. Robolectric runs them on the JVM, in bin/ci.
package io.github.lilydesignsystem.compose

import androidx.compose.foundation.text.BasicText
import androidx.compose.foundation.text.BasicTextField
import androidx.compose.ui.semantics.LiveRegionMode
import androidx.compose.ui.semantics.Role
import androidx.compose.ui.semantics.role
import androidx.compose.ui.semantics.semantics
import androidx.compose.runtime.mutableStateOf
import androidx.compose.ui.semantics.SemanticsProperties
import androidx.compose.ui.test.SemanticsMatcher
import androidx.compose.ui.test.assert
import androidx.compose.ui.test.assertCountEquals
import androidx.compose.ui.test.assertIsFocused
import androidx.compose.ui.test.assertIsNotFocused
import androidx.compose.ui.test.hasContentDescription
import androidx.compose.ui.test.getBoundsInRoot
import androidx.compose.ui.test.hasText
import androidx.compose.ui.test.junit4.createComposeRule
import androidx.compose.ui.test.onAllNodesWithText
import androidx.compose.ui.test.onNodeWithContentDescription
import androidx.compose.ui.test.onNodeWithText
import androidx.compose.ui.test.performClick
import androidx.compose.ui.test.performSemanticsAction
import androidx.compose.runtime.getValue
import androidx.compose.ui.unit.width
import androidx.compose.runtime.setValue
import org.junit.Assert.assertEquals
import org.junit.Assert.assertNull
import org.junit.Assert.assertTrue
import org.junit.Rule
import org.junit.Test
import org.junit.runner.RunWith
import org.robolectric.RobolectricTestRunner
import org.robolectric.annotation.Config
import org.robolectric.annotation.GraphicsMode
import androidx.compose.ui.test.captureToImage
import androidx.compose.ui.test.onRoot

@RunWith(RobolectricTestRunner::class)
@Config(sdk = [36])
@GraphicsMode(GraphicsMode.Mode.NATIVE)
class ComponentSemanticsTest {
    @get:Rule val rule = createComposeRule()

    private fun hasLiveRegion(mode: LiveRegionMode) = SemanticsMatcher.expectValue(SemanticsProperties.LiveRegion, mode)
    private val isHeading = SemanticsMatcher.keyIsDefined(SemanticsProperties.Heading)
    private val hasNoLiveRegion = SemanticsMatcher.keyNotDefined(SemanticsProperties.LiveRegion)
    private fun hasError(text: String) = SemanticsMatcher.expectValue(SemanticsProperties.Error, text)
    private fun hasRole(role: Role) = SemanticsMatcher.expectValue(SemanticsProperties.Role, role)

    @Test fun blankSpeechPiecesDoNotCreatePausesOrEmptyAnnouncements() {
        assertEquals("山田 太郎\n  A  ", LilySemantics.spoken("  ", "山田 太郎", "\t", "  A  "))
        assertNull(LilySemantics.spoken("\u00A0", "\n"))
    }

    @Test fun blankBadgeStateClearsSpokenWhitespaceWithoutLosingALocalizedName() {
        val blank = "\u3000\t\u00A0"
        var text by mutableStateOf("  三  ")
        var label by mutableStateOf<String?>(null)
        rule.setContent { LilyBadge(text, label = label) }
        rule.onNodeWithContentDescription("  三  ").assert(hasLiveRegion(LiveRegionMode.Polite))
        rule.runOnIdle { text = blank }
        rule.onNodeWithContentDescription("").assert(hasLiveRegion(LiveRegionMode.Polite))
        rule.runOnIdle { label = "  未読  " }
        rule.onNodeWithContentDescription("  未読  ").assert(hasLiveRegion(LiveRegionMode.Polite))
        rule.runOnIdle { label = blank }
        rule.onNodeWithContentDescription("").assert(hasLiveRegion(LiveRegionMode.Polite))
    }

    @Test fun blankBadgeLabelKeepsTheVisibleText() {
        assertEquals("3", LilySemantics.badgeLabel("3", " \u00A0"))
        assertEquals("  三  ", LilySemantics.badgeLabel("3", "  三  "))
    }

    @Test fun fieldDescriptionSkipsBlankPartsWithoutLosingTheNameOrRequiredWord() {
        assertEquals("氏名\n必須", LilySemantics.fieldDescription("氏名", " \u00A0", true, "必須"))
        assertEquals("氏名", LilySemantics.fieldDescription("氏名", "\t", true, "\n"))
    }

    @Test fun spokenJoinsConsumerTextWithALineBreakOnly() {
        assertEquals("Error\nEnter a date", LilySemantics.spoken("Error", "Enter a date"))
        assertEquals("Only", LilySemantics.spoken(null, "", "Only"))
        assertNull(LilySemantics.spoken(null, ""))
    }

    @Test fun warningTextIsOneStopWithThePrefixFirst() {
        rule.setContent { WarningText(prefix = "Warning", text = "You can be fined") { BasicText("!") } }
        rule.onNodeWithContentDescription("Warning\nYou can be fined").assertExists()
        rule.onAllNodesWithText("!").assertCountEquals(0) // the icon is hidden
    }

    @Test fun alertIsAssertiveByDefaultAndPoliteOrOffOnRequest() {
        rule.setContent {
            LilyAlert(message = "Saved", heading = "Done")
            LilyAlert(message = "Loading", politeness = Politeness.Polite)
            LilyAlert(message = "Quiet", politeness = Politeness.Off)
        }
        rule.onNodeWithContentDescription("Done\nSaved").assert(hasLiveRegion(LiveRegionMode.Assertive))
        rule.onNodeWithContentDescription("Loading").assert(hasLiveRegion(LiveRegionMode.Polite))
        rule.onNodeWithContentDescription("Quiet").assert(hasNoLiveRegion)
    }

    @Test fun errorSummaryTitleIsAFocusedHeadingAndProblemsAreButtons() {
        var chosen = ""
        rule.setContent {
            ErrorSummary(title = "There is a problem", problems = listOf(Problem("Enter your name") { chosen = "name" }))
        }
        rule.onNodeWithText("There is a problem").assert(isHeading).assertIsFocused()
        rule.onNodeWithText("Enter your name").assert(hasRole(Role.Button)).performClick()
        assertEquals("name", chosen)
    }

    @Test fun errorSummaryCanLeaveFocusAlone() {
        rule.setContent { ErrorSummary(title = "There is a problem", problems = emptyList(), focusOnAppear = false) }
        rule.onNodeWithText("There is a problem").assert(SemanticsMatcher.expectValue(SemanticsProperties.Focused, false))
    }

    @Test fun fieldNamesTheControlOnceAndCarriesItsError() {
        rule.setContent {
            Field(
                label = "Full name",
                description = "As on your passport",
                error = "Enter your full name",
                required = true,
                requiredLabel = "required",
            ) { BasicTextField(value = "", onValueChange = {}, modifier = it) }
        }
        rule.onNode(hasContentDescription("Full name\nAs on your passport\nrequired"))
            .assert(hasError("Enter your full name"))
        // The visible label, description, mark and error are hidden, so TalkBack stops once.
        rule.onAllNodesWithText("Full name").assertCountEquals(0)
        rule.onAllNodesWithText("Enter your full name").assertCountEquals(0)
        rule.onAllNodesWithText("*").assertCountEquals(0)
    }

    @Test fun fieldSaysRequiredOnlyWithTheAppsWord() {
        rule.setContent { Field(label = "Name", required = true) { BasicTextField("", {}, modifier = it) } }
        rule.onNode(hasContentDescription("Name")).assert(SemanticsMatcher.keyNotDefined(SemanticsProperties.Error))
    }

    @Test fun clearingAnErrorWithWhitespaceRemovesItsSemantics() {
        var problem by mutableStateOf("  أدخل الاسم  ")
        rule.setContent {
            Field("Name", error = problem, description = "\u3000", required = true, requiredLabel = "\t") {
                BasicTextField("", {}, modifier = it)
            }
        }
        val field = rule.onNodeWithContentDescription("Name")
        field.assert(hasError("  أدخل الاسم  "))
        rule.runOnIdle { problem = "\t\u00A0" }
        field.assert(SemanticsMatcher.keyNotDefined(SemanticsProperties.Error))
    }

    // Combobox's describedBy and invalid (tasks.md P96-T39): on Android a combobox is the platform control
    // (mobile/components-mobile.tsv), placed in Field. Field's description is the describedBy and its error the invalid
    // state, added to the control's own semantics, so the control keeps its dropdown role; the error goes when it is cleared.
    @Test fun aComboboxInAFieldKeepsItsRoleAndGetsTheDescriptionAndError() {
        var error by mutableStateOf<String?>("Could not assign Sam Jones, Swansea")
        rule.setContent {
            Field(label = "Clinical lead", description = "Type part of a name", error = error) {
                BasicTextField(
                    value = "Sam Jones, Swansea",
                    onValueChange = {},
                    modifier = it.semantics { role = Role.DropdownList },
                )
            }
        }
        val combobox = rule.onNode(hasContentDescription("Clinical lead\nType part of a name"))
        combobox.assert(SemanticsMatcher.expectValue(SemanticsProperties.Role, Role.DropdownList))
            .assert(hasError("Could not assign Sam Jones, Swansea"))
        error = null
        rule.waitForIdle()
        combobox.assert(SemanticsMatcher.keyNotDefined(SemanticsProperties.Error))
            .assert(SemanticsMatcher.expectValue(SemanticsProperties.Role, Role.DropdownList))
    }

    @Test fun summaryListIsALabelledGroupOfMergedItems() {
        rule.setContent {
            SummaryList(label = "Personal details") {
                SummaryListItem(term = "Name") { BasicText("Sam Okoro") }
            }
        }
        rule.onNodeWithContentDescription("Personal details")
            .assert(SemanticsMatcher.expectValue(SemanticsProperties.IsTraversalGroup, true))
        rule.onNode(hasText("Name") and hasText("Sam Okoro"), useUnmergedTree = false).assertExists()
    }

    @Test fun badgeIsPoliteAndSpeaksItsLabelOrText() {
        rule.setContent {
            LilyBadge("3", label = "3 unread messages", kind = BadgeKind.Info)
            LilyBadge("New")
        }
        rule.onNodeWithContentDescription("3 unread messages").assert(hasLiveRegion(LiveRegionMode.Polite))
        rule.onNodeWithContentDescription("New").assert(hasLiveRegion(LiveRegionMode.Polite))
        assertEquals("New", LilySemantics.badgeLabel("New", ""))
    }

    @Test fun blankBadgeAndTagLabelsKeepTheVisibleTextAfterRecomposition() {
        var label by mutableStateOf("  未読  ")
        rule.setContent {
            LilyBadge("三", label = label)
            Tag("新着", label = label)
        }
        rule.onNodeWithContentDescription("  未読  ").assert(hasLiveRegion(LiveRegionMode.Polite))
        rule.onNodeWithContentDescription("新着\n  未読  ").assert(hasNoLiveRegion)
        rule.runOnIdle { label = "\u00A0\t" }
        rule.onNodeWithContentDescription("三").assert(hasLiveRegion(LiveRegionMode.Polite))
        rule.onNodeWithContentDescription("新着").assert(hasNoLiveRegion)
    }

    @Test fun liveTagSpeaksTheFallbackOnceAndDoesNotAnnounceBlankState() {
        var label by mutableStateOf("\u00A0\t")
        var text by mutableStateOf("  新着  ")
        rule.setContent { Tag(text, label = label, live = true) }
        rule.onNodeWithContentDescription("  新着  ")
            .assert(hasLiveRegion(LiveRegionMode.Polite))
            .assert(SemanticsMatcher.keyNotDefined(SemanticsProperties.StateDescription))
        rule.runOnIdle {
            label = "Status"
            text = "\u3000"
        }
        rule.onNodeWithContentDescription("Status")
            .assert(hasNoLiveRegion)
            .assert(SemanticsMatcher.keyNotDefined(SemanticsProperties.StateDescription))
        rule.runOnIdle { text = "Ready" }
        rule.onNodeWithContentDescription("Status")
            .assert(hasLiveRegion(LiveRegionMode.Polite))
            .assert(SemanticsMatcher.expectValue(SemanticsProperties.StateDescription, "Ready"))
        assertEquals("", LilySemantics.tagLabel(" ", "\t", false))
    }

    @Test fun tagSpeaksTextThenLabelAndIsLiveOnlyWhenAsked() {
        rule.setContent {
            Tag("High", label = "priority")
            Tag("Running", label = "Job status", live = true)
        }
        rule.onNodeWithContentDescription("High\npriority").assert(hasNoLiveRegion)
        rule.onNodeWithContentDescription("Job status")
            .assert(hasLiveRegion(LiveRegionMode.Polite))
            .assert(SemanticsMatcher.expectValue(SemanticsProperties.StateDescription, "Running"))
    }

    @Test fun cardHeadingIsAHeadingAndALabelNamesTheGroup() {
        rule.setContent {
            LilyCard(heading = "Appointment", label = "Next appointment") { BasicText("Tuesday") }
            LilyCard { BasicText("No heading") }
        }
        rule.onNodeWithText("Appointment").assert(isHeading)
        rule.onNodeWithContentDescription("Next appointment")
            .assert(SemanticsMatcher.expectValue(SemanticsProperties.IsTraversalGroup, true))
        rule.onNodeWithText("No heading").assertExists()
    }

    /** Top level: a link and a button. Below "services": a back button and two links. */
    @androidx.compose.runtime.Composable
    private fun Services(path: List<String>, onPathChange: (List<String>) -> Unit) {
        NestNav("Services", path, onPathChange) {
            NestList {
                NestListItem { BasicText("Urgent care") }
                NestListItem(value = "services") {
                    NestButton("All services")
                    NestList(label = "All services") {
                        NestListItem { NestBackButton("Back", label = "Back to the top") }
                        NestListItem { BasicText("Medicines") }
                        NestListItem { BasicText("Test results") }
                    }
                }
            }
        }
    }

    @Test fun nestShowsOneLevelAndFocusFollowsThePress() {
        var path by androidx.compose.runtime.mutableStateOf(listOf<String>())
        rule.setContent { Services(path) { path = it } }
        rule.onNode(SemanticsMatcher.expectValue(SemanticsProperties.IsTraversalGroup, true) and hasContentDescription("Services")).assertExists()
        rule.onNodeWithText("Medicines").assertDoesNotExist()
        rule.onNodeWithContentDescription("Back to the top").assertDoesNotExist()

        rule.onNodeWithText("All services").assert(SemanticsMatcher.expectValue(SemanticsProperties.Role, Role.Button)).performClick()
        assertEquals(listOf("services"), path)
        rule.onNodeWithText("Urgent care").assertDoesNotExist()
        rule.onNodeWithText("All services").assertDoesNotExist()
        rule.onNodeWithText("Medicines").assertExists()
        rule.onNode(SemanticsMatcher.expectValue(SemanticsProperties.IsTraversalGroup, true) and hasContentDescription("All services")).assertExists()
        rule.onNodeWithContentDescription("Back to the top").assertIsFocused().performClick()

        assertEquals(emptyList<String>(), path)
        rule.onNodeWithText("Medicines").assertDoesNotExist()
        rule.onNodeWithText("All services").assertIsFocused()
    }

    @Test fun nestPathFromOutsideMovesNoFocusAndAMissingRowShowsTheDeepestLevelThatExists() {
        var path by androidx.compose.runtime.mutableStateOf(listOf("services"))
        rule.setContent { Services(path) { path = it } }
        rule.onNodeWithText("Medicines").assertExists()
        rule.onNodeWithContentDescription("Back to the top").assertIsNotFocused()
        path = listOf("missing")
        rule.onNodeWithText("Urgent care").assertExists()
        rule.onNodeWithText("Medicines").assertDoesNotExist()
        path = listOf("services", "missing")
        rule.onNodeWithText("Medicines").assertExists()
        rule.onNodeWithText("Urgent care").assertDoesNotExist()
        // The path is the app's: kept as given.
        assertEquals(listOf("services", "missing"), path)
    }

    @Test fun nestFocusKeysPreserveRowBoundaries() {
        val paths = listOf(
            emptyList(), listOf(""), listOf("", ""), listOf("a", "b"), listOf("a\u001fb"),
            listOf("a\u001esb"), listOf("a\u001f", "b"), listOf("a", "\u001fb"), listOf("日本語", "🪷"),
        )
        val keys = paths.flatMap { listOf(LilySemantics.nestOpenFocus(it), LilySemantics.nestBackFocus(it)) }
        assertEquals(2 * paths.size, keys.toSet().size)
    }

    @Test fun nestExternalReentryDoesNotReplayAPreviousPress() {
        var path by androidx.compose.runtime.mutableStateOf(listOf<String>())
        rule.setContent { Services(path) { path = it } }
        rule.onNodeWithText("All services").performClick()
        rule.onNodeWithContentDescription("Back to the top").assertIsFocused()
        path = emptyList()
        rule.onNodeWithText("All services").assertIsNotFocused()
        path = listOf("services")
        rule.onNodeWithContentDescription("Back to the top").assertIsNotFocused()
    }

    @Test fun nestSemanticsRules() {
        val known = setOf(listOf("a"), listOf("a", "b"), listOf("c"))
        assertEquals(listOf("a", "b"), LilySemantics.nestShownPath(listOf("a", "b"), known))
        assertEquals(listOf("a"), LilySemantics.nestShownPath(listOf("a", "x", "b"), known))
        assertEquals(emptyList<String>(), LilySemantics.nestShownPath(listOf("x"), known))
        assertEquals(NestRowState.Shown, LilySemantics.nestRowState(emptyList(), "a", emptyList()))
        assertEquals(NestRowState.OnTheWay, LilySemantics.nestRowState(emptyList(), "a", listOf("a")))
        assertEquals(NestRowState.Hidden, LilySemantics.nestRowState(emptyList(), "c", listOf("a")))
        assertEquals(NestRowState.Hidden, LilySemantics.nestRowState(emptyList(), null, listOf("a")))
        assertTrue(LilySemantics.nestLevelOpen(listOf("a"), listOf("a", "b")))
        assertTrue(!LilySemantics.nestLevelOpen(listOf("c"), listOf("a")))
        assertTrue(LilySemantics.nestBackFocus(listOf("a")) != LilySemantics.nestOpenFocus(listOf("a")))
    }

    @Test fun railToggleKeepsOneNodeAndSpeaksTheWordsForTheStateItOffers() {
        var expanded by androidx.compose.runtime.mutableStateOf(true)
        rule.setContent {
            RailNav(
                label = "Main", expanded = expanded, onExpandedChange = { expanded = it },
                expandLabel = "Expand navigation", collapseLabel = "Collapse navigation",
            ) {}
        }
        rule.onNodeWithContentDescription("Collapse navigation").assertExists().performClick()
        rule.onNodeWithContentDescription("Expand navigation").assertExists()
        rule.onNodeWithContentDescription("Collapse navigation").assertDoesNotExist()
        assertEquals(false, expanded)
    }

    @Test fun railIsANamedGroupAndAFixedOneHasNoToggle() {
        rule.setContent {
            RailNav("Main", true, {}, "Expand", "Collapse", collapsible = false) { RailLink("Home", {}) }
        }
        rule.onNode(SemanticsMatcher.expectValue(SemanticsProperties.IsTraversalGroup, true) and hasContentDescription("Main")).assertExists()
        rule.onNodeWithContentDescription("Collapse").assertDoesNotExist()
    }

    @Test fun railLinkKeepsItsFullNameWhenCompactAndShowsItsLabelWhenExpanded() {
        rule.setContent {
            androidx.compose.foundation.layout.Column {
                RailNav("Compact", false, {}, "Expand", "Collapse") { RailLink("Inbox", {}, initials = "I") }
                RailNav("Open", true, {}, "Expand", "Collapse") { RailLink("Appointments and messages", {}) }
            }
        }
        rule.onNodeWithContentDescription("Inbox").assertExists()
        rule.onNodeWithContentDescription("Appointments and messages").assertExists()
        // The label is drawn only while expanded (the open link is wider), and is not spoken twice: its text is not in the tree.
        val compact = rule.onNodeWithContentDescription("Inbox").getBoundsInRoot().width
        val open = rule.onNodeWithContentDescription("Appointments and messages").getBoundsInRoot().width
        assertTrue("expanded $open should be wider than compact $compact", open > compact)
        rule.onAllNodesWithText("Appointments and messages").assertCountEquals(0)
    }

    @Test fun railLinkIsSelectedWithTheConsumersWordWhenCurrent_AndClicks() {
        var clicks = 0
        rule.setContent {
            androidx.compose.foundation.layout.Column {
                RailLink("Home", { clicks++ }, current = true, currentLabel = "Current page")
                RailLink("Inbox", {})
            }
        }
        rule.onNodeWithContentDescription("Home")
            .assert(SemanticsMatcher.expectValue(SemanticsProperties.Selected, true))
            .assert(SemanticsMatcher.expectValue(SemanticsProperties.StateDescription, "Current page"))
            .performClick()
        assertEquals(1, clicks)
        rule.onNodeWithContentDescription("Inbox").assert(SemanticsMatcher.keyNotDefined(SemanticsProperties.StateDescription))
    }

    @Test fun railSemanticsRulesAreTheConsumersWords() {
        assertEquals("Collapse", LilySemantics.railToggleLabel(true, "Expand", "Collapse"))
        assertEquals("Expand", LilySemantics.railToggleLabel(false, "Expand", "Collapse"))
        assertNull(LilySemantics.railLinkState(false, "Current page"))
        assertNull(LilySemantics.railLinkState(true, null))
        assertNull(LilySemantics.railLinkState(true, ""))
    }

    @Test fun blankCurrentLabelKeepsSelectionWithoutAnEmptyStateDescription() {
        var currentLabel by mutableStateOf("  現在のページ  ")
        rule.setContent { RailLink("Inbox", {}, current = true, currentLabel = currentLabel) }
        val link = rule.onNodeWithContentDescription("Inbox")
        link.assert(SemanticsMatcher.expectValue(SemanticsProperties.StateDescription, "  現在のページ  "))
        rule.runOnIdle { currentLabel = "\t\u00A0\u3000" }
        link.assert(SemanticsMatcher.expectValue(SemanticsProperties.Selected, true))
            .assert(SemanticsMatcher.keyNotDefined(SemanticsProperties.StateDescription))
    }

    @Test fun insetTextIsOneStop() {
        rule.setContent { InsetText { BasicText("It can take up to 8 weeks.") } }
        val merges = SemanticsMatcher("merges its descendants") { it.config.isMergingSemanticsOfDescendants }
        rule.onNode(hasText("It can take up to 8 weeks.") and merges).assertExists()
    }

    @Test fun observationViewIsOneStopSpeakingTheRulesInOrder() {
        rule.setContent {
            androidx.compose.foundation.layout.Column {
                ObservationView(
                    value = "6.1", unit = "mmol/L", interpretation = "H", flagLabel = "High", range = "3.5 to 5.5 mmol/L",
                    ranges = listOf(io.github.lilydesignsystem.core.NamedRange("Critical", "above 6.5")),
                    status = io.github.lilydesignsystem.core.ObservationStatus.Amended, statusLabel = "Amended",
                    previousValue = "5.1", previousLabel = "was 5.1 until 3 Nov", label = "Potassium",
                    meter = io.github.lilydesignsystem.core.MeterReading(6.1, io.github.lilydesignsystem.core.MeterScale(2.5, 6.5, 3.5, 5.5)),
                )
                ObservationView(
                    value = "5.2", status = io.github.lilydesignsystem.core.ObservationStatus.Masked,
                    statusLabel = "Hidden at the patient's request", label = "Sodium",
                    meter = io.github.lilydesignsystem.core.MeterReading(5.2, io.github.lilydesignsystem.core.MeterScale(0.0, 10.0)),
                )
                ObservationView(value = "4.2", interpretation = "N", flagLabel = "Normal")
            }
        }
        rule.onNodeWithContentDescription(
            "Potassium\n6.1\u00A0mmol/L\nHigh\n3.5 to 5.5 mmol/L\nCritical\u00A0above 6.5\nAmended\nwas 5.1 until 3 Nov",
        ).assertExists()
        rule.onNodeWithContentDescription("Sodium\nHidden at the patient's request").assertExists()
        rule.onNodeWithContentDescription("4.2").assertExists()
        rule.onAllNodesWithText("Normal").assertCountEquals(0)
        rule.onRoot().captureToImage() // draws the meter
    }

    @Test fun observationWarningsCanBeSilenced() {
        LilyWarnings.enabled = false
        rule.setContent { ObservationView(value = "9", interpretation = "H") }
        rule.onNodeWithContentDescription("9").assertExists()
        LilyWarnings.enabled = true
    }

    @Test fun ageAndDurationViewsSpeakLabelThenValue() {
        rule.setContent {
            androidx.compose.foundation.layout.Column {
                AgeView("5 years 2 months", duration = "P5Y2M", label = "Age")
                AgeView("")
                DurationView("3 days early", duration = "-P3D", label = "Delivery")
                DurationView("1 year", duration = "P1Y")
            }
        }
        rule.onNodeWithContentDescription("Age\n5 years 2 months").assertExists()
        rule.onNodeWithContentDescription("Delivery\n3 days early").assertExists()
        rule.onNodeWithContentDescription("1 year").assertExists()
        assertEquals(io.github.lilydesignsystem.core.HtmlDuration("P3D", true), parsedDuration("-P3D"))
        assertNull(parsedDuration("P1Y"))
        assertEquals(1, durationWarnings("P1Y").size)
        assertEquals(0, durationWarnings("PT90M").size)
    }

    @Test fun allergyListNameFollowsWithdrawalAndReinstatement() {
        val withdrawn = androidx.compose.runtime.mutableStateOf(false)
        rule.setContent {
            AllergyRecordList(
                io.github.lilydesignsystem.core.AllergyListStatus.NoneKnown, "No known allergies",
                label = if (withdrawn.value) "\t\u3000" else " No\u3000known allergies ", conflictLabel = "確認",
            ) {
                AllergyRecordListItem(
                    io.github.lilydesignsystem.core.AllergyWords("Egg", verificationStatus = if (withdrawn.value) "Refuted" else null),
                    codes = io.github.lilydesignsystem.core.AllergyCodes(verificationStatus = if (withdrawn.value) "refuted" else null),
                )
            }
        }
        rule.onNodeWithContentDescription("確認").assertExists()
        withdrawn.value = true
        rule.onNodeWithContentDescription("No known allergies").assertExists()
        rule.onNodeWithText("確認").assertDoesNotExist()
        withdrawn.value = false
        rule.onNodeWithContentDescription("確認").assertExists()
        rule.onNodeWithText("No known allergies").assertDoesNotExist()
        rule.onNodeWithContentDescription("Egg").assertExists()
    }

    @Test fun allergyRecordListIsNeverBlankAndItemsSpeakInOrder() {
        val words = io.github.lilydesignsystem.core.AllergyWords(
            "Peanut", "Mother", "Anaphylaxis", "Severe", "High risk", "Active", "Confirmed", "Allergy", "Food", "3 Nov 2026",
        )
        val tick = androidx.compose.runtime.mutableIntStateOf(0)
        rule.setContent {
            androidx.compose.foundation.layout.Column {
                AllergyRecordList(io.github.lilydesignsystem.core.AllergyListStatus.Known, "Known allergies", label = "Allergies") {
                    BasicText("Tick ${tick.intValue}")
                    AllergyRecordListItem(words, codes = io.github.lilydesignsystem.core.AllergyCodes(severity = "severe")) {
                        BasicText("Full record")
                    }
                    AllergyRecordListItem(io.github.lilydesignsystem.core.AllergyWords("Latex"))
                    AllergyRecordListItem(
                        io.github.lilydesignsystem.core.AllergyWords("Nickel", reaction = "Rash"),
                        modifier = androidx.compose.ui.Modifier,
                        codes = io.github.lilydesignsystem.core.AllergyCodes(),
                    )
                }
                AllergyRecordList(io.github.lilydesignsystem.core.AllergyListStatus.NoneKnown, "No known allergies")
            }
        }
        rule.onNodeWithContentDescription("Allergies")
            .assert(SemanticsMatcher.expectValue(SemanticsProperties.IsTraversalGroup, true))
        rule.onNodeWithContentDescription("Mother\nPeanut\nAnaphylaxis\nSevere\nHigh risk\nActive\nConfirmed\nAllergy\nFood\n3 Nov 2026")
            .assertExists()
        rule.onNodeWithText("Full record").assertExists()
        rule.onNodeWithContentDescription("Latex").assertExists()
        rule.onNodeWithText("No known allergies").assertExists()
        rule.onAllNodesWithText("Known allergies").assertCountEquals(0)
        tick.intValue = 1 // recompose the parent with the items' arguments unchanged
        rule.waitForIdle()
        rule.onNodeWithContentDescription("Latex").assertExists()
    }

    @Test fun medicationViewSpeaksOneWordForATallManName() {
        val segments = listOf(
            io.github.lilydesignsystem.core.MedicationNameSegment("hydr"),
            io.github.lilydesignsystem.core.MedicationNameSegment("OXY", tallMan = true),
            io.github.lilydesignsystem.core.MedicationNameSegment("zine"),
        )
        rule.setContent {
            androidx.compose.foundation.layout.Column {
                MedicationView(nameSegments = segments, strength = "25\u00A0mg", route = "oral", label = "Medication")
                MedicationView(name = "Paracetamol", dosageText = "Two tablets up to four times a day")
            }
        }
        rule.onNodeWithContentDescription("Medication\nhydrOXYzine\n25\u00A0mg\noral").assertExists()
        rule.onNodeWithContentDescription("Paracetamol\nTwo tablets up to four times a day").assertExists()
        val name = medicationName(null, segments)!!
        assertEquals("hydrOXYzine", name.text)
        assertEquals(1, name.spanStyles.size)
        assertEquals(4, name.spanStyles[0].start)
        assertNull(medicationName(null, emptyList()))
        assertEquals("Ibuprofen", medicationName("Ibuprofen", emptyList())!!.text)
    }

    @Test fun earlyWarningScoreViewSpeaksInOrder() {
        rule.setContent {
            androidx.compose.foundation.layout.Column {
                EarlyWarningScoreView(
                    "7", system = "NEWS2", band = "high", bandLabel = "High clinical risk",
                    escalation = "Call the critical care outreach team", label = "Early warning score",
                )
                EarlyWarningScoreView("1", band = "low")
            }
        }
        rule.onNodeWithContentDescription(
            "Early warning score\nNEWS2\n7\nHigh clinical risk\nCall the critical care outreach team",
        ).assertExists()
        rule.onNodeWithContentDescription("1").assertExists()
    }

    @Test fun reasonGroupClearsBlankSpeechWithoutChangingItsSelectionContract() {
        var words by mutableStateOf("Reason")
        rule.setContent {
            DecisionSupportCard(
                summary = "Summary", label = "\t", indicator = io.github.lilydesignsystem.core.DecisionSupportIndicator.Info,
                indicatorLabel = "Info", sourceLabel = "Source", dismissLabel = "Close",
                overrideReasons = listOf(OverrideReason("other", "Other")),
                overrideReasonLabel = words, overrideReasonError = words,
            )
        }
        rule.onNodeWithContentDescription("Summary").assertExists()
        rule.onNodeWithText("Close").performSemanticsAction(androidx.compose.ui.semantics.SemanticsActions.OnClick)
        rule.onNodeWithContentDescription("Reason").assert(hasError("Reason"))
        rule.runOnIdle { words = "\u3000" }
        val group = rule.onNode(SemanticsMatcher.keyIsDefined(SemanticsProperties.SelectableGroup))
        group.assert(SemanticsMatcher.keyNotDefined(SemanticsProperties.Error))
        group.assert(SemanticsMatcher.keyNotDefined(SemanticsProperties.ContentDescription))
        rule.runOnIdle { words = "  理由  " }
        rule.onNodeWithContentDescription("  理由  ").assert(hasError("  理由  "))
    }

    @Test fun reopeningTheReasonPickerRequiresANewChoice() {
        var show by mutableStateOf(true)
        val dismissed = mutableListOf<String?>()
        rule.setContent {
            DecisionSupportCard(
                summary = "Summary", indicator = io.github.lilydesignsystem.core.DecisionSupportIndicator.Info,
                indicatorLabel = "Info", sourceLabel = "Source", dismissLabel = if (show) "Close" else null,
                overrideReasons = listOf(OverrideReason("0", "Other")), overrideReasonLabel = "Reason",
                overrideReasonError = "Choose", onDismiss = { dismissed += it },
            )
        }
        rule.onNodeWithText("Other").performSemanticsAction(androidx.compose.ui.semantics.SemanticsActions.OnClick)
        rule.runOnIdle { show = false }
        rule.onNodeWithText("Close").assertDoesNotExist()
        rule.runOnIdle { show = true }
        rule.onNodeWithText("Close").performSemanticsAction(androidx.compose.ui.semantics.SemanticsActions.OnClick)
        assertTrue(dismissed.isEmpty())
        rule.onNodeWithContentDescription("Reason").assert(hasError("Choose"))
        rule.onNodeWithText("Other").performSemanticsAction(androidx.compose.ui.semantics.SemanticsActions.OnClick)
        rule.onNodeWithText("Close").performSemanticsAction(androidx.compose.ui.semantics.SemanticsActions.OnClick)
        assertEquals(listOf<String?>("0"), dismissed)
    }

    @Test fun decisionSupportCardRefusesADismissalWithoutAReason() {
        val dismissed = mutableListOf<String?>()
        val suggested = mutableListOf<String>()
        rule.setContent {
            androidx.compose.foundation.layout.Column {
                DecisionSupportCard(
                    summary = "Warfarin and aspirin together raise the risk of bleeding",
                    indicator = io.github.lilydesignsystem.core.DecisionSupportIndicator.Warning,
                    indicatorLabel = "Warning", sourceLabel = "Local formulary", sourceUrl = "https://example.org",
                    suggestions = listOf(Suggestion("stop-aspirin", "Stop aspirin", isRecommended = true)),
                    links = listOf(CardLink("Read the guidance", "https://example.org/guidance")),
                    dismissLabel = "Dismiss", overrideReasons = listOf(OverrideReason("patient-declined", "Patient declined")),
                    overrideReasonLabel = "Reason", overrideReasonError = "Choose a reason to dismiss",
                    onSuggestion = { suggested += it }, onDismiss = { dismissed += it },
                ) { BasicText("INR 3.4 on 20 Nov.") }
                DecisionSupportCard(
                    summary = "Consider a flu vaccine", indicator = io.github.lilydesignsystem.core.DecisionSupportIndicator.Info,
                    indicatorLabel = "Information", sourceLabel = "Guideline", dismissLabel = "Not now",
                    onDismiss = { dismissed += it },
                )
                DecisionSupportCard(
                    summary = "S", indicator = io.github.lilydesignsystem.core.DecisionSupportIndicator.Critical,
                    indicatorLabel = "Critical", sourceLabel = "Rule", dismissLabel = "Close",
                    overrideReasons = listOf(OverrideReason("other", "Other")),
                )
            }
        }
        rule.onNodeWithContentDescription("Warfarin and aspirin together raise the risk of bleeding")
            .assert(SemanticsMatcher.expectValue(SemanticsProperties.IsTraversalGroup, true))
        rule.onNodeWithText("Warfarin and aspirin together raise the risk of bleeding").assert(isHeading)
        rule.onNodeWithText("Stop aspirin").assert(hasRole(Role.Button)).performSemanticsAction(androidx.compose.ui.semantics.SemanticsActions.OnClick)
        assertEquals(listOf("stop-aspirin"), suggested)
        rule.onNodeWithText("Dismiss").performSemanticsAction(androidx.compose.ui.semantics.SemanticsActions.OnClick)
        assertTrue(dismissed.isEmpty())
        rule.onNodeWithContentDescription("Reason").assert(hasError("Choose a reason to dismiss")).assertIsFocused()
        rule.onNodeWithText("Patient declined").assert(hasRole(Role.RadioButton)).performSemanticsAction(androidx.compose.ui.semantics.SemanticsActions.OnClick)
        rule.onNodeWithContentDescription("Reason").assert(SemanticsMatcher.keyNotDefined(SemanticsProperties.Error))
        rule.onNodeWithText("Dismiss").performSemanticsAction(androidx.compose.ui.semantics.SemanticsActions.OnClick)
        assertEquals(listOf<String?>("patient-declined"), dismissed)
        rule.onNodeWithText("Not now").performSemanticsAction(androidx.compose.ui.semantics.SemanticsActions.OnClick)
        assertEquals(listOf<String?>("patient-declined", null), dismissed)
        rule.onNodeWithText("Close").performSemanticsAction(androidx.compose.ui.semantics.SemanticsActions.OnClick)
        rule.onNodeWithText("Other").performSemanticsAction(androidx.compose.ui.semantics.SemanticsActions.OnClick)
        rule.onNodeWithText("Close").performSemanticsAction(androidx.compose.ui.semantics.SemanticsActions.OnClick)
    }

    @Test fun recordListNeverHidesARecordSilently() {
        val st = io.github.lilydesignsystem.core.RecordListStatus.Known
        rule.setContent {
            androidx.compose.foundation.layout.Column {
                RecordList(st, "Known", label = "Immunisations", coverageLabel = "Last 5 years") {
                    RecordListItem(subjectLabel = "Mother", status = "completed", statusLabel = "Given", updatedLabel = "3 Nov 2026") {
                        BasicText("Influenza vaccine")
                    }
                    RecordListItem(
                        entryState = io.github.lilydesignsystem.core.RecordEntryState.Withheld,
                        entryStateLabel = "Withheld at the patient's request",
                    ) { BasicText("Hidden content") }
                    RecordListItem(
                        entryState = io.github.lilydesignsystem.core.RecordEntryState.EnteredInError,
                        entryStateLabel = "Entered in error",
                    ) { MedicationView(name = "Measles vaccine") }
                }
                RecordList(io.github.lilydesignsystem.core.RecordListStatus.NoneKnown, "No immunisations recorded")
            }
        }
        rule.onNodeWithContentDescription("Immunisations")
            .assert(SemanticsMatcher.expectValue(SemanticsProperties.IsTraversalGroup, true))
        rule.onNodeWithText("Last 5 years").assertExists()
        rule.onNode(hasText("Mother") and hasText("Influenza vaccine") and hasText("Given")).assertExists()
        rule.onAllNodesWithText("Hidden content").assertCountEquals(0)
        rule.onNodeWithText("Withheld at the patient's request").assertExists()
        rule.onNode(hasText("Entered in error")).assertExists()
        rule.onNodeWithContentDescription("Measles vaccine", useUnmergedTree = true).assertExists()
        rule.onNodeWithText("No immunisations recorded").assertExists()
    }

    // HC-C10: moving a section out of the document restores its omitted entry and contents action.
    @Test fun summaryContentsFollowTheCurrentSectionAndItsAction() {
        val results = androidx.compose.runtime.mutableStateOf(false)
        val chosen = mutableListOf<String>()
        rule.setContent {
            val entry = if (results.value) {
                io.github.lilydesignsystem.core.IpsSectionEntry("results", "検査")
            } else {
                io.github.lilydesignsystem.core.IpsSectionEntry("allergies", "Allergy list")
            }
            InternationalPatientSummary(
                "Summary", listOf(entry), mapOf("medications" to "薬", "allergies" to "過敏症", "problems" to "問題"),
                "Missing", contentsLabel = "Contents", onSelectSection = { chosen += it },
            ) {
                InternationalPatientSummarySection(entry.key, entry.heading)
            }
        }
        rule.onAllNodesWithText("Allergy list")[0].performSemanticsAction(androidx.compose.ui.semantics.SemanticsActions.OnClick)
        rule.onAllNodesWithText("Missing").assertCountEquals(2)
        results.value = true
        rule.onAllNodesWithText("Allergy list").assertCountEquals(0)
        rule.onAllNodesWithText("Missing").assertCountEquals(3)
        rule.onAllNodesWithText("検査")[0].performSemanticsAction(androidx.compose.ui.semantics.SemanticsActions.OnClick)
        rule.onAllNodesWithText("過敏症")[0].performSemanticsAction(androidx.compose.ui.semantics.SemanticsActions.OnClick)
        assertEquals(listOf("allergies", "results", "allergies"), chosen)
    }

    @Test fun narrativeExpansionBelongsToTheSectionKey() {
        var section by mutableStateOf("allergies")
        var heading by mutableStateOf("Allergies")
        rule.setContent {
            InternationalPatientSummarySection(
                section, heading, narrativeLabel = "More", narrativeOpen = section == "problems",
                narrative = { BasicText("Narrative for $section") },
            )
        }
        rule.onNodeWithText("More").performClick()
        rule.runOnIdle { heading = "Allergies and intolerances" }
        rule.onNodeWithText("Narrative for allergies").assertExists()
        rule.runOnIdle { section = "medications" }
        rule.onNodeWithText("Narrative for medications").assertDoesNotExist()
        rule.runOnIdle { section = "problems" }
        rule.onNodeWithText("Narrative for problems").assertExists()
    }

    @Test fun internationalPatientSummaryAddsMissingRequiredSections() {
        val chosen = mutableListOf<String>()
        val headings = mapOf("medications" to "Medicines", "allergies" to "Allergies", "problems" to "Problems")
        rule.setContent {
            androidx.compose.foundation.layout.Column {
                InternationalPatientSummary(
                    label = "Patient summary",
                    sections = listOf(io.github.lilydesignsystem.core.IpsSectionEntry("allergies", "Allergy list",
                        io.github.lilydesignsystem.core.IpsSectionStatus.NoneKnown)),
                    requiredHeadings = headings, omittedLabel = "Section missing from document", contentsLabel = "Contents",
                    onSelectSection = { chosen += it }, banner = { BasicText("Sam Okoro") }, details = { BasicText("Created 20 Nov") },
                ) {
                    InternationalPatientSummarySection(
                        "allergies", "Allergy list", status = io.github.lilydesignsystem.core.IpsSectionStatus.NoneKnown,
                        statusPlacement = io.github.lilydesignsystem.core.IpsStatusPlacement.List,
                        narrativeLabel = "Document text", narrative = { BasicText("No known drug allergies.") },
                    ) { AllergyRecordList(io.github.lilydesignsystem.core.AllergyListStatus.NoneKnown, "No known allergies") }
                }
                InternationalPatientSummary("S", emptyList(), headings, "Missing")
                InternationalPatientSummarySection(
                    "patient-story", "Story", narrativeOpen = true, narrative = { BasicText("Open narrative") },
                )
            }
        }
        rule.onNodeWithContentDescription("Patient summary")
            .assert(SemanticsMatcher.expectValue(SemanticsProperties.IsTraversalGroup, true))
        rule.onAllNodesWithText("Allergy list").assertCountEquals(2) // the contents entry and the heading
        rule.onAllNodesWithText("Section missing from document").assertCountEquals(2) // medications and problems
        rule.onAllNodesWithText("Missing").assertCountEquals(3) // all three, in the empty summary
        rule.onAllNodesWithText("No known drug allergies.").assertCountEquals(0)
        rule.onNodeWithText("Document text").performSemanticsAction(androidx.compose.ui.semantics.SemanticsActions.Expand)
        rule.onNodeWithText("No known drug allergies.").assertExists()
        rule.onNodeWithText("Document text").performSemanticsAction(androidx.compose.ui.semantics.SemanticsActions.Collapse)
        rule.onAllNodesWithText("No known drug allergies.").assertCountEquals(0)
        rule.onNodeWithText("Document text").performSemanticsAction(androidx.compose.ui.semantics.SemanticsActions.OnClick)
        rule.onNodeWithText("No known drug allergies.").assertExists()
        rule.onNodeWithText("Open narrative").assertExists()
        rule.onAllNodesWithText("Medicines")[0].performSemanticsAction(androidx.compose.ui.semantics.SemanticsActions.OnClick)
        assertEquals(listOf("medications"), chosen)
    }

    @Test
    fun internationalPatientSummaryLazyHasTheSameStructureAsTheEagerForm() {
        val chosen = mutableListOf<String>()
        val headings = mapOf("medications" to "Medicines", "allergies" to "Allergies", "problems" to "Problems")
        rule.setContent {
            InternationalPatientSummaryLazy(
                label = "Patient summary",
                sections = listOf(io.github.lilydesignsystem.core.IpsSectionEntry("allergies", "Allergy list")),
                requiredHeadings = headings, omittedLabel = "Section missing from document", contentsLabel = "Contents",
                onSelectSection = { chosen += it }, banner = { BasicText("Sam Okoro") }, details = { BasicText("Created 20 Nov") },
            ) {
                item { InternationalPatientSummarySection("allergies", "Allergy list") { BasicText("Penicillin") } }
            }
        }
        rule.onNodeWithContentDescription("Patient summary")
            .assert(SemanticsMatcher.expectValue(SemanticsProperties.IsTraversalGroup, true))
        rule.onNodeWithText("Sam Okoro").assertExists()
        rule.onNodeWithText("Penicillin").assertExists()
        rule.onNodeWithText("Created 20 Nov").assertExists()
        rule.onAllNodesWithText("Section missing from document").assertCountEquals(2)
        rule.onAllNodesWithText("Medicines")[0].performSemanticsAction(androidx.compose.ui.semantics.SemanticsActions.OnClick)
        assertEquals(listOf("medications"), chosen)
    }
}
