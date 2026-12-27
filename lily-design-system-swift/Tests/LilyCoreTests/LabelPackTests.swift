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

    // What a pack lacks is never made up: no bundled pack is like these, so they are written here.
    @Test func aPackThatLacksFieldsClaimsTheLeast() {
        let pack = LabelPack.decoded([:], for: "xx-001")
        #expect(pack.locale == "xx-001" && !pack.reviewed && pack.direction == "ltr")
        #expect(pack.string("data-grid", "sortAscending") == nil)
        #expect(pack.plural(1, "data-grid", "rows") == nil)
    }

    @Test func pluralFormsFollowThePacksOwnTable() {
        let forms: [String: Any] = ["rows": ["one": "one", "many": "many", "other": "other"], "list": ["a"], "gap": NSNull()]
        // Every count is "one" (1) here but a million, at index 200, which is "many" (4).
        let pack = LabelPack.decoded(forms.merging(["pluralCategories": String(repeating: "1", count: 200) + "4"]) { $1 }, for: "xx-001")
        #expect(pack.plural(7, "rows") == "one")
        #expect(pack.plural(1_000_000, "rows") == "many")
        #expect(pack.plural(-1, "rows") == "other")
        #expect(pack.string("list") == nil && pack.string("gap") != "")
        // A table that names no category, or no table, gives "other".
        let unknown = LabelPack.decoded(forms.merging(["pluralCategories": String(repeating: "9", count: 201)]) { $1 }, for: "xx-001")
        #expect(unknown.plural(1, "rows") == "other")
        #expect(LabelPack.decoded(forms, for: "xx-001").plural(1, "rows") == "other")
    }
}
