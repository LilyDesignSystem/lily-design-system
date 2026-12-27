// NestNav, NestList, NestListItem, NestButton and NestBackButton (components/nest-nav and its parts): one level of a
// hierarchy shown at a time, with a way back. The same contract as the web catalogs' shared controller (shared/nest-nav.ts):
// only the deepest open level is shown, the rows on the way to it are not, and focus moves only after a press: into the
// opened level (its back button), or back to the button that opened it. A change of `path` from outside moves no focus. A
// path naming a row that is not there shows the deepest level that is, and is kept: the row may arrive later.
//
// Lily has no words, Back handling, history or animation here: the app names the levels and the back buttons, puts the
// navigation in a sheet or a drawer if it wants one, handles the system Back (BackHandler) if Back should go up a level,
// and can animate on a change of `path`. A row that opens a level has a `value`, its name in the path. Put a
// NestBackButton first in every level below the top: focus goes to it when the level opens.
package io.github.lilydesignsystem.compose

import androidx.compose.foundation.clickable
import androidx.compose.foundation.focusable
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.defaultMinSize
import androidx.compose.foundation.text.BasicText
import androidx.compose.runtime.Composable
import androidx.compose.runtime.CompositionLocalProvider
import androidx.compose.runtime.DisposableEffect
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateMapOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.runtime.staticCompositionLocalOf
import androidx.compose.ui.Modifier
import androidx.compose.ui.focus.FocusRequester
import androidx.compose.ui.focus.focusRequester
import androidx.compose.ui.semantics.Role
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.semantics.isTraversalGroup
import androidx.compose.ui.semantics.semantics

/** Where a row of a nest level stands against the open path. */
public enum class NestRowState {
    /** Its level is the one shown. */
    Shown,

    /** It holds the next open level: only that level is drawn, not the row's own button or words. */
    OnTheWay,

    /** Another row holds the next open level, or the row's level is not open. */
    Hidden,
}

/** Keep ordinary keys stable. Escape both control characters and distinguish an empty row from the root. */
private val NEST_SEPARATOR: String = Char(31).toString()

private fun nestKey(level: List<String>): String = level.joinToString(NEST_SEPARATOR) { value ->
    if (value.isEmpty()) "\u001e0" else value.replace("\u001e", "\u001ee").replace(NEST_SEPARATOR, "\u001es")
}

/** The path to show: the longest start of [path] whose rows exist, each named by the values from the top down to it. */
public fun LilySemantics.nestShownPath(path: List<String>, known: Set<List<String>>): List<String> {
    val shown = mutableListOf<String>()
    for (value in path) {
        if (shown + value !in known) break
        shown += value
    }
    return shown
}

/** A row's state: [level] names its level (the values from the top down to it), [value] the row, [path] the shown path. */
public fun LilySemantics.nestRowState(level: List<String>, value: String?, path: List<String>): NestRowState = when {
    path == level -> NestRowState.Shown
    value != null && path.size > level.size && path.subList(0, level.size) == level && path[level.size] == value ->
        NestRowState.OnTheWay
    else -> NestRowState.Hidden
}

/** Whether a level is open: shown, or on the way to the one shown. */
public fun LilySemantics.nestLevelOpen(level: List<String>, path: List<String>): Boolean =
    path.size >= level.size && path.subList(0, level.size) == level

/** The focus key of a level's back button, which takes focus when the level opens. */
public fun LilySemantics.nestBackFocus(level: List<String>): String = "back" + NEST_SEPARATOR + nestKey(level)

/** The focus key of the button that opens a level, which takes focus when the person goes back from it. */
public fun LilySemantics.nestOpenFocus(level: List<String>): String = "open" + NEST_SEPARATOR + nestKey(level)

/** Each press creates a new request. Re-entering a level from the app must not replay it. */
internal class NestFocus(private val key: String) {
    private var pending = true

    fun take(target: String): Boolean {
        if (!pending || target != key) return false
        pending = false
        return true
    }
}

/** What a nest part needs from its NestNav: the shown path, its level, its row, and a way to change the path. */
internal data class NestContext(
    val path: List<String> = emptyList(),
    val level: List<String> = emptyList(),
    val row: List<String>? = null,
    val focus: NestFocus? = null,
    val known: MutableMap<List<String>, Int>? = null,
    val go: (path: List<String>, focus: String) -> Unit = { _, _ -> },
)

internal val LocalNest = staticCompositionLocalOf { NestContext() }

/**
 * @param label names the navigation as a group, in the app's language.
 * @param path the open rows' values, top level first; the app's to read and set. Setting it moves no focus.
 * @param onPathChange called when a button asks for another path.
 * @param content the top-level [NestList].
 */
@Composable
public fun NestNav(
    label: String,
    path: List<String>,
    onPathChange: (List<String>) -> Unit,
    modifier: Modifier = Modifier,
    content: @Composable () -> Unit,
) {
    // How many rows name each path: a row counts while it is composed, hidden or not.
    val known = remember { mutableStateMapOf<List<String>, Int>() }
    var focus by remember { mutableStateOf<NestFocus?>(null) }
    val shown = LilySemantics.nestShownPath(path, known.keys)
    Column(modifier = modifier.semantics { isTraversalGroup = true; contentDescription = label }) {
        CompositionLocalProvider(
            LocalNest provides NestContext(
                path = shown,
                focus = focus,
                known = known,
                go = { next, key ->
                    focus = NestFocus(key)
                    onPathChange(next)
                },
            ),
        ) { content() }
    }
}

/**
 * One level of a [NestNav].
 *
 * @param label names this level, in the app's language; optional for the top level.
 * @param content the rows: [NestListItem]s.
 */
@Composable
public fun NestList(
    modifier: Modifier = Modifier,
    label: String? = null,
    content: @Composable () -> Unit,
) {
    val nest = LocalNest.current
    val level = nest.row ?: emptyList()
    if (!LilySemantics.nestLevelOpen(level, nest.path)) return
    val shown = nest.path == level
    Column(
        modifier = modifier.semantics {
            if (shown && label != null) {
                isTraversalGroup = true
                contentDescription = label
            }
        },
    ) {
        CompositionLocalProvider(LocalNest provides nest.copy(level = level, row = null)) { content() }
    }
}

/**
 * One row of a [NestList]: a link, a [NestBackButton], or a [NestButton] and the [NestList] it opens.
 *
 * @param value the row's name in the path. Required for a row that opens a level.
 */
@Composable
public fun NestListItem(
    modifier: Modifier = Modifier,
    value: String? = null,
    content: @Composable () -> Unit,
) {
    val nest = LocalNest.current
    val row = value?.let { nest.level + it }
    val known = nest.known
    if (row != null && known != null) {
        // Known while composed, hidden or not, so a path through it can be shown.
        DisposableEffect(row, known) {
            known[row] = (known[row] ?: 0) + 1
            onDispose {
                val left = (known[row] ?: 1) - 1
                if (left > 0) known[row] = left else known.remove(row)
            }
        }
    }
    if (LilySemantics.nestRowState(nest.level, value, nest.path) == NestRowState.Hidden) return
    Column(modifier = modifier) {
        CompositionLocalProvider(LocalNest provides nest.copy(row = row)) { content() }
    }
}

/** Takes focus when a press asks for [key]. */
@Composable
private fun nestFocus(key: String, focus: NestFocus?): Modifier {
    val requester = remember { FocusRequester() }
    LaunchedEffect(focus, key) {
        if (focus?.take(key) == true) requester.requestFocus()
    }
    // focusable(): a clickable takes no focus in touch mode, and the press that moves focus is usually a touch.
    return Modifier.focusRequester(requester).focusable()
}

/**
 * Opens the [NestList] in its row. Drawn only while its row's level is the one shown.
 *
 * @param label the button's words, which name the level it opens.
 */
@Composable
public fun NestButton(label: String, modifier: Modifier = Modifier) {
    val nest = LocalNest.current
    val row = nest.row ?: return
    if (nest.path != nest.level) return
    Box(
        modifier = modifier
            .then(nestFocus(LilySemantics.nestOpenFocus(row), nest.focus))
            .defaultMinSize(minHeight = LilyMinimumTouchTarget, minWidth = LilyMinimumTouchTarget)
            .clickable(role = Role.Button) { nest.go(row, LilySemantics.nestBackFocus(row)) },
    ) { BasicText(label) }
}

/**
 * Goes one level up. Shown in its level when that level is the one shown; never in the top level.
 *
 * @param text the visible words.
 * @param label the spoken name, when the visible words do not say where it goes ("Back to all services").
 */
@Composable
public fun NestBackButton(text: String, modifier: Modifier = Modifier, label: String? = null) {
    val nest = LocalNest.current
    if (nest.level.isEmpty() || nest.path != nest.level) return
    Box(
        modifier = modifier
            .then(nestFocus(LilySemantics.nestBackFocus(nest.level), nest.focus))
            .defaultMinSize(minHeight = LilyMinimumTouchTarget, minWidth = LilyMinimumTouchTarget)
            .clickable(role = Role.Button) { nest.go(nest.level.dropLast(1), LilySemantics.nestOpenFocus(nest.level)) }
            .semantics { if (label != null) contentDescription = label },
    ) { BasicText(text) }
}
