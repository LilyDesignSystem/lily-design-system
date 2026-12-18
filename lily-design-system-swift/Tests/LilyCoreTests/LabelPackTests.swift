import Foundation
import Testing
@testable import LilyCore

// Label packs in LilyCore (tasks.md P43-T6): every shared pack is bundled, a pack is read as it is, and nothing is filled from
// another language.
struct LabelPackTests {
    @Test func everySharedPackIsBundled() throws {
        #expect(LabelPack.locales.count == 64)
        #expect(LabelPack.locales.contains("cy-001"))
        #expect(LabelPack.locales.contains("en-001"))
    }

    @Test func aPackIsReadAsItIs() throws {
        let welsh = try #require(try LabelPack.load("cy-001"))
        #expect(welsh.locale == "cy-001")
        #expect(welsh.direction == "ltr")
        #expect(welsh.string("endonym") == "Cymraeg")
        #expect(welsh.string("exonyms", "en-001") == "Welsh")
        let arabic = try #require(try LabelPack.load("ar-001"))
        #expect(arabic.direction == "rtl")
    }

    @Test func aCountTakesItsPluralForm() throws {
        let english = try #require(try LabelPack.load("en-001"))
        #expect(english.plural(1, "common", "copyAnnouncement") == "Copied {count} row")
        #expect(english.plural(0, "common", "copyAnnouncement") == "Copied {count} rows")
        #expect(english.plural(1, "kanban-board", "cardCount") == "Cards: {count}") // a plain string
        #expect(english.string("common", "copyAnnouncement") == nil)
        #expect(english.plural(1, "common", "no-such-key") == nil)
        let welsh = try #require(try LabelPack.load("cy-001"))
        let nouns = [1, 2, 3, 4, 6, 202].map { welsh.plural($0, "kanban-board", "laneCount")?.split(separator: " ").last }
        #expect(nouns == ["cerdyn", "gerdyn", "cherdyn", "cerdyn", "cherdyn", "cerdyn"])
    }

    @Test func aMissingKeyOrPackIsNilNeverAnotherLanguage() throws {
        let welsh = try #require(try LabelPack.load("cy-001"))
        #expect(welsh.string("no-such-section", "no-such-key") == nil)
        #expect(welsh.string("exonyms") == nil) // an object, not a string
        #expect(try LabelPack.load("xx-001") == nil)
    }

    @Test func aMalformedLocaleThrows() {
        #expect(throws: LabelPack.MalformedLocale(locale: "../etc")) { try LabelPack.load("../etc") }
        #expect(throws: LabelPack.MalformedLocale(locale: "CY-001")) { try LabelPack.load("CY-001") }
        #expect(throws: LabelPack.MalformedLocale(locale: "")) { try LabelPack.load("") }
    }
}
