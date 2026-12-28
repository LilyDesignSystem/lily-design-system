// Label packs (tasks.md P43-T6): the words a component or app needs in one language, from shared/label-packs, copied into this
// package's resources by bin/sync-shared-modules. A pack is never filled from another language: a locale with no pack gives no
// pack, and a key a pack lacks gives nil, so the app decides what to show (spec/label-packs). Most packs are unreviewed machine
// drafts; `reviewed` says so.

import Foundation

/// One language's label pack, read from the bundled JSON.
public struct LabelPack: Sendable {
    /// The pack's locale, such as `cy-001`.
    public let locale: String
    /// Whether a native speaker has reviewed it. Most packs are unreviewed drafts.
    public let reviewed: Bool
    /// `ltr` or `rtl`.
    public let direction: String
    private let root: [String: any Sendable]

    /// The string at a path of keys, such as `string("data-grid", "sortAscending")`, or nil when the pack lacks it or the value
    /// there is not a string (a message with plural forms: use `plural`). Never another language's word.
    public func string(_ path: String...) -> String? { string(at: path) }

    private func string(at path: [String]) -> String? {
        var node: any Sendable = root
        for key in path {
            guard let object = node as? [String: any Sendable], let next = object[key] else { return nil }
            node = next
        }
        return node as? String
    }

    /// The message at a path of keys for `count`: of plural forms (`{"one": …, "other": …}`), the exact `=N`, the language's, then
    /// `other`; a plain string as it is. Nil when the pack lacks it. Placeholders such as `{count}` are left for the app to fill.
    public func plural(_ count: Int, _ path: String...) -> String? {
        string(at: path) ?? string(at: path + ["=\(count)"]) ?? string(at: path + [pluralCategory(count)])
            ?? string(at: path + ["other"])
    }

    /// The pack carries its language's plural rules: 201 digits, the category of 0 to 199 and of a million (shared/label-pack.ts).
    private func pluralCategory(_ count: Int) -> String {
        let table = Array((root["pluralCategories"] as? String ?? "").utf8)
        guard table.count == 201, count >= 0 else { return "other" }
        let at = count > 0 && count % 1_000_000 == 0 ? 200 : count < 200 ? count : 100 + count % 100
        let categories = ["zero", "one", "two", "few", "many", "other"]
        let digit = Int(table[at]) - 48
        return categories.indices.contains(digit) ? categories[digit] : "other"
    }

    /// A malformed locale name: a pack is named by lower-case letters, digits and hyphens, such as `pt-br` or `cy-001`.
    public struct MalformedLocale: Error, Equatable {
        public let locale: String
    }

    /// The pack for `locale`, or nil when there is none. A malformed name throws rather than being guessed at.
    public static func load(_ locale: String) throws -> LabelPack? {
        guard locale.range(of: "^[a-z0-9]+(-[a-z0-9]+)*$", options: .regularExpression) != nil else {
            throw MalformedLocale(locale: locale)
        }
        guard let url = Bundle.module.url(forResource: locale, withExtension: "json", subdirectory: "LabelPacks"),
              let data = try? Data(contentsOf: url),
              let object = try? JSONSerialization.jsonObject(with: data) as? [String: Any]
        else { return nil }
        return decoded(object, for: locale)
    }

    /// A pack from its parsed JSON. A field a pack lacks takes the value that claims least: the locale asked for, not
    /// reviewed, left to right, and no words.
    static func decoded(_ object: [String: Any], for locale: String) -> LabelPack {
        LabelPack(
            locale: object["locale"] as? String ?? locale,
            reviewed: object["reviewed"] as? Bool ?? false,
            direction: object["direction"] as? String ?? "ltr",
            root: object.mapValues(sendable)
        )
    }

    /// The locales with a bundled pack, sorted.
    public static var locales: [String] {
        // The packs are in the package's resources: without them the build is broken, not empty. The folder is listed
        // directly because Linux's Foundation does not have Bundle's urls(forResourcesWithExtension:subdirectory:).
        let folder = Bundle.module.resourceURL!.appendingPathComponent("LabelPacks")
        return try! FileManager.default.contentsOfDirectory(atPath: folder.path)
            .filter { $0.hasSuffix(".json") }
            .map { String($0.dropLast(".json".count)) }
            .sorted()
    }
}

/// JSONSerialization's values, made Sendable: dictionaries, arrays, strings, numbers and booleans.
private func sendable(_ value: Any) -> any Sendable {
    switch value {
    case let object as [String: Any]: return object.mapValues(sendable)
    case let array as [Any]: return array.map(sendable)
    case let string as String: return string
    case let number as NSNumber: return number.doubleValue
    default: return String(describing: value)
    }
}
