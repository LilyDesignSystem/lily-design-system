// Label packs (tasks.md P43-T6): the words a component or app needs in one language, from shared/label-packs, copied into this
// module's JVM resources by bin/sync-shared-modules. A pack is never filled from another language: a locale with no pack gives no
// pack, and a key a pack lacks gives null, so the app decides what to show (spec/label-packs). Most packs are unreviewed machine
// drafts; [reviewed] says so.
package io.github.lilydesignsystem.core

import kotlinx.serialization.json.Json
import kotlinx.serialization.json.JsonElement
import kotlinx.serialization.json.JsonObject
import kotlinx.serialization.json.JsonPrimitive
import kotlinx.serialization.json.booleanOrNull

/** One language's label pack, read from the bundled JSON. */
public class LabelPack private constructor(private val root: JsonObject) {
    /** The pack's locale, such as `cy-001`. */
    public val locale: String = root.text("locale") ?: ""

    /** Whether a native speaker has reviewed it. Most packs are unreviewed drafts. */
    public val reviewed: Boolean = (root["reviewed"] as? JsonPrimitive)?.booleanOrNull ?: false

    /** `ltr` or `rtl`. */
    public val direction: String = root.text("direction") ?: "ltr"

    /**
     * The string at a path of keys, such as `string("data-grid", "sortAscending")`, or null when the pack lacks it or the value
     * there is not a string. Never another language's word.
     */
    public fun string(vararg path: String): String? {
        var node: JsonElement = root
        for (key in path) node = (node as? JsonObject)?.get(key) ?: return null
        val primitive = node as? JsonPrimitive ?: return null
        return if (primitive.isString) primitive.content else null
    }

    public companion object {
        private val NAME = Regex("^[a-z0-9]+(-[a-z0-9]+)*$")

        /**
         * The pack for [locale], or null when there is none. A malformed name (a pack is named by lower-case letters, digits and
         * hyphens, such as `cy-001`) throws [IllegalArgumentException] rather than being guessed at.
         */
        public fun load(locale: String): LabelPack? {
            require(NAME.matches(locale)) { "malformed label pack locale: \"$locale\"" }
            val stream = LabelPack::class.java.getResourceAsStream("/label-packs/$locale.json") ?: return null
            val text = stream.use { it.readBytes().toString(Charsets.UTF_8) }
            return LabelPack(Json.parseToJsonElement(text) as JsonObject)
        }

        private fun JsonObject.text(key: String): String? = (this[key] as? JsonPrimitive)?.takeIf { it.isString }?.content
    }
}
