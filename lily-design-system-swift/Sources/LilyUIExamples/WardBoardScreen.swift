// The ward board screen, the native form of the web apps' /ward-board (spec/healthcare-ui item 9, P27-T9): every bed's state in
// words, not colour, and changes summarised in one line rather than announced bed by bed; the list names its scope (P53-T11). A
// historical snapshot (P61-T2) is an earlier, read-only copy of the board with its ward, date and time: its own frozen data, with
// no cleaning action. ScreensTests checks it.

import LilyUI
import Observation
import SwiftUI

public struct WardBed: Sendable, Equatable, Identifiable {
    public enum State: String, Sendable { case occupied, free, cleaning }
    public let bed: String
    public var state: State
    public let patient: String
    public var score: Int?
    public var band: String?
    public var id: String { bed }

    public var stateWords: String {
        switch state {
        case .occupied: "Occupied"
        case .free: "Free"
        case .cleaning: "Being cleaned"
        }
    }
}

@MainActor @Observable public final class WardBoardModel {
    public private(set) var beds: [WardBed] = [
        WardBed(bed: "Bed 1", state: .occupied, patient: "JONES, Mary", score: 1, band: "low"),
        WardBed(bed: "Bed 2", state: .occupied, patient: "OKAFOR, Chidi", score: 6, band: "medium"),
        WardBed(bed: "Bed 3", state: .cleaning, patient: ""),
        WardBed(bed: "Bed 4", state: .free, patient: ""),
    ]
    public var showingSnapshot = false

    /// Invented, and a constant: nothing on the current board can change it.
    public static let snapshot: [WardBed] = [
        WardBed(bed: "Bed 1", state: .occupied, patient: "JONES, Mary", score: 2, band: "low"),
        WardBed(bed: "Bed 2", state: .occupied, patient: "OKAFOR, Chidi", score: 3, band: "low"),
        WardBed(bed: "Bed 3", state: .cleaning, patient: ""),
        WardBed(bed: "Bed 4", state: .occupied, patient: "EXAMPLE, Alexander", score: 0, band: "low"),
    ]
    public static let snapshotHeading = "Ward 7 as it was at 14 November 2026, 06:00"

    public init() {}

    nonisolated public static func summarise(_ beds: [WardBed]) -> String {
        "\(beds.filter { $0.state == .free }.count) free, \(beds.filter { $0.state == .cleaning }.count) being cleaned, of \(beds.count) beds"
    }

    public var summary: String { Self.summarise(beds) }

    public func finishCleaning() {
        beds = beds.map { bed in
            var bed = bed
            if bed.state == .cleaning { bed.state = .free }
            return bed
        }
    }
}

public struct WardBoardScreen: View {
    @State private var model = WardBoardModel()
    @AccessibilityFocusState private var snapshotFocused: Bool
    @AccessibilityFocusState private var openerFocused: Bool

    public init() {}

    public var body: some View {
        List {
            if model.showingSnapshot {
                Section {
                    Text("A snapshot: read-only, and not the current state of the ward.")
                    Text(verbatim: WardBoardModel.summarise(WardBoardModel.snapshot))
                    beds(WardBoardModel.snapshot)
                    Button("Return to the current board") {
                        model.showingSnapshot = false
                        openerFocused = true
                    }
                } header: {
                    Text(verbatim: WardBoardModel.snapshotHeading).accessibilityAddTraits(.isHeader)
                        .accessibilityFocused($snapshotFocused)
                }
            } else {
                Section {
                    Button("View the 06:00 snapshot") {
                        model.showingSnapshot = true
                        snapshotFocused = true
                    }
                    .accessibilityFocused($openerFocused)
                    Text("Ward 7, Riverside Hospital (invented), now. Other wards are not shown.")
                    Text(verbatim: model.summary)
                    beds(model.beds)
                    Button("Mark cleaning finished", action: model.finishCleaning)
                }
            }
        }
        .navigationTitle("Ward board")
    }

    private func beds(_ beds: [WardBed]) -> some View {
        ForEach(beds) { bed in
            VStack(alignment: .leading, spacing: 4) {
                Text(verbatim: "\(bed.bed): \(bed.stateWords)").font(.headline)
                Text(verbatim: bed.patient.isEmpty ? "Patient: None" : "Patient: \(bed.patient)")
                if let score = bed.score, let band = bed.band {
                    EarlyWarningScoreView(score: String(score), system: "NEWS2", band: band, bandLabel: band.capitalized)
                } else {
                    Text("Early warning score: not applicable")
                }
            }
            .accessibilityElement(children: .combine)
        }
    }
}
