// Three clinic screens, the native forms of the web apps' /flow-board (tasks.md P30-T3), /results-inbox (P40-T7) and /handover
// (P27-T9, the audit of 2026-11-25 finding 3). Each status, priority and review state is words, never colour alone; a list
// names its scope (P53-T11); a change is summarised once. The handover rehearsal sends nothing and says so, and keeps a draft per
// patient. ScreensTests checks the models.

import LilyUI
import Observation
import SwiftUI

// MARK: - Flow board

public struct ClinicAppointment: Sendable, Equatable, Identifiable {
    public enum Status: String, Sendable { case booked, arrived, inRoom = "in-room", done }
    public let timeLabel: String
    public let patient: String
    public let born: String
    public let number: String
    public var status: Status
    public let urgent: Bool
    public let room: String
    public var minutes: Int
    public var id: String { timeLabel }

    public var statusWords: String {
        switch status {
        case .booked: "Booked"
        case .arrived: "Arrived, waiting"
        case .inRoom: "In the consulting room"
        case .done: "Seen"
        }
    }
}

@MainActor @Observable public final class FlowBoardModel {
    /// Waiting longer than this is overdue; the clinic sets the rule, the screen only shows it.
    nonisolated public static let overdueAfter = 20
    public private(set) var appointments: [ClinicAppointment] = [
        .init(timeLabel: "09:00", patient: "JONES, Mary", born: "4 Mar 1958", number: "943 476 5919", status: .done, urgent: false, room: "Room 1", minutes: 0),
        .init(timeLabel: "09:20", patient: "OKAFOR, Chidi", born: "12 Jul 1990", number: "943 476 5870", status: .inRoom, urgent: true, room: "Room 2", minutes: 12),
        .init(timeLabel: "09:40", patient: "NGUYEN, Linh", born: "30 Jan 2001", number: "943 476 5845", status: .arrived, urgent: false, room: "", minutes: 25),
        .init(timeLabel: "10:00", patient: "SINGH, Harpreet", born: "18 Sep 1972", number: "943 476 5921", status: .booked, urgent: false, room: "", minutes: 0),
    ]
    public private(set) var summary = ""

    public init() {}

    nonisolated public static func overdue(_ a: ClinicAppointment) -> Bool { a.status == .arrived && a.minutes > overdueAfter }
    public var waiting: Int { appointments.filter { $0.status == .arrived }.count }
    public var coverage: String {
        "Riverside Clinic outpatients (invented), today only: \(appointments.count) appointments, in time order; \(waiting) waiting. Updated only when you press Refresh."
    }

    /// New data from the clinic system: it arrives when asked for, never on a timer.
    public func refresh() {
        appointments = appointments.map { a in
            var a = a
            if a.status == .booked {
                a.status = .arrived
                a.minutes = 1
            } else if a.status == .arrived {
                a.minutes += 5
            }
            return a
        }
        let late = appointments.filter(Self.overdue).count
        summary = "Updated: \(waiting) waiting, \(late) waiting over \(Self.overdueAfter) minutes"
    }
}

public struct FlowBoardScreen: View {
    @State private var model = FlowBoardModel()
    public init() {}
    public var body: some View {
        List {
            Section {
                Text("Today's appointments in one clinic. Every status is written in words, an overdue wait says so, nothing blinks, and the board changes only when you ask it to.")
                Text(verbatim: model.coverage)
                Button("Refresh", action: model.refresh)
                if !model.summary.isEmpty { Text(verbatim: model.summary) }
            }
            Section("Today's appointments") {
                ForEach(model.appointments) { a in
                    VStack(alignment: .leading, spacing: 4) {
                        Text(verbatim: "\(a.timeLabel), \(a.patient)").font(.headline)
                        Text(verbatim: "Born \(a.born), NHS number \(a.number)")
                        Text(verbatim: "\(a.statusWords). \(a.urgent ? "Urgent" : "Routine"). \(a.room.isEmpty ? "Room not yet given" : a.room).")
                        if FlowBoardModel.overdue(a) { Text(verbatim: "Waiting over \(FlowBoardModel.overdueAfter) minutes").bold() }
                        if a.status == .arrived || a.status == .inRoom {
                            DurationView("\(a.minutes) minutes", duration: "PT\(a.minutes)M", label: "Time in status")
                        }
                    }
                    .accessibilityElement(children: .combine)
                }
            }
        }
        .navigationTitle("Clinic flow board")
    }
}

// MARK: - Results inbox

public struct InboxResult: Sendable, Equatable, Identifiable {
    public let id: String
    public let patient: String
    public let test: String
    public let value: String
    public let unit: String
    public let interpretation: String
    public let flagLabel: String?
    public let range: String
    public var urgent: Bool
    public var reviewedBy: String?
}

@MainActor @Observable public final class ResultsInboxModel {
    /// The reviewer is the signed-in clinician; the time is when the action was taken. Both are the application's.
    public static let reviewer = "Dr A. Rahman"
    public private(set) var results: [InboxResult] = [
        .init(id: "r1", patient: "JONES, Mary", test: "Potassium", value: "5.9", unit: "mmol/L", interpretation: "H", flagLabel: "High", range: "3.5–5.3", urgent: true),
        .init(id: "r2", patient: "OKAFOR, Chidi", test: "Haemoglobin", value: "131", unit: "g/L", interpretation: "N", flagLabel: nil, range: "130–170", urgent: false),
        .init(id: "r3", patient: "NGUYEN, Linh", test: "Sodium", value: "128", unit: "mmol/L", interpretation: "L", flagLabel: "Low", range: "133–146", urgent: false),
    ]
    public var selected: Set<String> = []
    public private(set) var summary = ""

    public init() {}

    public var unreviewed: Int { results.filter { $0.reviewedBy == nil }.count }

    public func markReviewed() {
        guard !selected.isEmpty else { return summary = "Select at least one result first." }
        results = results.map { r in
            var r = r
            if selected.contains(r.id) { r.reviewedBy = "\(Self.reviewer) at 09:30" }
            return r
        }
        summary = "\(selected.count) marked as reviewed."
        selected = []
    }

    public func markUrgent() {
        guard !selected.isEmpty else { return summary = "Select at least one result first." }
        results = results.map { r in
            var r = r
            if selected.contains(r.id) { r.urgent = true }
            return r
        }
        summary = "\(selected.count) marked as urgent."
    }
}

public struct ResultsInboxScreen: View {
    @State private var model = ResultsInboxModel()
    public init() {}
    public var body: some View {
        List {
            Section {
                Text(verbatim: "Example General Practice (invented), results received today: \(model.results.count), oldest first; \(model.unreviewed) not yet reviewed. Results for other practices and earlier days are not in this list.")
                Button("Mark selected as reviewed", action: model.markReviewed)
                Button("Mark selected as urgent", action: model.markUrgent)
                if !model.summary.isEmpty { Text(verbatim: model.summary) }
            }
            Section("Results waiting for review") {
                ForEach(model.results) { r in
                    Toggle(isOn: Binding(
                        get: { model.selected.contains(r.id) },
                        set: { on in if on { model.selected.insert(r.id) } else { model.selected.remove(r.id) } })
                    ) {
                        VStack(alignment: .leading, spacing: 4) {
                            Text(verbatim: "\(r.test) for \(r.patient)").font(.headline)
                            ObservationView(value: r.value, unit: r.unit, interpretation: r.interpretation, flagLabel: r.flagLabel, range: r.range)
                            Text(verbatim: "\(r.urgent ? "Urgent" : "Routine"). \(r.reviewedBy.map { "Reviewed by \($0)" } ?? "Not reviewed").")
                        }
                    }
                }
            }
        }
        .navigationTitle("Results inbox")
    }
}

// MARK: - Handover rehearsal

@MainActor @Observable public final class HandoverModel {
    public static let parts = [
        ("situation", "Situation", "What is happening now"), ("background", "Background", "What led to it"),
        ("assessment", "Assessment", "What you think the problem is"), ("recommendation", "Recommendation", "What you need, and by when"),
    ]
    /// Invented people: no record is anywhere in this repository.
    public static let patients = ["Example, Alex (born 3 Feb 1949)", "Example, Alexis (born 3 Feb 1979)"]
    public var patient = 0 { didSet { if patient != oldValue { message = "" } } }
    public private(set) var drafts: [[String: String]] = HandoverModel.patients.map { _ in [:] }
    public private(set) var message = ""

    public init() {}

    public func draft(_ part: String) -> String { drafts[patient][part, default: ""] }
    public func setDraft(_ part: String, _ text: String) { drafts[patient][part] = text }

    /// Sends nothing, says so, and keeps the text where it was.
    public func rehearse() {
        message = "Rehearsal only. Nothing was sent, and the text is still here, under \(Self.patients[patient])."
    }
}

public struct HandoverScreen: View {
    @State private var model = HandoverModel()
    public init() {}
    public var body: some View {
        Form {
            Section {
                Text("This page is a local rehearsal. It sends nothing to anyone.").bold()
                Text("Use invented text, never a real person's details. It shows a handover in the SBAR shape; every part is required.")
            }
            Section("Rehearse a handover") {
                Picker("Patient", selection: $model.patient) {
                    ForEach(HandoverModel.patients.indices, id: \.self) { Text(verbatim: HandoverModel.patients[$0]).tag($0) }
                }
                Text(verbatim: "This handover is for: \(HandoverModel.patients[model.patient])")
                Text("Destination in this rehearsal: Ward 4B night team (invented)")
                ForEach(HandoverModel.parts, id: \.0) { id, label, hint in
                    Field(label: label, description: hint) {
                        TextField("", text: Binding(get: { model.draft(id) }, set: { model.setDraft(id, $0) }), axis: .vertical)
                    }
                }
                Button("Rehearse handover", action: model.rehearse)
                if !model.message.isEmpty { Text(verbatim: model.message) }
            }
        }
        .navigationTitle("Handover rehearsal")
    }
}
