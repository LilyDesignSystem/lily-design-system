// Generated test data from shared/clinical-transitions.ts. Each case keeps one composition alive across all its steps.
package io.github.lilydesignsystem.compose

import androidx.compose.foundation.text.BasicText
import androidx.compose.runtime.Composable
import androidx.compose.runtime.mutableStateOf
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.toPixelMap
import androidx.compose.ui.semantics.SemanticsActions
import androidx.compose.ui.semantics.SemanticsProperties
import androidx.compose.ui.semantics.getOrNull
import androidx.compose.ui.test.SemanticsMatcher
import androidx.compose.ui.test.assertIsNotSelected
import androidx.compose.ui.test.assertIsSelected
import androidx.compose.ui.test.captureToImage
import androidx.compose.ui.test.junit4.v2.createComposeRule
import androidx.compose.ui.test.onNodeWithText
import androidx.compose.ui.test.onRoot
import androidx.compose.ui.test.performSemanticsAction
import androidx.compose.ui.text.TextLayoutResult
import androidx.compose.ui.text.style.TextDecoration
import io.github.lilydesignsystem.core.DecisionSupportIndicator
import io.github.lilydesignsystem.core.MeterReading
import io.github.lilydesignsystem.core.MeterScale
import io.github.lilydesignsystem.core.ObservationStatus
import io.github.lilydesignsystem.core.RecordEntryState
import io.github.lilydesignsystem.core.RecordListStatus
import org.json.JSONArray
import org.json.JSONObject
import org.junit.Assert.assertEquals
import org.junit.Assert.assertFalse
import org.junit.Assert.assertTrue
import org.junit.Rule
import org.junit.Test
import org.junit.runner.RunWith
import org.robolectric.RobolectricTestRunner
import org.robolectric.annotation.Config
import org.robolectric.annotation.GraphicsMode

@RunWith(RobolectricTestRunner::class)
@Config(sdk = [36])
@GraphicsMode(GraphicsMode.Mode.NATIVE)
class ClinicalTransitionTest {
    @get:Rule val rule = createComposeRule()

    // HC-T1 HC-C16 HC-C12
    @Test fun maskedThenPermitted() = runTransition("HC-T1")

    // HC-T2 HC-C16 HC-C13
    @Test fun enteredInError() = runTransition("HC-T2")

    // HC-T3 HC-C16
    @Test fun correctedThenFinal() = runTransition("HC-T3")

    // HC-T4 HC-C16
    @Test fun anotherPatientsResult() = runTransition("HC-T4")

    // HC-T5 HC-C14
    @Test fun blankStatusWords() = runTransition("HC-T5")

    // HC-T6 HC-C17
    @Test fun conflictingEntries() = runTransition("HC-T6")

    // HC-T7 HC-C17
    @Test fun anotherPatientsEntries() = runTransition("HC-T7")

    // HC-T8 HC-C15
    @Test fun newCard() = runTransition("HC-T8")

    // HC-T9 HC-C15
    @Test fun reasonRemoved() = runTransition("HC-T9")

    // HC-T10 HC-C15
    @Test fun sameCard() = runTransition("HC-T10")

    private fun JSONArray.objects() = List(length()) { getJSONObject(it) }
    private fun JSONObject.words(key: String) = if (has(key)) getString(key) else null
    private fun JSONObject.strings(key: String) = optJSONArray(key)?.run { List(length()) { getString(it) } }.orEmpty()
    private val dismissed = mutableListOf<String?>()

    private fun runTransition(id: String) {
        val text = requireNotNull(javaClass.getResourceAsStream("/clinical-transitions.json")).bufferedReader().use { it.readText() }
        val case = JSONArray(text).objects().single { it.getString("id") == id }
        val steps = case.getJSONArray("steps").objects()
        val current = mutableStateOf(steps.first())
        rule.setContent { render(case.getString("component"), current.value) }
        steps.forEachIndexed { index, step ->
            if (index > 0) rule.runOnIdle { current.value = step }
            val props = step.getJSONObject("props")
            val act = step.optJSONObject("act")
            val reasons = props.optJSONArray("overrideReasons")?.objects().orEmpty()
            act?.words("choose")?.let { code ->
                val reason = reasons.single { it.getString("code") == code }
                rule.onNodeWithText(reason.getString("display")).performSemanticsAction(SemanticsActions.OnClick)
            }
            if (act?.optBoolean("dismiss") == true) {
                rule.onNodeWithText(props.getString("dismissLabel")).performSemanticsAction(SemanticsActions.OnClick)
            }

            val expected = step.getJSONObject("expect")
            val context = "$id step ${index + 1}"
            checkOutput(context, props, expected, unavailableList = id == "HC-T6" && index == 2)
            expected.words("chosen")?.let { chosen ->
                assertTrue(context, reasons.isNotEmpty() && (chosen.isEmpty() || reasons.any { it.getString("code") == chosen }))
                for (reason in reasons) {
                    val radio = rule.onNodeWithText(reason.getString("display"))
                    if (reason.getString("code") == chosen) radio.assertIsSelected() else radio.assertIsNotSelected()
                }
            }
            if (expected.has("dismissed")) {
                if (expected.isNull("dismissed")) assertTrue(context, dismissed.isEmpty())
                else assertEquals(context, expected.getString("dismissed"), dismissed.last())
            }
        }
    }

    @Composable
    private fun render(component: String, step: JSONObject) {
        val p = step.getJSONObject("props")
        when (component) {
            "observation-view" -> ObservationView(
                label = p.words("label"), value = p.words("value"), unit = p.words("unit"),
                interpretation = p.words("interpretation"), flagLabel = p.words("flagLabel"), range = p.words("range"),
                status = ObservationStatus.entries.single { it.key == p.optString("status", "final") },
                statusLabel = p.words("statusLabel"), previousLabel = p.words("previousLabel"), previousValue = p.words("previousValue"),
                meter = if (p.has("meterValue")) MeterReading(
                    p.getDouble("meterValue"), MeterScale(p.getDouble("meterMin"), p.getDouble("meterMax")),
                ) else null,
                meterColor = Color.Magenta,
            )
            "record-list" -> RecordList(
                status = RecordListStatus.entries.single { it.key == p.getString("status") },
                statusLabel = p.getString("statusLabel"), conflictLabel = p.words("conflictLabel"),
            ) {
                for (entry in step.getJSONArray("entries").objects()) {
                    val state = entry.words("state")?.let { key -> RecordEntryState.entries.single { it.key == key } }
                    RecordListItem(entryState = state) { BasicText(entry.getString("text")) }
                }
            }
            "decision-support-card" -> DecisionSupportCard(
                summary = p.getString("summary"), cardId = p.words("cardId"),
                indicator = DecisionSupportIndicator.entries.single { it.key == p.getString("indicator") },
                indicatorLabel = p.getString("indicatorLabel"), sourceLabel = p.getString("sourceLabel"),
                dismissLabel = p.words("dismissLabel"), overrideReasonLabel = p.words("overrideReasonLabel"),
                overrideReasons = p.getJSONArray("overrideReasons").objects().map {
                    OverrideReason(it.getString("code"), it.getString("display"))
                },
                onDismiss = { dismissed.add(it) },
            )
            else -> error("Unsupported component $component")
        }
    }

    private fun checkOutput(context: String, props: JSONObject, expected: JSONObject, unavailableList: Boolean) {
        // Include BasicText under clearAndSetSemantics as well as the descriptions exposed to TalkBack.
        val nodes = rule.onAllNodes(SemanticsMatcher("all") { true }, useUnmergedTree = true).fetchSemanticsNodes()
        val output = nodes.flatMap { node ->
            node.config.getOrNull(SemanticsProperties.Text).orEmpty().map { it.text } +
                node.config.getOrNull(SemanticsProperties.ContentDescription).orEmpty()
        }
        // HC-T6 step 3 is an open parity decision. The existing mobile contract hides the entry while unavailable.
        // Pin that one difference and fail if the shared case changes under it.
        if (unavailableList) {
            assertEquals("unavailable", props.getString("status"))
            assertEquals(listOf("Penicillin"), expected.strings("shows"))
            assertFalse(context, output.any { "Penicillin" in it || "Conflicting record" in it })
            assertTrue(context, props.getString("statusLabel") in output)
        } else {
            for (word in expected.strings("shows")) assertTrue("$context missing $word in $output", output.any { word in it })
        }
        for (word in expected.strings("hides")) assertFalse("$context retained $word in $output", output.any { word in it })

        val absent = expected.strings("absent")
        // A Canvas has no semantics. Check the actual pixels, including the positive control before masking.
        if (props.has("meterValue") || "meter" in absent) {
            val pixels = rule.onRoot().captureToImage().toPixelMap()
            val drawn = (0 until pixels.height).any { y -> (0 until pixels.width).any { x -> pixels[x, y] == Color.Magenta } }
            assertEquals("$context meter", "meter" !in absent, drawn)
        }
        if ("del" in absent || props.has("previousValue")) {
            val struck = rule.runOnIdle {
                val layouts = mutableListOf<TextLayoutResult>()
                for (node in nodes) {
                    val read = node.config.getOrNull(SemanticsActions.GetTextLayoutResult)?.action ?: continue
                    check(read(layouts)) { "$context could not read text layout" }
                }
                layouts.filter { it.layoutInput.style.textDecoration?.contains(TextDecoration.LineThrough) == true }
                    .map { it.layoutInput.text.text }
            }
            val wanted = if ("del" in absent) emptyList() else listOf(props.getString("previousValue"))
            assertEquals("$context struck-through values", wanted, struck)
        }
        // Compose has no HTML data-interpretation attribute. The flag text is checked above.
        val unknown = absent - setOf("meter", "del", "[data-interpretation]")
        check(unknown.isEmpty()) { "Unsupported selectors $unknown" }
    }
}
