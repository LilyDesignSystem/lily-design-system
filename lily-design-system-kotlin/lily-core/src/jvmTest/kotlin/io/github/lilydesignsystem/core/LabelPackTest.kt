// Label packs in lily-core (tasks.md P43-T6): a pack is read as it is, and nothing is filled from another language.
package io.github.lilydesignsystem.core

import kotlin.test.Test
import kotlin.test.assertEquals
import kotlin.test.assertFailsWith
import kotlin.test.assertNotNull
import kotlin.test.assertNull

class LabelPackTest {
    @Test
    fun aPackIsReadAsItIs() {
        val welsh = assertNotNull(LabelPack.load("cy-001"))
        assertEquals("cy-001", welsh.locale)
        assertEquals("ltr", welsh.direction)
        assertEquals("Cymraeg", welsh.string("endonym"))
        assertEquals("Welsh", welsh.string("exonyms", "en-001"))
        assertEquals("rtl", assertNotNull(LabelPack.load("ar-001")).direction)
    }

    @Test
    fun everySharedPackIsBundled() {
        val shared = java.io.File("../../shared/label-packs").listFiles { f -> f.name.endsWith(".json") }
        val names = assertNotNull(shared).map { it.name.removeSuffix(".json") }.sorted()
        assertEquals(64, names.size)
        for (locale in names) assertEquals(locale, assertNotNull(LabelPack.load(locale), locale).locale)
    }

    @Test
    fun aMissingKeyOrPackIsNullNeverAnotherLanguage() {
        val welsh = assertNotNull(LabelPack.load("cy-001"))
        assertNull(welsh.string("no-such-section", "no-such-key"))
        assertNull(welsh.string("exonyms")) // an object, not a string
        assertNull(LabelPack.load("xx-001"))
    }

    @Test
    fun aMalformedLocaleThrows() {
        for (bad in listOf("../etc", "CY-001", "")) assertFailsWith<IllegalArgumentException> { LabelPack.load(bad) }
    }
}
