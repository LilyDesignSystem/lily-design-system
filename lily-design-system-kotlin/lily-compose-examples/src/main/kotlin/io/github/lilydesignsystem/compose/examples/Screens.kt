// The composed example screens: the native form of the web apps' composed pages (tasks.md P53, P54, P59, P61), as in the Swift
// examples. ScreenCatalog lists them, as ExampleCatalog lists the components.
package io.github.lilydesignsystem.compose.examples

import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.selection.selectable
import androidx.compose.foundation.text.BasicText
import androidx.compose.runtime.Composable
import androidx.compose.ui.Modifier
import androidx.compose.ui.semantics.Role
import androidx.compose.ui.semantics.heading
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.unit.dp

/** One composed screen: its route-like slug, its title, a one-line summary and the content. */
public class ExampleScreen(
    public val slug: String,
    public val title: String,
    public val summary: String,
    public val content: @Composable () -> Unit,
)

public object ExampleScreens {
    /** Every composed screen, in the web apps' home-page order (by slug). */
    public val all: List<ExampleScreen> = listOf(
        ExampleScreen("find-patient", "Find a patient", "Search by name or an exact NHS number; two identifiers on every result, nothing opened for you") { FindPatientScreen() },
        ExampleScreen("patient-summary", "Patient summary", "An International Patient Summary: allergies, medicines and problems, never blank") { PatientSummaryScreen() },
    ).sortedBy { it.slug }
}

/**
 * The list of composed screens, or the one chosen. Navigation is the app's: pass [selected] and [onSelect].
 *
 * @param title the list's title, in the app's language.
 */
@Composable
public fun ScreenCatalog(title: String, selected: String?, onSelect: (String?) -> Unit, modifier: Modifier = Modifier) {
    val screen = ExampleScreens.all.firstOrNull { it.slug == selected }
    Column(modifier, verticalArrangement = Arrangement.spacedBy(12.dp)) {
        if (screen != null) {
            BasicText(screen.title, Modifier.semantics { heading() })
            screen.content()
        } else {
            BasicText(title, Modifier.semantics { heading() })
            ExampleScreens.all.forEach { s ->
                Column(Modifier.selectable(selected = false, role = Role.Button) { onSelect(s.slug) }) {
                    BasicText(s.title)
                    BasicText(s.summary)
                }
            }
        }
    }
}
