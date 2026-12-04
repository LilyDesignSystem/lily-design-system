// The synthetic patients of the composed example screens, the same list as the web apps' shared/demo-patients.ts (tasks.md
// P53-T1, P59-T1, P59-T3). Every name, date and number is invented; the NHS numbers pass the Modulus 11 check and belong to no
// one. Two pairs are alike on purpose (two Mary Joneses born the same day; Alexandra and Alexander EXAMPLE): only the date of
// birth and the number tell them apart. A screen opens a patient by `key`, an opaque demo record key, never by a health
// identifier.

import Foundation
import LilyCore

/// A coded fact and its words.
public struct DemoCoded: Sendable, Equatable {
    public let value: String
    public let label: String
}

/// A clinical fact is on the record or it is not: a screen shows only what is here, and never fills a gap (P65-T2).
public struct DemoAllergy: Sendable, Equatable {
    public let substance: String
    public let reaction: String
    public let code: String
    public var severity: DemoCoded? = nil
    public var criticality: DemoCoded? = nil
    public var verification: DemoCoded? = nil
    public var updated: String? = nil
}

/// An empty allergy list says nothing by itself, so each record says why it is empty (P59-T1): none known is a clinician's
/// confirmation, not recorded means nobody has asked, and unavailable means the record could not be read.
public enum DemoAllergies: Sendable, Equatable {
    case known(DemoAllergy, [DemoAllergy] = [])
    case noneKnown, notRecorded, unavailable

    public var status: AllergyListStatus {
        switch self {
        case .known: .known
        case .noneKnown: .noneKnown
        case .notRecorded: .notRecorded
        case .unavailable: .unavailable
        }
    }

    public var entries: [DemoAllergy] {
        if case let .known(first, rest) = self { return [first] + rest }
        return []
    }
}

public struct DemoMedicine: Sendable, Equatable {
    public let segments: [MedicationNameSegment]
    public let strength: Double
    public let frequency: String
    public let code: String
    public var form: String? = nil
    public var route: String? = nil
}

public struct DemoPatient: Sendable, Equatable, Identifiable {
    public let key: String
    public let family: String
    public let given: String
    public let born: String
    public let number: String
    public let allergies: DemoAllergies
    public let medicines: [DemoMedicine]
    public let result: String
    public var id: String { key }

    /// The name as a record shows it: `FAMILY, Given`, in the record's own spelling.
    public var name: String { "\(family), \(given)" }
}

public enum DemoPatients {
    public static let all: [DemoPatient] = [
        DemoPatient(
            key: "r7k2", family: "EXAMPLE", given: "Alexandra", born: "1949-02-03", number: "943 476 5919",
            allergies: .known(DemoAllergy(
                substance: "Penicillin", reaction: "Anaphylaxis", code: "SNOMED CT 373270004",
                severity: .init(value: "severe", label: "Severe"), criticality: .init(value: "high", label: "High risk"),
                verification: .init(value: "confirmed", label: "Confirmed"), updated: "Updated 3 Nov 2026")),
            medicines: [
                DemoMedicine(segments: [.init("metformin")], strength: 500, frequency: "twice daily", code: "ATC A10BA02", form: "tablet", route: "oral"),
                DemoMedicine(
                    segments: [.init("hydr"), .init("ALAZINE", tallMan: true)], strength: 25, frequency: "twice daily",
                    code: "ATC C02DB02", form: "tablet", route: "oral"),
                DemoMedicine(segments: [.init("levothyroxine")], strength: 0.05, frequency: "once daily", code: "ATC H03AA01", form: "tablet", route: "oral"),
            ],
            result: "Potassium 4.6 mmol/L, 3 November 2026."),
        DemoPatient(
            key: "q4m9", family: "EXAMPLE", given: "Alexander", born: "1979-02-03", number: "943 476 5870", allergies: .noneKnown,
            medicines: [DemoMedicine(segments: [.init("amlodipine")], strength: 5, frequency: "once daily", code: "ATC C08CA01", form: "tablet", route: "oral")],
            result: "Potassium 3.9 mmol/L, 5 November 2026."),
        DemoPatient(
            key: "t8w3", family: "JONES", given: "Mary", born: "1958-03-04", number: "943 476 5994",
            allergies: .known(DemoAllergy(
                substance: "Latex", reaction: "Rash", code: "SNOMED CT 300916003",
                severity: .init(value: "mild", label: "Mild"), criticality: .init(value: "low", label: "Low risk"),
                verification: .init(value: "unconfirmed", label: "Unconfirmed"), updated: "Updated 18 Sep 2026")),
            medicines: [DemoMedicine(segments: [.init("ramipril")], strength: 5, frequency: "once daily", code: "ATC C09AA05", form: "capsule", route: "oral")],
            result: "Sodium 139 mmol/L, 2 November 2026."),
        DemoPatient(
            key: "h2c6", family: "JONES", given: "Mary", born: "1958-03-04", number: "943 476 5927", allergies: .notRecorded,
            medicines: [DemoMedicine(segments: [.init("atorvastatin")], strength: 20, frequency: "once daily", code: "ATC C10AA05", form: "tablet", route: "oral")],
            result: "Cholesterol 4.1 mmol/L, 30 October 2026."),
        DemoPatient(
            key: "m5p1", family: "JONES", given: "Martin", born: "1949-11-21", number: "943 476 5889", allergies: .unavailable,
            medicines: [DemoMedicine(segments: [.init("omeprazole")], strength: 20, frequency: "once daily", code: "ATC A02BC01", form: "capsule", route: "oral")],
            result: "Haemoglobin 141 g/L, 4 November 2026."),
        DemoPatient(
            key: "c9d4", family: "OKAFOR", given: "Chidi", born: "1990-07-12", number: "943 476 5897",
            allergies: .known(DemoAllergy(
                substance: "Peanut", reaction: "Hives", code: "SNOMED CT 91935009",
                verification: .init(value: "confirmed", label: "Confirmed"))),
            medicines: [DemoMedicine(segments: [.init("salbutamol")], strength: 0.1, frequency: "when needed", code: "ATC R03AC02", form: "inhaler")],
            result: "Peak flow 480 L/min, 1 November 2026."),
        // A Welsh name, spelt as the person spells it (P59-T3): an accented given name and a lower-case patronymic particle.
        DemoPatient(
            key: "w3n8", family: "ap Gruffydd", given: "Si\u{00E2}n", born: "1984-06-15", number: "943 476 5935",
            allergies: .noneKnown,
            medicines: [DemoMedicine(segments: [.init("sertraline")], strength: 50, frequency: "once daily", code: "ATC N06AB06", form: "tablet", route: "oral")],
            result: "Haemoglobin 128 g/L, 28 October 2026."),
    ]

    /// The patient a key names, or nil: an unknown key never falls back to someone else.
    public static func patient(_ key: String?) -> DemoPatient? { all.first { $0.key == key } }

    /// A name as search compares it: one Unicode form, lower case, single spaces; used for the query and the stored name alike.
    public static func searchKey(_ name: String) -> String {
        name.precomposedStringWithCanonicalMapping.lowercased().split(whereSeparator: \.isWhitespace).joined(separator: " ")
    }
}
