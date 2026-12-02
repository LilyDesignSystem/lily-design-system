// Two population screens over Coverage.swift, the native forms of the web apps' /immunization-coverage (tasks.md P53-T4) and
// /fieldwork (P54-T5). Zero reported, a missing report, a zero denominator and a suppressed cell are four different things, said in
// words; a suppressed district has no numbers anywhere; a named follow-up list is shown only to a role allowed to see that
// district; a fieldwork report counts only what the office has received. ScreensTests checks the models.

import Charts
import Observation
import SwiftUI

// MARK: - Immunization coverage

@MainActor @Observable public final class ImmunizationCoverageModel {
    public enum Role: String, CaseIterable, Sendable { case analyst = "Regional analyst", north = "North district nurse" }
    public let cells = Coverage.rawReports.map(Coverage.publish)
    public var role: Role = .analyst
    public var selected: String?

    /// Invented follow-up lists, by district; only a role allowed to see a district gets its names.
    static let followUp = [
        "North": ["Child A (invented), due MMR dose 1", "Child B (invented), due DTP dose 3"],
        "East": ["Child C (invented), due MMR dose 2"],
    ]

    public init() {}

    public var total: CoverageTotal { Coverage.total(cells) }

    /// What a cell says, in words, in the list, the chart's description and the drill-down alike.
    nonisolated public static func words(_ cell: CoverageCell) -> String {
        switch cell {
        case let .coverage(_, n, d, percent):
            "\(Coverage.percent(percent)) (\(n) of \(d.value)\(d.estimated ? ", estimated" : ""))"
        case .zeroDenominator: "Not calculated: no children in the target group"
        case .missing: "No report received"
        case .suppressed: "Suppressed: fewer than \(Coverage.suppressBelow) children"
        }
    }

    /// The drill-down's follow-up section, in words or as names.
    public func followUp(for cell: CoverageCell) -> Result<[String], FollowUpHidden> {
        if case .suppressed = cell { return .failure(.suppressed) }
        let allowed = role == .north ? ["North"] : []
        guard allowed.contains(cell.district) else { return .failure(.notAllowed(cell.district)) }
        return .success(Self.followUp[cell.district] ?? [])
    }

    public enum FollowUpHidden: Error, Equatable {
        case suppressed, notAllowed(String)
        public var words: String {
            switch self {
            case .suppressed: "Not shown: the figures for this district are suppressed."
            case let .notAllowed(d): "Your role cannot see named follow-up lists for \(d)."
            }
        }
    }
}

public struct ImmunizationCoverageScreen: View {
    @State private var model = ImmunizationCoverageModel()
    public init() {}

    public var body: some View {
        List {
            Section("About this indicator") {
                Text("Definition: children aged 12 to 23 months who have had MMR dose 1, divided by all children aged 12 to 23 months")
                Text("Source: district immunization registers (invented). Period: 1 July to 30 September 2026. Geography: six districts of an invented region.")
                Text("Completeness: 5 of 6 districts reported. Last update: 28 November 2026.")
            }
            Section("MMR dose 1 coverage by district") {
                Chart(model.cells, id: \.district) { cell in
                    if case let .coverage(district, _, _, percent) = cell {
                        BarMark(x: .value("Coverage", percent * 100), y: .value("District", district))
                    }
                }
                .chartXScale(domain: 0...100)
                .frame(height: 200)
                .accessibilityLabel(
                    Text(verbatim: "MMR dose 1 coverage by district: " + model.cells.map { "\($0.district) \(ImmunizationCoverageModel.words($0))" }.joined(separator: "; ")))
                ForEach(model.cells, id: \.district) { cell in
                    Button {
                        model.selected = cell.district
                    } label: {
                        VStack(alignment: .leading) {
                            Text(verbatim: cell.district).font(.headline)
                            Text(verbatim: ImmunizationCoverageModel.words(cell))
                            if case let .coverage(_, _, d, _) = cell, let source = d.estimateSource {
                                Text(verbatim: "Estimated: \(source)")
                            }
                        }
                    }
                    .accessibilityHint(Text(verbatim: "Details for \(cell.district)"))
                }
                let t = model.total
                Text(verbatim: "Total of districts with a figure: \(t.numerator) of \(t.denominator)\(t.estimated ? ", includes an estimate" : ""), \(t.percent.map(Coverage.percent) ?? "not calculated"). Leaves out \(t.excluded.joined(separator: ", ")).")
                ShareLink("Share the table as CSV", item: Coverage.csv(model.cells))
            }
            Section {
                Picker("Viewing as", selection: $model.role) {
                    ForEach(ImmunizationCoverageModel.Role.allCases, id: \.self) { Text($0.rawValue).tag($0) }
                }
            }
            if let district = model.selected, let cell = model.cells.first(where: { $0.district == district }) {
                Section {
                    Text(verbatim: ImmunizationCoverageModel.words(cell))
                    switch model.followUp(for: cell) {
                    case let .success(names) where names.isEmpty: Text("No children to follow up.")
                    case let .success(names): ForEach(names, id: \.self) { Text(verbatim: $0) }
                    case let .failure(hidden): Text(verbatim: hidden.words)
                    }
                } header: {
                    Text(verbatim: district).accessibilityAddTraits(.isHeader)
                }
            }
        }
        .navigationTitle("Immunization coverage")
    }
}

// MARK: - Fieldwork

public struct FieldInterview: Sendable, Equatable, Identifiable {
    public enum State: String, Sendable { case draft, finalized, received, returned }
    public let id: String
    public let household: String
    public let state: State
    public let at: String
    public let note: String?

    public var stateWords: String {
        switch state {
        case .draft: "Draft, not finished"
        case .finalized: "Finalized on this device, not yet received"
        case .received: "Received by the district office"
        case .returned: "Returned for correction"
        }
    }
}

@MainActor @Observable public final class FieldworkModel {
    public static let queue: [FieldInterview] =
        (0..<10).map { i in
            FieldInterview(id: "H-\(101 + i)", household: "Household \(101 + i) (invented)", state: .finalized, at: "1 Dec, \(9 + i / 2):\(i % 2 == 1 ? "30" : "05")", note: nil)
        } + [
            FieldInterview(id: "H-111", household: "Household 111 (invented)", state: .draft, at: "1 Dec, 14:20", note: nil),
            FieldInterview(id: "H-087", household: "Household 87 (invented)", state: .returned, at: "30 Nov, 16:45", note: "Age of the youngest child is missing"),
            FieldInterview(id: "H-086", household: "Household 86 (invented)", state: .received, at: "28 Nov, 17:05", note: nil),
        ]
    /// North's census revision, applied on request.
    public var revised = false

    public init() {}

    /// The office's figures: households with a bed net, of all households. Only what the office received is counted.
    public var cells: [CoverageCell] {
        [
            RawReport("North", numerator: 80, denominator: revised ? Denominator(125, revised: "20 November 2026") : Denominator(100)),
            RawReport("East", numerator: 0, denominator: Denominator(60)),
            RawReport(missing: "South"),
        ].map(Coverage.publish)
    }

    nonisolated public static func words(_ cell: CoverageCell) -> String {
        switch cell {
        case let .coverage(_, _, _, percent): Coverage.percent(percent)
        case .missing: "Unavailable: no report received"
        case .zeroDenominator: "Not calculated: no households"
        case .suppressed: "Suppressed"
        }
    }
}

public struct FieldworkScreen: View {
    @State private var model = FieldworkModel()
    public init() {}

    public var body: some View {
        List {
            Section("Your interviews") {
                Text("On this device, offline since 28 Nov, 17:05.")
                ForEach(FieldworkModel.queue) { q in
                    Text(verbatim: "\(q.household): \(q.stateWords)\(q.note.map { ": \($0)" } ?? ""), \(q.at)")
                }
            }
            Section("District report") {
                Text("Households with a bed net, of all households, in three districts of an invented region, November 2026. Source: interviews received by the district office (invented). Last synchronization 28 Nov, 17:05; interviews finalized since then are not counted.")
                Toggle("Apply North's census revision (125 households)", isOn: $model.revised)
                ForEach(model.cells, id: \.district) { cell in
                    if case let .coverage(district, n, d, _) = cell {
                        Text(verbatim: "\(district): \(n) of \(d.value)\(d.revised.map { ", revised \($0)" } ?? ""), \(FieldworkModel.words(cell))")
                    } else {
                        Text(verbatim: "\(cell.district): \(FieldworkModel.words(cell))")
                    }
                }
            }
        }
        .navigationTitle("Fieldwork")
    }
}
