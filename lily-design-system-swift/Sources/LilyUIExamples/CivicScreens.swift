// Three civic screens, the native forms of the web apps' /report-a-streetlight (tasks.md P54-T4), /election-information (P54-T6)
// and /funding (P54-T8). A report gets a receipt only once the service accepts it, and the public view never shows the reporter;
// a partial count names no winner and the practice ballot says it is practice; money stays in its own currency and grant stages
// are never added together. ScreensTests checks the models. All of it is invented.

import Charts
import Foundation
import LilyUI
import Observation
import SwiftUI

// MARK: - Report a streetlight

@MainActor @Observable public final class StreetlightReportModel {
    public enum Step: Sendable { case report, check, received }
    public static let problems = ["out": "The light is out", "day-on": "The light is on during the day", "damaged": "The column is damaged"]

    public var street = ""
    public var landmark = ""
    public var problem = ""
    public var name = ""
    public var email = ""
    public var serviceAccepts = true
    public var emailWorks = true
    public private(set) var step: Step = .report
    public private(set) var errors: [String] = []
    public private(set) var submitError = ""
    public private(set) var reference = ""
    public private(set) var emailSent: Bool?
    public private(set) var caseOpen = true
    public private(set) var timeline: [String] = []

    public init() {}

    public var location: String {
        let s = street.trimmingCharacters(in: .whitespaces)
        return s.isEmpty ? "Near: \(landmark.trimmingCharacters(in: .whitespaces))" : s
    }

    /// Check your answers, or the problems in words, in the order of the fields.
    public func check() {
        var e: [String] = []
        if street.trimmingCharacters(in: .whitespaces).isEmpty && landmark.trimmingCharacters(in: .whitespaces).isEmpty {
            e.append("Enter a street address, or describe a landmark near the light")
        }
        if Self.problems[problem] == nil { e.append("Choose what is wrong with the light") }
        let mail = email.trimmingCharacters(in: .whitespaces)
        if !mail.isEmpty && !mail.contains("@") { e.append("Enter an email address in the correct format, like name@example.com") }
        errors = e
        if e.isEmpty { step = .check }
    }

    /// What the public sees: the location and the problem, never the reporter.
    public var publicPreview: [String] { [location, Self.problems[problem] ?? ""] }
    public var councilPreview: [String] {
        publicPreview + [name.isEmpty ? "Not given" : name, email.isEmpty ? "Not given: no receipt by email" : email]
    }

    /// Nothing was received when the service refuses, so there is no reference and no receipt.
    public func submit() {
        guard serviceAccepts else {
            submitError = "The council's service did not accept the report. Nothing has been sent. Try again, or call 0300 000 0000 (invented)."
            return
        }
        submitError = ""
        reference = "SL-20481"
        emailSent = email.isEmpty ? nil : emailWorks
        timeline = ["1 Dec 09:12: Reported by a resident"]
        caseOpen = true
        step = .received
    }

    public var emailWords: String {
        switch emailSent {
        case nil: "No email given, so no email was sent. Keep your reference."
        case true?: "A copy was sent to \(email)."
        case false?: "We could not send the email. Your report is still open; keep your reference."
        }
    }

    public func transfer() { timeline.append("2 Dec 08:30: Transferred from the Highways office to the street lighting contractor (invented)") }
    public func repaired() {
        timeline.append("4 Dec 15:00: Contractor marked it repaired")
        caseOpen = false
    }
    public func notFixed() {
        timeline.append("5 Dec 19:40: Resident replied: the light is still not working. Reopened.")
        caseOpen = true
    }
}

public struct StreetlightReportScreen: View {
    @State private var model = StreetlightReportModel()
    @State private var councilView = false
    public init() {}
    public var body: some View {
        Form {
            Section("Simulate the service") {
                Toggle("The service accepts reports", isOn: $model.serviceAccepts)
                Toggle("Confirmation emails are delivered", isOn: $model.emailWorks)
            }
            switch model.step {
            case .report:
                if !model.errors.isEmpty {
                    ErrorSummary(title: "There is a problem", problems: model.errors.map { .init($0, action: {}) })
                }
                Section("Where is the light, and what is wrong?") {
                    TextField("Street address", text: $model.street)
                    TextField("Or describe a landmark near it", text: $model.landmark)
                    Picker("What is wrong", selection: $model.problem) {
                        Text("Choose").tag("")
                        ForEach(StreetlightReportModel.problems.sorted(by: { $0.key < $1.key }), id: \.key) { Text($0.value).tag($0.key) }
                    }
                    TextField("Your name (only the council sees it)", text: $model.name)
                    TextField("Email for your receipt (only the council sees it)", text: $model.email)
                    Button("Continue", action: model.check)
                }
            case .check:
                Section("What the public sees") { ForEach(model.publicPreview, id: \.self) { Text(verbatim: $0) } }
                Section("What the council receives") { ForEach(model.councilPreview, id: \.self) { Text(verbatim: $0) } }
                Section {
                    if !model.submitError.isEmpty { Text(verbatim: model.submitError) }
                    Button("Send the report", action: model.submit)
                }
            case .received:
                Section("Report received") {
                    Text(verbatim: "Reference \(model.reference). Handled by the Highways office, Example Council (invented).")
                    Text("We will tell you within 5 working days what will happen next. Call 0300 000 0000, or ask at any library desk (invented), quoting your reference.")
                    Text(verbatim: model.emailWords)
                    Text(verbatim: "Status: \(model.caseOpen ? "Open" : "Marked repaired")")
                }
                Section("Case \(model.reference)") {
                    Toggle("Show the case as the council sees it", isOn: $councilView)
                    Text(verbatim: "Location: \(model.location). Problem: \(StreetlightReportModel.problems[model.problem] ?? "").")
                    if councilView { Text(verbatim: "Reported by \(model.name.isEmpty ? "a resident who gave no name" : model.name)\(model.email.isEmpty ? "" : ", \(model.email)")") }
                    ForEach(model.timeline, id: \.self) { Text(verbatim: $0) }
                    Button("The council transfers it", action: model.transfer)
                    Button("The contractor marks it repaired", action: model.repaired)
                    if !model.caseOpen { Button("The light is still not working", action: model.notFixed) }
                }
            }
        }
        .navigationTitle("Report a streetlight")
    }
}

// MARK: - Election information

@MainActor @Observable public final class ElectionModel {
    public struct Site: Sendable, Equatable { public let locality, name, hours, languages, access: String }
    public static let sites = [
        Site(locality: "Riverside", name: "Riverside Library (invented)", hours: "07:00 to 22:00", languages: "English, Welsh, Polish", access: "Step-free; a large-print ballot and a tactile voting device"),
        Site(locality: "Hillfoot", name: "Hillfoot Community Hall (invented)", hours: "07:00 to 22:00", languages: "English, Welsh", access: "Ramp at the side door; seating while you wait"),
    ]
    public var query = ""
    public private(set) var found: [Site]?
    public var practiceChoice = ""
    public private(set) var practiceDone = false
    public private(set) var declared = false

    public init() {}

    public func search() {
        let q = query.trimmingCharacters(in: .whitespaces).lowercased()
        found = Self.sites.filter { !q.isEmpty && $0.locality.lowercased().hasPrefix(q) }
    }

    public func castPractice() { if !practiceChoice.isEmpty { practiceDone = true } }

    public var tallies: [(candidate: String, votes: Int)] {
        declared
            ? [("A Candidate (invented)", 10120), ("B Candidate (invented)", 10890)]
            : [("A Candidate (invented)", 4210), ("B Candidate (invented)", 3980)]
    }

    public var publication: String {
        declared
            ? "Declared by the returning officer (invented). This is the official result."
            : "Provisional: 12 of 30 counting areas reported. Not a result; no winner yet."
    }

    /// The winner, only once declared: a partial count names none.
    public var elected: String? { declared ? tallies.max { $0.votes < $1.votes }?.candidate : nil }

    public func declare() { declared = true }
}

public struct ElectionInformationScreen: View {
    @State private var model = ElectionModel()
    public init() {}
    public var body: some View {
        List {
            Section("Where to vote") {
                TextField("Town or area", text: $model.query)
                Button("Find", action: model.search)
                if let found = model.found {
                    if found.isEmpty { Text(verbatim: "No polling place found for \"\(model.query)\". Check the spelling, or call 0300 000 0001 (invented).") }
                    ForEach(found, id: \.name) { s in
                        Text(verbatim: "\(s.name), \(s.locality). Open \(s.hours). Help in \(s.languages). \(s.access).")
                    }
                }
            }
            Section("Practice ballot: not a real vote") {
                if model.practiceDone {
                    Text(verbatim: "Practice finished: you chose \(model.practiceChoice). This was practice. Nothing was recorded or sent, and you have not voted.")
                } else {
                    Picker("Practice only: choose one", selection: $model.practiceChoice) {
                        Text("Not chosen").tag("")
                        Text("Apple (practice)").tag("Apple")
                        Text("Pear (practice)").tag("Pear")
                    }
                    Button("Cast practice vote", action: model.castPractice)
                }
            }
            Section("Riverside ward (invented)") {
                Text(verbatim: model.publication)
                ForEach(model.tallies, id: \.candidate) { t in
                    Text(verbatim: "\(t.candidate)\(model.elected == t.candidate ? ", elected" : ""): \(t.votes.formatted(.number.locale(Locale(identifier: "en_GB"))))")
                }
                if !model.declared { Button("Simulate the declaration", action: model.declare) }
            }
            Section("Proposals from residents") {
                Text("Benches along the river path (invented): submitted 2 May 2026; approved 14 June 2026; delivered 30 October 2026, six benches installed.")
                Text("Close Mill Lane to cars on Sundays (invented): submitted 9 May 2026; declined 1 July 2026. The lane is the only route to the care home; the committee will look at a crossing instead.")
            }
        }
        .navigationTitle("Election information")
    }
}

// MARK: - Funding

/// Money in minor units of its own currency, never converted.
public struct Money: Sendable, Equatable {
    public let currency: String
    public let minor: Int

    /// The amount in its own currency, formatted for a locale, with the currency's own number of decimals.
    public func formatted(_ locale: String = "en_GB") -> String {
        let style = Decimal.FormatStyle.Currency(code: currency, locale: Locale(identifier: locale))
        return (Decimal(minor) / pow(10, Self.minorDigits(currency))).formatted(style)
    }

    /// How many decimal places a currency has (JPY 0, GBP 2, KWD 3), from the platform's currency data, not a list of our own.
    public static func minorDigits(_ currency: String) -> Int {
        let formatter = NumberFormatter()
        formatter.numberStyle = .currency
        formatter.currencyCode = currency
        return formatter.maximumFractionDigits
    }
}

public struct Pledge: Sendable, Equatable {
    public let donor: String
    public let pledged: Money
    public let schedule: String
    public let payments: [Money]

    /// Received and outstanding in the pledge's own currency, and overpaid when more arrived (said, not hidden as zero).
    public func balance() -> (received: Money, outstanding: Money, overpaid: Money?) {
        let received = payments.reduce(0) { $0 + $1.minor }
        let left = pledged.minor - received
        let c = pledged.currency
        return (Money(currency: c, minor: received), Money(currency: c, minor: max(left, 0)), left < 0 ? Money(currency: c, minor: -left) : nil)
    }
}

public enum FundingData {
    public static let pledges = [
        Pledge(donor: "A Foundation (invented)", pledged: Money(currency: "EUR", minor: 10000), schedule: "Four quarterly payments of €25", payments: [Money(currency: "EUR", minor: 2500)]),
        Pledge(donor: "B Trust (invented)", pledged: Money(currency: "GBP", minor: 50000), schedule: "One payment", payments: []),
    ]
    /// Recommended, awarded and paid out are different stages, never added together.
    public static let grants: [(project: String, recommended: Money?, awarded: Money?, disbursed: Money?)] = [
        ("Reading club (invented)", Money(currency: "GBP", minor: 300000), Money(currency: "GBP", minor: 300000), Money(currency: "GBP", minor: 150000)),
        ("Winter warm space (invented)", Money(currency: "GBP", minor: 200000), nil, nil),
    ]
    /// A modelled estimate: never a count. Its version, units and interval travel with it.
    public static let estimate = "Children reached by the reading club by the end of 2027: an estimate of 1,200 children (80% interval 900 to 1,600), Reach model version 2.1 (invented), run 20 November 2026"
}

public struct FundingScreen: View {
    public init() {}
    public var body: some View {
        List {
            Section("Pledges, in their original currency") {
                ForEach(FundingData.pledges, id: \.donor) { p in
                    let b = p.balance()
                    Text(verbatim: "\(p.donor): pledged \(p.pledged.formatted()), \(p.schedule). Received \(b.received.formatted()), outstanding \(b.outstanding.formatted())\(b.overpaid.map { "; overpaid by \($0.formatted())" } ?? "").")
                }
            }
            Section("Grants by stage") {
                ForEach(FundingData.grants, id: \.project) { g in
                    Text(verbatim: "\(g.project): recommended \(g.recommended?.formatted() ?? "Not recommended"); awarded \(g.awarded?.formatted() ?? "Not awarded yet"); paid out \(g.disbursed?.formatted() ?? "Nothing paid out yet").")
                }
            }
            Section("A modelled estimate") {
                Chart {
                    BarMark(xStart: .value("Low", 900), xEnd: .value("High", 1600), y: .value("Estimate", "80% interval"))
                    PointMark(x: .value("Central", 1200), y: .value("Estimate", "80% interval"))
                }
                .chartXScale(domain: 0...2000)
                .frame(height: 80)
                .accessibilityLabel(Text(verbatim: FundingData.estimate))
                Text(verbatim: FundingData.estimate)
            }
        }
        .navigationTitle("Funding")
    }
}
