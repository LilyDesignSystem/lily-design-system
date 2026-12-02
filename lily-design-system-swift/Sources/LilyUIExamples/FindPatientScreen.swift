// The find a patient screen, the native form of the web apps' /find-patient (tasks.md P30-T4, spec/lessons/openemr item 4): a
// search of several fields; each result shows two identifiers; no results is said in words; a single match is never opened by
// itself; possible duplicates are shown side by side, never merged. Names are folded the same way as the query (P59-T3); an
// exact NHS number is checked before any search (P59-T2); the results say what was searched (P53-T11). ScreensTests checks it.

import Foundation
import LilyUI
import Observation
import SwiftUI

/// Why an NHS number is not valid, as the web apps' shared validator says it. The example carries its own check: LilyCore has
/// no national identifiers (they are their own packages), and the screen needs only this one.
public enum NhsNumberProblem: String, Sendable, Equatable {
    case empty, characters, length, checksum

    /// The reason in the app's words.
    public var words: String {
        switch self {
        case .empty: "Enter an NHS number"
        case .characters: "An NHS number has numbers only, with spaces if you like"
        case .length: "An NHS number is 10 digits long"
        case .checksum: "This is not a valid NHS number. Check each digit and try again"
        }
    }

    /// The problem with `typed`, or nil when it is a valid NHS number: ten digits, spaces allowed, Modulus 11 check digit.
    public static func of(_ typed: String) -> NhsNumberProblem? {
        let trimmed = typed.trimmingCharacters(in: .whitespaces)
        if trimmed.isEmpty { return .empty }
        let digits = trimmed.filter { $0 != " " }
        guard digits.allSatisfy(\.isASCII), digits.allSatisfy(\.isNumber) else { return .characters }
        guard digits.count == 10 else { return .length }
        let values = digits.compactMap(\.wholeNumberValue)
        let sum = zip(values.prefix(9), (2...10).reversed()).reduce(0) { $0 + $1.0 * $1.1 }
        let check = 11 - sum % 11
        let expected = check == 11 ? 0 : check
        return expected == 10 || expected != values[9] ? .checksum : nil
    }
}

@MainActor @Observable public final class FindPatientModel {
    public var family = ""
    public var given = ""
    public var nhsNumber = ""
    public private(set) var nhsProblem: NhsNumberProblem?
    public private(set) var results: [DemoPatient]?

    public init() {}

    /// A name search: the query and the stored names are folded the same way, and the results show the stored spelling.
    public func search() {
        let f = DemoPatients.searchKey(family)
        let g = DemoPatients.searchKey(given)
        results = DemoPatients.all.filter {
            (f.isEmpty || DemoPatients.searchKey($0.family).hasPrefix(f))
                && (g.isEmpty || DemoPatients.searchKey($0.given).hasPrefix(g))
        }
    }

    /// An exact NHS number: checked before any search, kept as typed when it fails, and matched on its digits alone.
    public func searchNumber() {
        if let problem = NhsNumberProblem.of(nhsNumber) {
            nhsProblem = problem
            results = nil
            return
        }
        nhsProblem = nil
        let digits = nhsNumber.filter { $0 != " " }
        results = DemoPatients.all.filter { $0.number.filter { $0 != " " } == digits }
    }

    public var heading: String {
        switch results?.count ?? 0 {
        case 0: "No patients match"
        case 1: "1 patient matches"
        case let n: "\(n) patients match"
        }
    }

    /// Records with the same name and birth date may be one person: shown side by side, marked, never merged.
    public func isPossibleDuplicate(_ p: DemoPatient) -> Bool {
        (results ?? []).filter { $0.family == p.family && $0.given == p.given && $0.born == p.born }.count > 1
    }
}

public struct FindPatientScreen: View {
    @State private var model = FindPatientModel()
    @AccessibilityFocusState private var resultsFocused: Bool
    @FocusState private var nhsFocused: Bool
    public init() {}

    public var body: some View {
        List {
            Section {
                Text(
                    "Search by name, or by an exact NHS number. Every result shows a date of birth and an NHS number, a single match is never opened for you, and records that may be the same person are shown side by side."
                )
                TextField("Family name", text: $model.family)
                TextField("Given name", text: $model.given)
                Button("Search") {
                    model.search()
                    resultsFocused = true
                }
            }
            Section {
                Field(label: "NHS number", error: model.nhsProblem?.words) {
                    TextField("", text: $model.nhsNumber).numericKeyboard().focused($nhsFocused)
                }
                Button("Find by NHS number") {
                    model.searchNumber()
                    if model.nhsProblem != nil { nhsFocused = true } else { resultsFocused = true }
                }
            }
            if let results = model.results {
                Section {
                    Text("Searched: this example's invented patients only, not a national or local register.")
                    if results.isEmpty { Text("Check the spelling, or search with fewer details.") }
                    ForEach(results) { p in
                        // Each result opens the summary of the person it names (P53-T1); a single match still waits for this choice.
                        NavigationLink {
                            PatientSummaryScreen(model: PatientSummaryModel(patient: p))
                        } label: {
                            VStack(alignment: .leading, spacing: 4) {
                                Text(verbatim: p.name).font(.headline)
                                if model.isPossibleDuplicate(p) { Text("Possible duplicate record").bold() }
                                Text(verbatim: "Born \(PatientSummaryModel.born(p.born)), NHS number \(p.number)")
                            }
                        }
                        .accessibilityLabel(
                            Text(verbatim: "Open record for \(p.given) \(p.family), \(PatientSummaryModel.born(p.born)), NHS number \(p.number)"))
                    }
                } header: {
                    Text(verbatim: model.heading).accessibilityAddTraits(.isHeader).accessibilityFocused($resultsFocused)
                }
            }
        }
        .navigationTitle("Find a patient")
    }
}

extension View {
    /// The number pad where there is one (iOS); elsewhere the view as it is.
    @ViewBuilder func numericKeyboard() -> some View {
        #if os(iOS)
            keyboardType(.numberPad)
        #else
            self
        #endif
    }
}
