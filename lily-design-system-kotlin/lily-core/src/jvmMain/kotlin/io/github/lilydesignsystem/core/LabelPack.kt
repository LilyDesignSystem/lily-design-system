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
     * there is not a string (a message with plural forms: use [plural]). Never another language's word.
     */
    public fun string(vararg path: String): String? {
        var node: JsonElement = root
        for (key in path) node = (node as? JsonObject)?.get(key) ?: return null
        val primitive = node as? JsonPrimitive ?: return null
        return if (primitive.isString) primitive.content else null
    }

    /**
     * The message at a path of keys for [count]: of plural forms (`{"one": …, "other": …}`), the exact `=N`, the language's, then
     * `other`; a plain string as it is. Null when the pack lacks it. Placeholders such as `{count}` are left for the app to fill.
     */
    public fun plural(count: Int, vararg path: String): String? =
        string(*path) ?: string(*path, "=$count") ?: string(*path, pluralCategory(count)) ?: string(*path, "other")

    // The pack carries its language's plural rules: 201 digits, the category of 0 to 199 and of a million (shared/label-pack.ts).
    private fun pluralCategory(count: Int): String {
        val table = root.text("pluralCategories")
        if (table == null || table.length != 201 || count < 0) return "other"
        val at = if (count > 0 && count % 1_000_000 == 0) 200 else if (count < 200) count else 100 + count % 100
        return CATEGORIES.getOrElse(table[at] - '0') { "other" }
    }

    public companion object {
        private val CATEGORIES = listOf("zero", "one", "two", "few", "many", "other")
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
