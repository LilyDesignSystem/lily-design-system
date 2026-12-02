// The example app's one screen: the searchable catalog, a detail view per component, and the composed example pages beside it;
// system back to return. Edge to edge,
// light or dark with the system, every word from strings.xml.
package io.github.lilydesignsystem.examples

import android.os.Bundle
import androidx.activity.ComponentActivity
import androidx.activity.compose.BackHandler
import androidx.activity.compose.setContent
import androidx.activity.enableEdgeToEdge
import androidx.compose.foundation.background
import androidx.compose.foundation.isSystemInDarkTheme
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.defaultMinSize
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.selection.selectable
import androidx.compose.foundation.selection.selectableGroup
import androidx.compose.foundation.text.BasicText
import androidx.compose.foundation.layout.safeDrawingPadding
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.saveable.rememberSaveable
import androidx.compose.runtime.setValue
import androidx.compose.ui.Modifier
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.semantics.Role
import androidx.compose.ui.unit.dp
import io.github.lilydesignsystem.compose.LilyMinimumTouchTarget
import io.github.lilydesignsystem.compose.examples.ExampleCatalog
import io.github.lilydesignsystem.compose.examples.ScreenCatalog
import io.github.lilydesignsystem.compose.themes.LilyTheme
import io.github.lilydesignsystem.compose.themes.LilyTokens

class CatalogActivity : ComponentActivity() {
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        enableEdgeToEdge()
        setContent {
            val tokens = if (isSystemInDarkTheme()) LilyTokens.dark else LilyTokens.light
            var selected by rememberSaveable { mutableStateOf<String?>(null) }
            // The composed example pages (the web apps' journeys) beside the component catalog: one or the other at a time.
            var pages by rememberSaveable { mutableStateOf(false) }
            BackHandler(enabled = selected != null) { selected = null }
            LilyTheme(tokens) {
                Column(Modifier.fillMaxSize().background(tokens.base100).safeDrawingPadding()) {
                    Row(Modifier.selectableGroup(), horizontalArrangement = Arrangement.spacedBy(16.dp)) {
                        listOf(false to R.string.catalog_title, true to R.string.pages_title).forEach { (isPages, label) ->
                            BasicText(
                                stringResource(label),
                                Modifier
                                    .defaultMinSize(minHeight = LilyMinimumTouchTarget)
                                    .selectable(selected = pages == isPages, role = Role.Tab) {
                                        pages = isPages
                                        selected = null
                                    },
                            )
                        }
                    }
                    if (pages) {
                        ScreenCatalog(
                            title = stringResource(R.string.pages_title),
                            selected = selected,
                            onSelect = { selected = it },
                            modifier = Modifier.fillMaxSize(),
                        )
                    } else {
                        ExampleCatalog(
                            title = stringResource(R.string.catalog_title),
                            searchLabel = stringResource(R.string.catalog_search),
                            selected = selected,
                            onSelect = { selected = it },
                            modifier = Modifier.fillMaxSize(),
                        )
                    }
                }
            }
        }
    }
}
