// Three journeys whose state changes under the person, the native forms of the web apps' /community-visits (tasks.md P53-T3),
// /booking-change (P53-T12) and /volunteering (P54-T7). A visit is confirmed only by a receipt naming it; a failed rebooking leaves
// the appointment as it was; the server decides the last place. ScreensTests checks the models. All of it is invented.

import LilyUI
import Observation
import SwiftUI

// MARK: - Community visits

public struct CommunityVisit: Sendable, Equatable, Identifiable {
    public enum Status: String, Sendable { case saved, sent, offline, confirmed }
    public let id: String
    public let patient: String
    public var status: Status
    public var confirmedAt: String?

    public var name: String { "Visit \(id.split(separator: "-")[1]), \(patient)" }
    public var syncWords: String {
        switch status {
        case .saved: "Saved on this device, not sent"
        case .sent: "Sent, no confirmation yet"
        case .offline: "Not sent: no connection"
        case .confirmed: "Confirmed by the server at \(confirmedAt ?? "")"
        }
    }
}

@MainActor @Observable public final class CommunityVisitsModel {
    public enum ServerMode: String, CaseIterable, Sendable {
        case confirm = "confirms it at once", lose = "receives it, but its confirmation is lost", hold = "confirms it later"
    }
    public struct Receipt: Sendable, Equatable { let visitId: String; let at: String }

    public private(set) var visits = [
        CommunityVisit(id: "visit-1", patient: "EXAMPLE, Alexandra", status: .saved),
        CommunityVisit(id: "visit-2", patient: "JONES, Mary", status: .saved),
    ]
    public var online = true
    public var mode: ServerMode = .confirm
    /// The server's side: one copy per visit id, however often it is sent, and receipts it has not sent back yet.
    public private(set) var serverCopies: [String] = []
    public private(set) var held: [Receipt] = []
    public private(set) var status = ""
    private var minute = 0

    public init() {}

    private func set(_ id: String, _ status: CommunityVisit.Status, at: String? = nil) {
        visits = visits.map { v in
            guard v.id == id else { return v }
            return CommunityVisit(id: v.id, patient: v.patient, status: status, confirmedAt: at)
        }
    }

    public func send(_ id: String) {
        guard let v = visits.first(where: { $0.id == id }) else { return }
        guard online else {
            set(id, .offline)
            status = "\(v.name): not sent, no connection"
            return
        }
        if !serverCopies.contains(id) { serverCopies.append(id) }
        set(id, .sent)
        minute += 1
        let receipt = Receipt(visitId: id, at: "10:\(minute < 10 ? "0" : "")\(minute)")
        switch mode {
        case .confirm: receive(receipt)
        case .hold: held.append(receipt)
        case .lose: status = "\(v.name): sent, no confirmation yet"
        }
    }

    /// A receipt completes the visit it names and nothing else; a receipt for a confirmed or unknown visit changes nothing.
    func receive(_ r: Receipt) {
        guard let v = visits.first(where: { $0.id == r.visitId }), v.status != .confirmed else { return }
        set(v.id, .confirmed, at: r.at)
        status = "\(v.name) confirmed by the server at \(r.at)"
    }

    public func deliverHeld() {
        let due = held
        held = []
        due.forEach(receive)
    }
}

public struct CommunityVisitsScreen: View {
    @State private var model = CommunityVisitsModel()
    public init() {}
    public var body: some View {
        List {
            Section("Connection and server") {
                Toggle("Online", isOn: $model.online)
                Picker("When a visit arrives, the server", selection: $model.mode) {
                    ForEach(CommunityVisitsModel.ServerMode.allCases, id: \.self) { Text($0.rawValue).tag($0) }
                }
                Button("Deliver late confirmations (\(model.held.count))", action: model.deliverHeld).disabled(model.held.isEmpty)
                Text(verbatim: "Copies held by the server: \(model.serverCopies.count)")
            }
            Section("Today's visits") {
                Text("Nurse K Example's round (invented), 1 December 2026, on this device only.")
                ForEach(model.visits) { v in
                    VStack(alignment: .leading, spacing: 4) {
                        Text(verbatim: v.name).font(.headline)
                        Text(verbatim: v.syncWords)
                        if v.status != .confirmed {
                            Button(v.status == .saved ? "Send" : "Send again") { model.send(v.id) }
                                .accessibilityLabel(Text(verbatim: "\(v.status == .saved ? "Send" : "Send again"): \(v.name)"))
                        }
                    }
                }
                if !model.status.isEmpty { Text(verbatim: model.status) }
            }
            Section("A clinic correction to visit 1") {
                Text("The clinic changed a value after the visit. Both are kept; neither replaces the other here.")
                Text("Nurse K Example, on the visit, 1 Dec 2026, 09:30: 148/92 mmHg")
                Text("Dr A Example, clinic correction, 1 Dec 2026, 14:15: 138/88 mmHg (repeated in clinic)")
            }
        }
        .navigationTitle("Community visits")
    }
}

// MARK: - Booking change

@MainActor @Observable public final class BookingChangeModel {
    public struct Slot: Sendable, Equatable, Identifiable { public let id: String; public let words: String; let available: Bool }
    /// Alternative A is taken by another patient between being offered and being accepted (simulated).
    public static let alternatives = [
        Slot(id: "a", words: "Thursday 10 December at 09:00", available: false),
        Slot(id: "b", words: "Friday 11 December at 14:00", available: true),
    ]
    public static let zoneWords = "UK time"
    public private(set) var current = "Tuesday 8 December at 10:30"
    public private(set) var movedFrom: String?
    public private(set) var requested = false
    public var choice: String?
    public var interpreterConfirmed = false
    public private(set) var outcome = ""
    public private(set) var history = ["Booked for Tuesday 8 December at 10:30"]

    public init() {}

    public func requestMove() {
        requested = true
        history.append("Patient asked to move it, with a Welsh interpreter")
    }

    public func accept() {
        guard let slot = Self.alternatives.first(where: { $0.id == choice }) else { return outcome = "Choose a new time" }
        guard slot.available else {
            outcome = "\(slot.words) was taken before you accepted it. Your appointment has not changed: it is still \(current), \(Self.zoneWords)."
            history.append("Move to \(slot.words) failed: taken first")
            choice = nil
            return
        }
        movedFrom = current
        current = slot.words
        requested = false
        outcome = "Moved to \(slot.words), \(Self.zoneWords)"
        history.append("Moved to \(slot.words)")
    }
}

public struct BookingChangeScreen: View {
    @State private var model = BookingChangeModel()
    public init() {}
    public var body: some View {
        List {
            Section("Your appointment") {
                Text(verbatim: "When: \(model.current), \(BookingChangeModel.zoneWords) (the clinic's time zone)")
                if let from = model.movedFrom { Text(verbatim: "Moved from: \(from), \(BookingChangeModel.zoneWords)") }
                Text("Where: Riverside Clinic, Cardiff (invented)")
                Text(verbatim: "Welsh interpreter: \(model.interpreterConfirmed ? "Confirmed" : "Requested, not yet confirmed")")
                if !model.requested {
                    Button("Ask to move this appointment", action: model.requestMove)
                } else {
                    Picker("Choose a new time (\(BookingChangeModel.zoneWords))", selection: $model.choice) {
                        Text("Not chosen").tag(String?.none)
                        ForEach(BookingChangeModel.alternatives) { Text(verbatim: $0.words).tag(Optional($0.id)) }
                    }
                    Button("Accept this time", action: model.accept)
                }
                if !model.outcome.isEmpty { Text(verbatim: model.outcome) }
            }
            Section("For the clinic clerk") {
                Toggle("Interpreter service has confirmed", isOn: $model.interpreterConfirmed)
                ForEach(Array(model.history.enumerated()), id: \.offset) { Text(verbatim: $0.element) }
            }
        }
        .navigationTitle("A booking that changes")
    }
}

// MARK: - Volunteering

@MainActor @Observable public final class VolunteeringModel {
    public struct Role: Sendable, Equatable, Identifiable {
        public let id: String
        public let title: String
        public let when: String?
        public var places: Int
    }
    public enum State: String, Sendable { case applied = "Applied", confirmed = "Confirmed", waiting = "On the waiting list" }
    public struct Outcome: Sendable, Equatable { public let state: State; public let words: String; public let alternative: Role? }

    /// The server's truth. Each applicant's list is a copy taken when it loaded, which can be out of date.
    public private(set) var server = [
        Role(id: "pack-6", title: "Food bank packing", when: "Saturday 6 December, 10:00 to 13:00", places: 1),
        Role(id: "pack-13", title: "Food bank packing", when: "Saturday 13 December, 10:00 to 13:00", places: 4),
        Role(id: "reading", title: "Reading buddy at the library", when: nil, places: 3),
    ]
    public private(set) var views: [String: [Role]] = [:]
    public private(set) var outcomes: [String: Outcome] = [:]
    private var waiting: [String: [String]] = [:]
    public static let applicants = ["Applicant A", "Applicant B"]

    public init() { for who in Self.applicants { views[who] = server } }

    public func refresh(_ who: String) { views[who] = server }

    public func apply(_ who: String, _ roleId: String) {
        guard let role = server.first(where: { $0.id == roleId }) else { return }
        guard let when = role.when else {
            // Open-ended work: no shift and no place count to win; a coordinator replies.
            outcomes[who] = Outcome(state: .applied, words: "Applied for \(role.title). A coordinator will contact you within a week; there is no shift to book.", alternative: nil)
            return
        }
        if role.places > 0 {
            server = server.map { r in
                var r = r
                if r.id == roleId { r.places -= 1 }
                return r
            }
            outcomes[who] = Outcome(state: .confirmed, words: "Confirmed: \(role.title), \(when).", alternative: nil)
            return
        }
        waiting[roleId, default: []].append(who)
        let alternative = server.first { $0.id != roleId && $0.title == role.title && $0.places > 0 }
        outcomes[who] = Outcome(
            state: .waiting,
            words: "The last place on \(when) was taken just before you. You are on its waiting list, number \(waiting[roleId]!.count).",
            alternative: alternative)
    }
}

public struct VolunteeringScreen: View {
    @State private var model = VolunteeringModel()
    public init() {}
    public var body: some View {
        List {
            ForEach(VolunteeringModel.applicants, id: \.self) { who in
                Section(who) {
                    ForEach(model.views[who] ?? []) { role in
                        HStack {
                            Text(verbatim: "\(role.title), \(role.when.map { "\($0): \(role.places == 1 ? "1 place left" : "\(role.places) places left")" } ?? "open-ended, no shift")")
                            Spacer()
                            Button("Apply") { model.apply(who, role.id) }.disabled(model.outcomes[who] != nil)
                                .accessibilityLabel(Text(verbatim: "Apply: \(role.title), \(role.when ?? "open-ended")"))
                        }
                    }
                    Button("Refresh the list") { model.refresh(who) }
                    if let outcome = model.outcomes[who] {
                        Text(verbatim: "\(outcome.state.rawValue). \(outcome.words)")
                        if let alt = outcome.alternative, let when = alt.when {
                            Text(verbatim: "Places are still open on \(when): \(alt.places) left.")
                        }
                    }
                }
            }
            Section("Listings waiting to be checked") {
                Text("For the checker: Pat Example, 07700 900123, Riverside Residents (invented).")
                Text("Public preview: Help at a winter coat swap, in Riverside, with Riverside Residents (invented). Apply through this page; we pass your details on.")
            }
        }
        .navigationTitle("Volunteering")
    }
}
