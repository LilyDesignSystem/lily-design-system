// The NHS number input and view (tasks.md P45-T4), read from the semantics tree TalkBack reads. Robolectric runs them on the JVM.
package io.github.lilydesignsystem.compose

import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.setValue
import androidx.compose.ui.semantics.SemanticsProperties
import androidx.compose.ui.test.SemanticsMatcher
import androidx.compose.ui.test.assert
import androidx.compose.ui.test.junit4.createComposeRule
import androidx.compose.ui.test.onNodeWithContentDescription
import androidx.compose.ui.test.performTextInput
import androidx.compose.ui.text.input.KeyboardCapitalization
import androidx.compose.ui.text.input.KeyboardType
import org.junit.Assert.assertEquals
import org.junit.Assert.assertFalse
import org.junit.Rule
import org.junit.Test
import org.junit.runner.RunWith
import org.robolectric.RobolectricTestRunner
import org.robolectric.annotation.Config

@RunWith(RobolectricTestRunner::class)
@Config(sdk = [36])
class IdentifierComposeTest {
    @get:Rule val rule = createComposeRule()

    @Test fun theDigitsKeyboardIsANumberPadWithNothingCorrectedOrCapitalised() {
        val options = IdentifierInputs.digits
        assertEquals(KeyboardType.Number, options.keyboardType)
        assertEquals(KeyboardCapitalization.None, options.capitalization)
        assertFalse(options.autoCorrectEnabled ?: true)
    }

    @Test fun theInputKeepsWhatIsTypedAndCarriesTheAppsError() {
        var value by mutableStateOf("")
        rule.setContent { EnglandNationalHealthServiceNumberInput("NHS number", value, { value = it }, error = "Check the number") }
        rule.onNodeWithContentDescription("NHS number")
            .assert(SemanticsMatcher.expectValue(SemanticsProperties.Error, "Check the number"))
            .performTextInput("943 476 592x")
        rule.waitForIdle()
        // Kept as typed: the input does not validate, strip or reformat.
        assertEquals("943 476 592x", value)
    }

    @Test fun theViewSpeaksEachDigitWithAPauseBetweenGroups() {
        assertEquals("9 4 3, 4 7 6, 5 9 1 9", spokenIdentifier("943 476 5919"))
        assertEquals("NHS number, 9 4 3, 4 7 6, 5 9 1 9", spokenIdentifier(" 943  476 5919 ", "NHS number"))
        rule.setContent { EnglandNationalHealthServiceNumberView("943 476 5919", label = "NHS number") }
        rule.onNodeWithContentDescription("NHS number, 9 4 3, 4 7 6, 5 9 1 9").assertExists()
    }
}
