// The observations chart screen, the native form of the web apps' /observations-chart (spec/healthcare-ui item 9, P27-T9): a
// line chart of a vital sign with its readings as a table beside it, the latest value with its flag in words, and the early warning
// score shown, not computed. The time axis is elapsed time over a fixed 06:00 to 22:00 period (P61-T1), so a revealed reading moves
// nothing already plotted; a dictated reading is reviewed before it reaches the chart (P61-T3). ScreensTests checks it.

import Charts
import LilyUI
import Observation
import SwiftUI

public struct RespirationReading: Sendable, Equatable, Identifiable {
    public let time: String
    public let rate: Int
    public let code: String
    public let flag: String?
    public var score: Int?
    public var band: String?
    public var bandWords: String?
    public var escalation: String?
    public var id: String { time }
}

@MainActor @Observable public final class ObservationsChartModel {
    public static let all: [RespirationReading] = [
        .init(time: "06:00", rate: 18, code: "N", flag: nil, score: 0, band: "low", bandWords: "Low", escalation: "Routine monitoring"),
        .init(time: "07:00", rate: 19, code: "N", flag: nil, score: 0, band: "low", bandWords: "Low", escalation: "Routine monitoring"),
        .init(time: "10:00", rate: 20, code: "N", flag: nil, score: 0, band: "low", bandWords: "Low", escalation: "Routine monitoring"),
        .init(time: "14:00", rate: 23, code: "H", flag: "High", score: 2, band: "low", bandWords: "Low", escalation: "Ward-based response"),
        .init(
            time: "18:00", rate: 26, code: "H", flag: "High", score: 5, band: "medium", bandWords: "Medium",
            escalation: "Urgent ward-based response"),
        .init(time: "22:00", rate: 16, code: "N", flag: nil, score: 1, band: "low", bandWords: "Low", escalation: "Ward-based response"),
    ]
    /// The time of the scripted dictation, and what the recogniser heard: "fifteen" or "fifty".
    public static let dictatedAt = "19:00"
    public static let candidates = ["15", "50"]

    public var shown = 5
    public private(set) var added: [RespirationReading] = []
    public var draft = ""
    public private(set) var draftError = ""
    public private(set) var dictationStatus = ""

    public init() {}

    /// The readings in time order: the headline, the chart and the table all read this, so they cannot disagree.
    public var readings: [RespirationReading] {
        (Array(Self.all.prefix(shown)) + added).sorted { Self.minutes($0.time) < Self.minutes($1.time) }
    }

    public var latest: RespirationReading { readings[readings.count - 1] }

    nonisolated public static func minutes(_ time: String) -> Int {
        let parts = time.split(separator: ":").compactMap { Int($0) }
        return parts[0] * 60 + parts[1]
    }

    /// Minutes since 06:00: the chart's x, so an hour is the same width anywhere on the axis (GTAB-085).
    nonisolated public static func elapsed(_ time: String) -> Int { minutes(time) - minutes("06:00") }

    /// The rate the person reviewed, when the field holds a whole number.
    public var reviewed: Int? {
        let text = draft.trimmingCharacters(in: .whitespaces)
        return text.count <= 3 && !text.isEmpty && text.allSatisfy(\.isASCII) && text.allSatisfy(\.isNumber) ? Int(text) : nil
    }

    public var confirmLabel: String {
        reviewed.map { "Confirm \($0) breaths/min at \(Self.dictatedAt)" } ?? "Confirm the reading"
    }

    public func choose(_ value: String) {
        draft = value
        draftError = ""
    }

    public func cancelDictation() {
        draft = ""
        draftError = ""
        dictationStatus = "Dictated reading discarded; the chart is unchanged"
    }

    /// Adds exactly one reading, with the reviewed value, at the dictation time; nothing reaches the chart before this.
    @discardableResult public func confirmDictation() -> Bool {
        guard let value = reviewed, value >= 1 else {
            draftError = "Choose what was said, or type the rate as a whole number of breaths per minute"
            dictationStatus = ""
            return false
        }
        let high = value > 20
        let low = value < 12
        added.append(
            .init(
                time: Self.dictatedAt, rate: value, code: high ? "H" : low ? "L" : "N", flag: high ? "High" : low ? "Low" : nil))
        dictationStatus = "Added \(value) breaths/min at \(Self.dictatedAt)"
        draft = ""
        draftError = ""
        return true
    }
}

public struct ObservationsChartScreen: View {
    @State private var model = ObservationsChartModel()
    @FocusState private var rateFocused: Bool

    public init() {}

    public var body: some View {
        List {
            Section {
                Text("Respiration rate for an invented patient on 14 November 2026, with the latest reading and the early warning score your own validated code computed.")
                ObservationView(
                    value: String(model.latest.rate), unit: "breaths/min", interpretation: model.latest.code,
                    flagLabel: model.latest.flag, range: "12–20", label: "Respiration rate, latest, \(model.latest.time)")
                if let score = model.latest.score, let band = model.latest.band {
                    EarlyWarningScoreView(
                        score: String(score), system: "NEWS2", band: band, bandLabel: model.latest.bandWords,
                        escalation: model.latest.escalation)
                } else {
                    Text(verbatim: "NEWS2: not yet scored for the \(model.latest.time) reading")
                }
                Button("Show the 22:00 reading") { model.shown = ObservationsChartModel.all.count }
                    .disabled(model.shown == ObservationsChartModel.all.count)
            }
            Section("Respiration rate, breaths per minute") {
                Chart(model.readings) { r in
                    LineMark(x: .value("Minutes since 06:00", ObservationsChartModel.elapsed(r.time)), y: .value("Rate", r.rate))
                    PointMark(x: .value("Minutes since 06:00", ObservationsChartModel.elapsed(r.time)), y: .value("Rate", r.rate))
                }
                .chartXScale(domain: 0...(16 * 60))
                .chartYScale(domain: 5...55)
                .frame(height: 180)
                .accessibilityLabel(
                    Text(verbatim: "Respiration rate, \(model.readings[0].rate) breaths per minute at \(model.readings[0].time), \(model.latest.rate) at \(model.latest.time)"))
                ForEach(model.readings) { r in
                    Text(verbatim: "\(r.time): \(r.rate), flag \(r.flag ?? "None")")
                }
            }
            Section("A dictated reading to review") {
                Text(verbatim: "Dictated at \(ObservationsChartModel.dictatedAt) (a scripted, invented transcript): “Respiration rate fifteen… fifty, breaths per minute.”")
                // A closure, not the method: Swift 6.3 crashes compiling `set: model.choose` (6.4 does not).
                Picker("Which rate was said?", selection: Binding(get: { model.draft }, set: { model.choose($0) })) {
                    Text("Not chosen").tag("")
                    ForEach(ObservationsChartModel.candidates, id: \.self) { Text(verbatim: "\($0) breaths/min").tag($0) }
                }
                Field(label: "Rate to add, breaths/min", error: model.draftError.isEmpty ? nil : model.draftError) {
                    TextField("", text: $model.draft).numericKeyboard().focused($rateFocused)
                }
                Button(model.confirmLabel) {
                    if !model.confirmDictation() { rateFocused = true }
                }
                Button("Cancel", action: model.cancelDictation)
                if !model.dictationStatus.isEmpty { Text(verbatim: model.dictationStatus) }
            }
            Section("A corrected result") {
                ObservationView(
                    value: "4.8", unit: "mmol/L", interpretation: "N", range: "3.5–5.3", status: .corrected,
                    statusLabel: "Corrected 14 Nov 2026, 16:40", previousValue: "6.1", previousLabel: "was 6.1 until 16:40",
                    label: "Potassium")
                Text("Seen: yes, 14 Nov 2026, 16:52. Acknowledged: no. Follow-up: not completed, review of the earlier treatment is open. Responsible: Ward 4B medical team (invented).")
            }
        }
        .navigationTitle("Observations chart")
    }
}
