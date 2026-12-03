// The national identifier inputs and views (tasks.md P45-T4), the Compose twin of the Swift LilyIdentifiers product. An input sets how
// the system treats what is typed, and its KeyboardOptions are a value, so a test can assert them; it never validates. The app calls
// lily-core's validateNhsNumber and shows the reason in its own words. A view speaks the identifier one character at a time, in the
// groups its spaces make. Ported so far: England's NHS number. The rest follow the validators, family by family.
package io.github.lilydesignsystem.compose

import androidx.compose.foundation.layout.defaultMinSize
import androidx.compose.foundation.text.BasicText
import androidx.compose.foundation.text.BasicTextField
import androidx.compose.foundation.text.KeyboardOptions
import androidx.compose.runtime.Composable
import androidx.compose.ui.Modifier
import androidx.compose.ui.semantics.clearAndSetSemantics
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.semantics.error
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.text.input.KeyboardCapitalization
import androidx.compose.ui.text.input.KeyboardType

/** How identifier inputs ask for their text. */
public object IdentifierInputs {
    /**
     * Digits only, for identifiers that are all digits: a number keyboard, and nothing corrected or capitalised. The field sets
     * no autofill content type, so the system is not told to offer or remember it.
     */
    public val digits: KeyboardOptions = KeyboardOptions(
        keyboardType = KeyboardType.Number,
        capitalization = KeyboardCapitalization.None,
        autoCorrectEnabled = false,
    )
}

/**
 * The spoken form of an identifier as written: each character on its own, and a pause (a comma) between the groups its spaces
 * make. "943 476 5919" is spoken "9 4 3, 4 7 6, 5 9 1 9", never "nine hundred and forty-three".
 */
public fun spokenIdentifier(written: String, label: String? = null): String {
    val groups = written.trim().split(Regex("\\s+")).filter { it.isNotEmpty() }
    val spoken = groups.joinToString(", ") { group -> group.toList().joinToString(" ") }
    return if (label.isNullOrEmpty()) spoken else "$label, $spoken"
}

/**
 * The NHS number of England (and of Wales and the Isle of Man, which share the scheme): a text field for ten digits.
 *
 * @param label the field's accessible name ("NHS number").
 * @param value what is typed, kept as typed; validate it with validateNhsNumber.
 * @param error the app's words for what is wrong, set as the field's error semantics.
 */
@Composable
public fun EnglandNationalHealthServiceNumberInput(
    label: String,
    value: String,
    onValueChange: (String) -> Unit,
    modifier: Modifier = Modifier,
    error: String? = null,
) {
    BasicTextField(
        value = value,
        onValueChange = onValueChange,
        singleLine = true,
        textStyle = LocalLilyTextStyles.current.body,
        keyboardOptions = IdentifierInputs.digits,
        modifier = modifier
            .defaultMinSize(minHeight = LilyMinimumTouchTarget)
            .then(LocalLilyDecoration.current.field())
            .semantics {
                contentDescription = label
                if (!error.isNullOrEmpty()) error(error)
            },
    )
}

/**
 * An NHS number shown as given and spoken one digit at a time.
 *
 * @param number the number as the app writes it ("943 476 5919"); its spaces become pauses.
 * @param label spoken first, naming the value ("NHS number").
 */
@Composable
public fun EnglandNationalHealthServiceNumberView(number: String, modifier: Modifier = Modifier, label: String? = null) {
    BasicText(
        number,
        style = LocalLilyTextStyles.current.body,
        modifier = modifier.clearAndSetSemantics { contentDescription = spokenIdentifier(number, label) },
    )
}
