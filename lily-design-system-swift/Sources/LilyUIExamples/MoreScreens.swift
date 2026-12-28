// Three more screens, the native forms of the web apps' /registration (tasks.md P53-T5), /referral-pathway (P53-T2) and the session
// timeout on /dialog-flow (P58-T2). Nothing is invented to fill a gap in a registration; responsibility is named at every step of
// a pathway and a bed is kept until a move is confirmed; a session is shown as extended only when the service says so.
// ScreensTests checks the models. All of it is invented.

import Combine
import Foundation
import LilyUI
import Observation
import SwiftUI

// MARK: - Registration

public struct RegisterRecord: Sendable, Equatable, Identifiable {
    public let key: String
    /// As the person gives them; one name is a whole name.
    public let names: [String]
    public let year: Int
    public let month: Int?
    public let provisional: Bool
    public let identifier: String
    public let duplicateOf: String?
    public var id: String { key }

    public var nameWords: String { names.count == 1 ? "\(names[0]) (one name)" : names.joined(separator: " ") }
    /// A birth date known only to the year or the month says so; no day is made up.
    public var bornWords: String {
        guard let month else { return "\(year) (year only)" }
        var calendar = Calendar(identifier: .gregorian)
        calendar.locale = Locale(identifier: "en_GB")
        return "\(calendar.monthSymbols[month - 1]) \(year) (day not known)"
    }
}

@MainActor @Observable public final class RegistrationModel {
    public static let register = [
        RegisterRecord(key: "p1", names: ["Amara"], year: 1987, month: nil, provisional: true, identifier: "Hospital number RH-004213, issued by Riverside Hospital (invented). Issued here at registration.", duplicateOf: nil),
        RegisterRecord(key: "p2", names: ["Amara"], year: 1987, month: 6, provisional: true, identifier: "Clinic number HC-118, issued by Hillfoot Clinic (invented). Not checked against a document.", duplicateOf: "p1"),
        RegisterRecord(key: "p3", names: ["Jo\u{00E3}o", "Silva"], year: 1990, month: 3, provisional: false, identifier: "Passport CB123456 (invented), issued by Portugal. Seen by the registrar.", duplicateOf: nil),
    ]
    public enum Acting: String, CaseIterable, Sendable { case yourself = "Yourself, Kofi Example (invented)", child = "Ama Example (invented), your child" }

    public var name = ""
    public var year = ""
    public private(set) var results: [RegisterRecord]?
    public var acting: Acting = .yourself { didSet { if acting != oldValue { shared = "" } } }
    public private(set) var shared = ""

    public init() {}

    public func search() {
        let n = name.trimmingCharacters(in: .whitespaces).lowercased()
        let y = year.trimmingCharacters(in: .whitespaces)
        results = Self.register.filter { r in
            (n.isEmpty || r.names.contains { $0.lowercased().hasPrefix(n) }) && (y.isEmpty || String(r.year) == y)
        }
    }

    public static func possibleDuplicate(_ r: RegisterRecord) -> Bool {
        r.duplicateOf != nil || register.contains { $0.duplicateOf == r.key }
    }

    public var heading: String { acting == .yourself ? "Your records" : "Records for Ama Example (you are acting for them)" }
    public var whose: String { acting == .yourself ? "your" : "Ama Example's" }

    public func share() {
        shared = "Shared \(whose) immunization record with the school nurse (invented), for school entry, from 1 December 2026 to 31 January 2027."
    }
}

public struct RegistrationScreen: View {
    @State private var model = RegistrationModel()
    public init() {}
    public var body: some View {
        List {
            Section("Find someone on the register") {
                TextField("Any name", text: $model.name)
                TextField("Year of birth", text: $model.year).numericKeyboard()
                Button("Search the register", action: model.search)
            }
            if let results = model.results {
                Section {
                    Text("Searched: this example's invented local register only.")
                    ForEach(results) { r in
                        VStack(alignment: .leading, spacing: 4) {
                            Text(verbatim: r.nameWords).font(.headline)
                            Text(verbatim: "Born \(r.bornWords). \(r.provisional ? "Provisional: not yet confirmed" : "Confirmed"). National number: none held.")
                            Text(verbatim: r.identifier)
                            if RegistrationModel.possibleDuplicate(r) {
                                Text("Possible duplicate: another record may be the same person. Kept apart until a person reviews both.")
                            }
                        }
                    }
                } header: {
                    Text(verbatim: results.count == 1 ? "1 record matches" : results.isEmpty ? "No one matches" : "\(results.count) records match")
                }
            }
            Section("Acting for someone else") {
                Picker("Acting for", selection: $model.acting) {
                    ForEach(RegistrationModel.Acting.allCases, id: \.self) { Text($0.rawValue).tag($0) }
                }
                Text(verbatim: model.heading).font(.headline)
                Text(verbatim: "Who acts: Kofi Example (invented). Whose records: \(model.acting == .yourself ? "Kofi Example's" : "Ama Example's"). Recipient: school nurse, Riverside Primary (invented). Scope: immunization record only. Purpose: school entry. Dates: 1 December 2026 to 31 January 2027.")
                Button("Share \(model.whose) immunization record", action: model.share)
                if !model.shared.isEmpty { Text(verbatim: model.shared) }
                Text(verbatim: "Past access: \(model.acting == .child ? "viewed by the school nurse on 3 November 2026, under an earlier permission that has ended." : "no one else has viewed your records.")")
                Text("Future permission: only what is shared above, until 31 January 2027. You can stop it at any time.")
            }
        }
        .navigationTitle("Registration")
    }
}

// MARK: - Referral pathway

public struct PathwayStatus: Sendable, Equatable {
    public var stage, location, team: String
    public var handoff: String?
    public var next, owner, due, changed: String
}

@MainActor @Observable public final class ReferralPathwayModel {
    public static let initial = PathwayStatus(
        stage: "Referral returned for more information", location: "At home", team: "Example Practice (invented), the GP",
        handoff: "From Cardiology, Riverside Hospital (invented) to Example Practice (invented)",
        next: "Send the recent blood pressure readings", owner: "Dr A Example, GP (invented)", due: "5 December 2026",
        changed: "2 December 2026, 10:15")
    /// The (simulated) record held by the service; the screen shows its last copy until Refresh.
    public private(set) var server = ReferralPathwayModel.initial
    public private(set) var shown = ReferralPathwayModel.initial
    public private(set) var transferPending = false
    public private(set) var history = ["2 Dec 10:15: returned by Cardiology for more information"]
    public private(set) var reviewedBy: String?

    public init() {}

    private func set(_ next: PathwayStatus, _ event: String) {
        server = next
        shown = next
        history.append(event)
    }

    public func refresh() { shown = server }

    public func admit() {
        set(PathwayStatus(
            stage: "Admitted", location: "Ward 4, bed 2, Riverside Hospital (invented)", team: "Medical admissions, Ward 4 (invented)",
            handoff: nil, next: "Transfer to the cardiology ward when a bed is free", owner: "Ward 4 nurse in charge (invented)",
            due: "9 December 2026", changed: "8 December 2026, 14:30"), "8 Dec 14:30: admitted to Ward 4, bed 2")
    }

    /// Until the move is confirmed, the bed stays.
    public func requestTransfer() {
        transferPending = true
        var next = server
        next.stage = "Transfer requested; the patient stays in Ward 4, bed 2 until the move is confirmed"
        next.handoff = "From Medical admissions, Ward 4 (invented) to Cardiology, Ward 7 (invented)"
        next.next = "Ward 7 to accept or decline the transfer"
        next.owner = "Ward 7 nurse in charge (invented)"
        next.changed = "9 December 2026, 08:10"
        set(next, "9 Dec 08:10: transfer to Ward 7 requested")
    }

    public func decline() {
        transferPending = false
        set(PathwayStatus(
            stage: "Transfer declined by Ward 7: no cardiology bed", location: "Ward 4, bed 2, Riverside Hospital (invented)",
            team: "Medical admissions, Ward 4 (invented)", handoff: nil, next: "Ask the bed manager for another cardiology bed",
            owner: "Ward 4 nurse in charge (invented)", due: "9 December 2026, 12:00", changed: "9 December 2026, 09:05"),
            "9 Dec 09:05: Ward 7 declined the transfer; still in Ward 4, bed 2")
    }

    public func confirmMove() {
        transferPending = false
        set(PathwayStatus(
            stage: "Moved", location: "Ward 7, bed 5, Riverside Hospital (invented)", team: "Cardiology, Ward 7 (invented)",
            handoff: "From Medical admissions, Ward 4 (invented) to Cardiology, Ward 7 (invented)", next: "Plan discharge",
            owner: "Cardiology registrar (invented)", due: "11 December 2026", changed: "9 December 2026, 16:40"),
            "9 Dec 16:40: moved to Ward 7, bed 5")
    }

    /// Marking results reviewed leaves the amended result's follow-up, its owner and outcome, in place.
    public func reviewAll() { reviewedBy = "Dr B Example (invented), 13 December 2026" }
    public static let followUp = "Follow-up: Cardiology registrar (invented), due 16 December 2026. Outcome: Not yet: call the patient about starting a statin"
}

public struct ReferralPathwayScreen: View {
    @State private var model = ReferralPathwayModel()
    public init() {}
    public var body: some View {
        List {
            Section("Where things stand") {
                let s = model.shown
                Text(verbatim: "Stage: \(s.stage)")
                Text(verbatim: "Location: \(s.location)")
                Text(verbatim: "Responsible team: \(s.team)")
                if let handoff = s.handoff { Text(verbatim: "Handoff: \(handoff)") }
                Text(verbatim: "Next action: \(s.next). Owner: \(s.owner). Due: \(s.due).")
                Text(verbatim: "Status changed: \(s.changed)")
                Button("Refresh", action: model.refresh)
            }
            Section("What happens next (simulated)") {
                Button("Admit to Ward 4", action: model.admit)
                Button("Request a transfer to Ward 7", action: model.requestTransfer)
                if model.transferPending {
                    Button("Ward 7 declines", action: model.decline)
                    Button("Ward 7 confirms the move", action: model.confirmMove)
                }
            }
            Section("History") { ForEach(Array(model.history.enumerated()), id: \.offset) { Text(verbatim: $0.element) } }
            Section("Results after discharge") {
                Button("Mark all as reviewed", action: model.reviewAll)
                Text(verbatim: "Lipid panel: LDL 4.9 mmol/L (invented). Amended 13 December 2026: was 3.1 mmol/L before a laboratory correction. \(model.reviewedBy.map { "Reviewed by \($0)" } ?? "Not reviewed").")
                Text(verbatim: ReferralPathwayModel.followUp)
            }
            Section("Medicines from three sources, each labelled") {
                Text("Apixaban 5 mg twice daily. GP record: taking. Inpatient chart: prescription active; 9 December, 08:00 dose omitted, held before a procedure. Discharge list: continue.")
                Text("Ramipril 5 mg once daily. GP record: taking. Inpatient chart: stopped 8 December, low blood pressure. Discharge list: stopped; the GP to review in 2 weeks.")
            }
        }
        .navigationTitle("Referral pathway")
    }
}

// MARK: - Session timeout

/// A two-minute invented session, read from a clock the app supplies once a second. The warning opens with a minute left; its
/// live words change only at 60, 30 and 10 seconds; the session is extended only when the service says so, and a late answer
/// after it has ended changes nothing.
@MainActor @Observable public final class SessionTimeoutModel {
    public enum Response: String, CaseIterable, Sendable { case accept = "accept after 2 seconds", refuse = "refuse after 2 seconds", late = "accept after 90 seconds, too late" }
    public static let sessionSeconds = 120
    public var response: Response = .accept
    public private(set) var now: Double
    public private(set) var ends: Double
    public private(set) var ended: Double?
    public private(set) var renewing = false
    public private(set) var refused = false
    public private(set) var announcement = ""
    public private(set) var extendedUntil: Double?
    private var announced: Set<Int> = []
    private var request = 0

    public init(now: Double) {
        self.now = now
        ends = now + Double(Self.sessionSeconds)
    }

    public var remaining: Int { max(0, Int((ends - now).rounded(.up))) }
    public var warningOpen: Bool { ended != nil || remaining <= 60 }
    public var countdown: String { "\(remaining / 60):\(remaining % 60 < 10 ? "0" : "")\(remaining % 60)" }

    /// The clock's tick: the countdown follows it; the announcement changes only at 60, 30 and 10 seconds.
    public func tick(_ time: Double) {
        now = time
        guard ended == nil else { return }
        if remaining == 0 {
            ended = ends
            renewing = false
            request += 1
            announcement = "You have been signed out"
            return
        }
        if let due = [60, 30, 10].first(where: { remaining <= $0 && !announced.contains($0) }) {
            for s in [60, 30, 10] where s >= due { announced.insert(s) }
            announcement = due == 60 ? "You will be signed out in 1 minute" : "You will be signed out in \(due) seconds"
        }
    }

    /// Asks the service; returns the delay after which `answer(_:)` should be called with the request number.
    public func staySignedIn() -> (request: Int, after: Double) {
        renewing = true
        refused = false
        announcement = "Asking to extend your session…"
        request += 1
        return (request, response == .late ? 90 : 2)
    }

    public func answer(_ asked: Int, at time: Double) {
        guard asked == request, ended == nil else { return }
        // The deadline decides, not the tick: an answer can arrive before the tick that says the session has ended.
        guard time < ends else { return tick(time) }
        renewing = false
        if response == .refuse {
            refused = true
            announcement = "Your session could not be extended. Copy your notes somewhere safe before the time runs out."
            return
        }
        now = time
        ends = time + Double(Self.sessionSeconds)
        announced = []
        announcement = ""
        extendedUntil = ends
    }

    public func signOut() {
        ended = now
        renewing = false
        request += 1
        announcement = "You have been signed out"
    }
}

public struct SessionTimeoutScreen: View {
    @State private var model = SessionTimeoutModel(now: Date().timeIntervalSince1970)
    @State private var notes = ""
    private let clock = Timer.publish(every: 1, on: .main, in: .common).autoconnect()
    public init() {}
    public var body: some View {
        Form {
            Section("Session timeout") {
                Text("An invented session of two minutes. The warning opens with one minute left. Choose what the simulated service answers when you ask to stay signed in.")
                Picker("The service will", selection: $model.response) {
                    ForEach(SessionTimeoutModel.Response.allCases, id: \.self) { Text($0.rawValue).tag($0) }
                }
                TextField("Notes", text: $notes, axis: .vertical)
                if let until = model.extendedUntil {
                    Text(verbatim: "Your session was extended until \(Date(timeIntervalSince1970: until).formatted(date: .omitted, time: .shortened))")
                }
            }
        }
        .onReceive(clock) { model.tick($0.timeIntervalSince1970) }
        .sheet(isPresented: .constant(model.warningOpen)) {
            VStack(alignment: .leading, spacing: 16) {
                if let ended = model.ended {
                    Text("You have been signed out").font(.title2).accessibilityAddTraits(.isHeader)
                    Text(verbatim: "Your session ended at \(Date(timeIntervalSince1970: ended).formatted(date: .omitted, time: .shortened)). Nothing was sent.")
                    Button("Start a new session") { model = SessionTimeoutModel(now: Date().timeIntervalSince1970) }
                } else {
                    Text("You will be signed out soon").font(.title2).accessibilityAddTraits(.isHeader)
                    Text(verbatim: "You will be signed out in \(model.countdown).").accessibilityHidden(true)
                    if model.refused { Text("Your session could not be extended. Copy your notes somewhere safe before the time runs out.").bold() }
                    Button(model.renewing ? "Asking to extend your session…" : "Stay signed in") {
                        // The reply belongs to the session that asked: a new session numbers its requests again.
                        let session = model
                        let (asked, after) = session.staySignedIn()
                        Task {
                            try? await Task.sleep(for: .seconds(after))
                            session.answer(asked, at: Date().timeIntervalSince1970)
                        }
                    }
                    .disabled(model.renewing)
                    Button("Sign out", action: model.signOut)
                }
                // The live words, changed only at 60, 30 and 10 seconds and once per outcome; the countdown above is hidden from
                // VoiceOver so it is not read every second.
                Text(verbatim: model.announcement).accessibilityAddTraits(.updatesFrequently)
            }
            .padding()
            .interactiveDismissDisabled()
        }
        .navigationTitle("Session timeout")
    }
}
