// P50-T6. XCTest sends the inputs alone. Keep the same component mounted as its arguments change.
#if DEBUG
import LilyCore
import LilyUI
import SwiftUI

private struct Step: Decodable {
    struct Entry: Decodable {
        let text: String
        let state: String?
    }

    struct Props: Decodable {
        struct Reason: Decodable {
            let code, display: String
        }

        let status, statusLabel, conflictLabel: String?
        let value, unit, interpretation, flagLabel, range, previousValue, previousLabel, label: String?
        let meterValue, meterMin, meterMax: Double?
        let cardId, summary, indicator, indicatorLabel, sourceLabel, dismissLabel, overrideReasonLabel: String?
        let overrideReasons: [Reason]?

        var meter: MeterReading? {
            guard let meterValue else { return nil }
            return try! MeterReading(value: meterValue, scale: MeterScale(min: meterMin!, max: meterMax!))
        }
    }

    let props: Props
    let entries: [Entry]?
}

// ObservationView has one spoken label and hides its children from accessibility. Expose the actual
// style inputs separately so XCTest can also inspect the previous result, gauge and interpretation.
private struct ObservationOutput: PreferenceKey {
    static let defaultValue: [Text] = []
    static func reduce(value: inout [Text], nextValue: () -> [Text]) { value += nextValue() }
}

private struct InspectObservation: ObservationViewStyle {
    func makeBody(configuration c: ObservationViewStyleConfiguration) -> some View {
        let fields = [c.value, c.flag, c.status, c.range, c.previousValue, c.previousLabel,
                      c.previousValue == nil ? nil : Text(verbatim: "del"),
                      c.meter == nil ? nil : Text(verbatim: "meter"),
                      c.interpretation == nil ? nil : Text(verbatim: "[data-interpretation]")]
        PlainObservationViewStyle().makeBody(configuration: c)
            .preference(key: ObservationOutput.self, value: fields.compactMap { $0 })
    }
}

struct ClinicalTransitionHost: View {
    private let steps: [Step]
    @State private var index = 0
    @State private var dismissed = "No dismissal"
    @State private var output: [Text] = []

    init(input: String) {
        steps = try! JSONDecoder().decode([Step].self, from: Data(input.utf8))
    }

    var body: some View {
        let step = steps[index]
        let p = step.props
        VStack(spacing: 16) {
            if let entries = step.entries {
                RecordList(status: RecordListStatus(rawValue: p.status!)!, statusLabel: p.statusLabel!, conflictLabel: p.conflictLabel) {
                    ForEach(entries.indices, id: \.self) { i in
                        let entry = entries[i]
                        RecordListItem(entryState: entry.state.map { RecordEntryState(rawValue: $0)! },
                                       entryStateLabel: entry.state) {
                            Text(verbatim: entry.text)
                        }
                    }
                }
            } else if let reasons = p.overrideReasons {
                DecisionSupportCard(
                    cardId: p.cardId, summary: p.summary!, indicator: DecisionSupportIndicator(rawValue: p.indicator!)!,
                    indicatorLabel: p.indicatorLabel!, sourceLabel: p.sourceLabel!, dismissLabel: p.dismissLabel,
                    overrideReasons: reasons.map { .init(code: $0.code, display: $0.display) },
                    overrideReasonLabel: p.overrideReasonLabel, overrideReasonPlaceholder: "No choice",
                    onDismiss: { dismissed = $0 ?? "Missing code" })
                    .pickerStyle(.wheel)
                Text(verbatim: dismissed).accessibilityIdentifier("dismissal")
            } else {
                ObservationView(
                    value: p.value, unit: p.unit, interpretation: p.interpretation, flagLabel: p.flagLabel, range: p.range,
                    status: ObservationStatus(rawValue: p.status!)!, statusLabel: p.statusLabel,
                    previousValue: p.previousValue, previousLabel: p.previousLabel, label: p.label, meter: p.meter)
                    .observationViewStyle(InspectObservation())
                    .accessibilityIdentifier("observation")
                    .onPreferenceChange(ObservationOutput.self) { output = $0 }
                ForEach(output.indices, id: \.self) { i in output[i].accessibilityIdentifier("field") }
            }
            Button("Step \(index + 1)") { index += 1 }
                .disabled(index + 1 == steps.count)
                .accessibilityIdentifier("step-\(index)")
        }
        .padding()
    }
}
#endif
