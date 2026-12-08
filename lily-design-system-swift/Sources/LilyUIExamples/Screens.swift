// The composed example screens: the native form of the web apps' composed pages (tasks.md P53, P54, P59, P61), each a flow that
// uses several components together, in the same invented data. ScreenCatalog lists them, as ExampleCatalog lists the
// components.

import SwiftUI

/// One composed screen: its route-like slug, its title, a one-line summary and the view.
public struct ExampleScreen: Identifiable, Sendable {
    public let slug: String
    public let title: String
    public let summary: String
    let make: @MainActor @Sendable () -> AnyView
    public var id: String { slug }

    /// The screen's live view.
    @MainActor public var view: AnyView { make() }
}

public enum ExampleScreens {
    /// Every composed screen, in the web apps' home-page order.
    @MainActor public static let all: [ExampleScreen] = [
        ExampleScreen(
            slug: "booking-change", title: "A booking that changes",
            summary: "Patient and clerk views of one appointment: a failed move, the original kept, the interpreter apart",
            make: { AnyView(BookingChangeScreen()) }),
        ExampleScreen(
            slug: "chat-interface", title: "Chat interface",
            summary: "A scripted conversation: a failed tool call in words, a reply announced once it settles, and Stop",
            make: { AnyView(ChatInterfaceScreen()) }),
        ExampleScreen(
            slug: "community-visits", title: "Community visits",
            summary: "Visits recorded offline, each confirmed only by its own receipt, with a clinic correction beside them",
            make: { AnyView(CommunityVisitsScreen()) }),
        ExampleScreen(
            slug: "election-information", title: "Election information",
            summary: "Where to vote, a practice ballot that says so, and results that name no early winner",
            make: { AnyView(ElectionInformationScreen()) }),
        ExampleScreen(
            slug: "fieldwork", title: "Fieldwork",
            summary: "An interview queue with each state in words, and a report that counts only what was received",
            make: { AnyView(FieldworkScreen()) }),
        ExampleScreen(
            slug: "find-patient", title: "Find a patient",
            summary: "Search by name or an exact NHS number; two identifiers on every result, nothing opened for you",
            make: { AnyView(FindPatientScreen()) }),
        ExampleScreen(
            slug: "flow-board", title: "Clinic flow board",
            summary: "Statuses and an overdue wait in words, nothing animated, updated only on Refresh",
            make: { AnyView(FlowBoardScreen()) }),
        ExampleScreen(
            slug: "funding", title: "Funding",
            summary: "Pledges in their own currency, grant stages never added together, and an estimate with its uncertainty",
            make: { AnyView(FundingScreen()) }),
        ExampleScreen(
            slug: "handover", title: "Handover rehearsal",
            summary: "An SBAR handover that sends nothing and says so, with a draft kept per patient",
            make: { AnyView(HandoverScreen()) }),
        ExampleScreen(
            slug: "immunization-coverage", title: "Immunization coverage",
            summary: "A population indicator with its denominator, four kinds of blank, and suppression kept everywhere",
            make: { AnyView(ImmunizationCoverageScreen()) }),
        ExampleScreen(
            slug: "observations-chart", title: "Observations chart",
            summary: "A vital sign over elapsed time with its readings, a dictated reading reviewed before it is added",
            make: { AnyView(ObservationsChartScreen()) }),
        ExampleScreen(
            slug: "patient-summary", title: "Patient summary",
            summary: "An International Patient Summary: allergies, medicines and problems, never blank",
            make: { AnyView(PatientSummaryScreen()) }),
        ExampleScreen(
            slug: "referral-pathway", title: "Referral pathway",
            summary: "Who is responsible from referral to discharge, a declined transfer that keeps the bed, and a follow-up owner",
            make: { AnyView(ReferralPathwayScreen()) }),
        ExampleScreen(
            slug: "registration", title: "Registration",
            summary: "A register for one-name and year-only patients, duplicates kept apart, and acting for a dependent",
            make: { AnyView(RegistrationScreen()) }),
        ExampleScreen(
            slug: "report-a-streetlight", title: "Report a streetlight",
            summary: "A resident report with an address or a landmark, a receipt only once accepted, and a right of reply",
            make: { AnyView(StreetlightReportScreen()) }),
        ExampleScreen(
            slug: "results-inbox", title: "Results inbox",
            summary: "Results to review with flags in words, a selection, and bulk actions",
            make: { AnyView(ResultsInboxScreen()) }),
        ExampleScreen(
            slug: "session-timeout", title: "Session timeout",
            summary: "A session warning that speaks at 60, 30 and 10 seconds, and is extended only when the service says so",
            make: { AnyView(SessionTimeoutScreen()) }),
        ExampleScreen(
            slug: "volunteering", title: "Volunteering",
            summary: "Two applicants for the last place: the server decides, a waiting list, and a real alternative",
            make: { AnyView(VolunteeringScreen()) }),
        ExampleScreen(
            slug: "ward-board", title: "Ward board",
            summary: "Bed states in words, one status line for changes, and a read-only snapshot",
            make: { AnyView(WardBoardScreen()) }),
    ]
}

/// A list of the composed screens, each opening in place.
public struct ScreenCatalog: View {
    let title: String

    public init(title: String) { self.title = title }

    public var body: some View {
        NavigationStack {
            List(ExampleScreens.all) { screen in
                NavigationLink {
                    screen.view
                } label: {
                    VStack(alignment: .leading, spacing: 4) {
                        Text(verbatim: screen.title).font(.headline)
                        Text(verbatim: screen.summary).font(.subheadline)
                    }
                }
            }
            .navigationTitle(title)
        }
    }
}
