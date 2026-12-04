// The patient summary screen, the native form of the web apps' /patient-summary (spec/healthcare-ui items 9 and 21, P27-T9). The
// three sections the IPS requires, each with its own record list; a required section with no data says why, never an empty space.
// Coded values show on request. The banner names one patient, and everything on the screen is that patient's. A switch drops a
// results request still running, so a late answer is never shown under another patient. Each record says why its allergy list is
// empty (P59-T1). ScreensTests checks the model; the words are English demo content.

import Foundation
import LilyCore
import LilyUI
import Observation
import SwiftUI

/// What the patient summary screen shows and does, apart from how it is drawn.
@MainActor @Observable public final class PatientSummaryModel {
    public enum Results: Equatable { case unavailable, known(patient: String, text: String) }

    public private(set) var patient: DemoPatient
    public private(set) var switched = ""
    public private(set) var results: Results = .unavailable
    public private(set) var resultsStatus = ""
    public var showCodes = false
    /// How long the simulated results service takes to answer.
    let delay: Duration
    private var request: Task<Void, Never>?

    public init(patient: DemoPatient = DemoPatients.all[0], delay: Duration = .milliseconds(600)) {
        self.patient = patient
        self.delay = delay
    }

    /// The allergy list's status in words: "No known allergies" only when a clinician confirmed it.
    public var allergyLabel: String {
        switch patient.allergies {
        case .known: "Known allergies"
        case .noneKnown: "No known allergies"
        case .notRecorded: "Allergies not recorded"
        case .unavailable: "Allergy record unavailable. This does not mean there are none."
        }
    }

    /// Opens another patient: the request still running is dropped, so its answer never reaches the new patient's screen.
    public func switchTo(_ next: DemoPatient) {
        request?.cancel()
        request = nil
        results = .unavailable
        resultsStatus = ""
        patient = next
        switched = "Now showing \(next.name), born \(Self.born(next.born))"
    }

    /// Asks the results service again. The answer belongs to the patient it was asked for.
    @discardableResult public func retryResults() -> Task<Void, Never> {
        let asked = patient
        resultsStatus = "Loading results for \(asked.name)"
        request?.cancel()
        let task = Task { [delay] in
            try? await Task.sleep(for: delay)
            guard !Task.isCancelled, asked.key == self.patient.key else { return }
            self.results = .known(patient: asked.key, text: asked.result)
            self.resultsStatus = "Results loaded"
        }
        request = task
        return task
    }

    /// A full date in the app's words, "3 February 1949".
    nonisolated public static func born(_ iso: String) -> String {
        let parse = Date.ISO8601FormatStyle().year().month().day()
        guard let date = try? parse.parse(iso) else { return iso }
        var style = Date.FormatStyle(date: .long, time: .omitted, locale: Locale(identifier: "en_GB"))
        style.timeZone = TimeZone(identifier: "UTC")!
        return date.formatted(style)
    }

    /// A strength in the app's words: "500 mg", "0.05 mg", never "500.0 mg".
    nonisolated public static func strength(_ value: Double) -> String {
        "\(value.formatted(.number.locale(Locale(identifier: "en_GB")).grouping(.never))) mg"
    }

    /// The age in words on 25 November 2026, the demo's today.
    nonisolated public static func age(_ born: String) -> String {
        ((try? ageParts(birth: born, at: "2026-11-25")) ?? []).map { "\($0.value) \($0.unit.rawValue)" }.joined(separator: " ")
    }
}

public struct PatientSummaryScreen: View {
    @State private var model: PatientSummaryModel

    public init(model: PatientSummaryModel = PatientSummaryModel()) { _model = State(initialValue: model) }

    public var body: some View {
        ScrollView {
            VStack(alignment: .leading, spacing: 16) {
                Picker(
                    "Patient",
                    selection: Binding(get: { model.patient.key }, set: { key in DemoPatients.patient(key).map(model.switchTo) })
                ) {
                    ForEach(DemoPatients.all) { p in
                        Text(verbatim: "\(p.name), born \(PatientSummaryModel.born(p.born))").tag(p.key)
                    }
                }
                if !model.switched.isEmpty {
                    Text(verbatim: model.switched).accessibilityAddTraits(.updatesFrequently)
                }
                Toggle("Show codes", isOn: $model.showCodes)
                summary.id(model.patient.key)
            }
            .padding()
        }
        .navigationTitle("Patient summary")
    }

    @ViewBuilder private var summary: some View {
        let p = model.patient
        // Known-good headings: try! fails loudly if that ever stops being true.
        try! InternationalPatientSummary(
            label: "Patient summary",
            sections: [
                .init(key: "allergies", heading: "Allergies and intolerances"),
                .init(key: "medications", heading: "Medication summary"),
                .init(key: "problems", heading: "Problems", status: .notRecorded),
                .init(key: "results", heading: "Results"),
            ],
            requiredHeadings: [
                "medications": "Medication summary", "allergies": "Allergies and intolerances", "problems": "Problems",
            ],
            omittedLabel: "Section missing from document", contentsLabel: "Contents"
        ) {
            VStack(alignment: .leading, spacing: 4) {
                Text(verbatim: p.name).font(.headline)
                Text(verbatim: "Born \(PatientSummaryModel.born(p.born)) (\(PatientSummaryModel.age(p.born)))")
                Text(verbatim: "NHS No. \(p.number)")
            }
            .accessibilityElement(children: .combine)
            .accessibilityLabel(Text(verbatim: "Patient details: \(p.name)"))
        } content: {
            InternationalPatientSummarySection(
                section: "allergies", heading: "Allergies and intolerances", status: ipsStatus(p.allergies.status),
                statusPlacement: .list
            ) {
                AllergyRecordList(status: p.allergies.status, statusLabel: model.allergyLabel) {
                    ForEach(p.allergies.entries, id: \.substance) { allergy in
                        AllergyRecordListItem(
                            AllergyWords(
                                substance: allergy.substance, reaction: allergy.reaction, severity: allergy.severity?.label,
                                criticality: allergy.criticality?.label, verificationStatus: allergy.verification?.label,
                                updated: allergy.updated),
                            codes: AllergyCodes(
                                severity: allergy.severity?.value, criticality: allergy.criticality?.value,
                                verificationStatus: allergy.verification?.value)
                        ) {
                            if model.showCodes { Text(verbatim: allergy.code).font(.caption.monospaced()) }
                        }
                    }
                }
            } narrative: {
                EmptyView()
            }
            InternationalPatientSummarySection(section: "medications", heading: "Medication summary") {
                VStack(alignment: .leading, spacing: 8) {
                    ForEach(p.medicines, id: \.code) { medicine in
                        MedicationView(
                            nameSegments: medicine.segments, strength: PatientSummaryModel.strength(medicine.strength),
                            form: medicine.form, route: medicine.route, frequency: medicine.frequency)
                        if model.showCodes { Text(verbatim: medicine.code).font(.caption.monospaced()) }
                    }
                }
            } narrative: {
                EmptyView()
            }
            InternationalPatientSummarySection(
                section: "problems", heading: "Problems", status: .notRecorded, statusLabel: "Not recorded",
                narrativeLabel: "Narrative from the document", narrativeOpen: true
            ) {
                RecordList(status: .notRecorded, statusLabel: "No information about current problems is available")
            } narrative: {
                Text("No problems were recorded at the last review.")
            }
            results
        } details: {
            Text("About this document: 3 November 2026, Example General Practice, IPS version 2.0.1.")
        }
    }

    @ViewBuilder private var results: some View {
        switch model.results {
        case .unavailable:
            InternationalPatientSummarySection(
                section: "results", heading: "Results", status: .unavailable, statusLabel: "Unavailable"
            ) {
                VStack(alignment: .leading, spacing: 8) {
                    Text("The results service did not answer, so results cannot be shown. This does not mean there are none.")
                    Button("Try again") { model.retryResults() }
                    if !model.resultsStatus.isEmpty { Text(verbatim: model.resultsStatus) }
                }
            } narrative: {
                EmptyView()
            }
        case let .known(_, text):
            InternationalPatientSummarySection(section: "results", heading: "Results") {
                VStack(alignment: .leading, spacing: 8) {
                    Text(verbatim: text)
                    Text(verbatim: model.resultsStatus)
                }
            } narrative: {
                EmptyView()
            }
        }
    }

    private func ipsStatus(_ status: AllergyListStatus) -> IpsSectionStatus {
        IpsSectionStatus(rawValue: status.rawValue) ?? .unavailable
    }
}
