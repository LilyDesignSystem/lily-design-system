// Renders every LilyUI view with every built-in style and option, so each body and style runs (spec/apple-swift, Testing).
// What VoiceOver hears is tested through LilySemantics here and through the rendered accessibility tree in the example app's
// UI tests (tasks.md P44-T5).

import SwiftUI
import Testing

import LilyCore
@testable import LilyUI

@MainActor private func render(_ view: some View) -> Bool {
    let renderer = ImageRenderer(content: view.frame(width: 320))
    return renderer.cgImage != nil
}

private struct CustomWarningStyle: WarningTextStyle {
    func makeBody(configuration: WarningTextStyleConfiguration) -> some View {
        VStack { Text(verbatim: configuration.prefix); configuration.icon; configuration.message }
    }
}

private struct CustomAlertStyle: LilyAlertStyle {
    func makeBody(configuration: LilyAlertStyleConfiguration) -> some View {
        HStack { Text(verbatim: configuration.kind.rawValue); configuration.heading; configuration.message }
    }
}

private struct CustomErrorSummaryStyle: ErrorSummaryStyle {
    func makeBody(configuration: ErrorSummaryStyleConfiguration) -> some View {
        VStack { configuration.title; configuration.items }
    }
}

private struct CustomFieldStyle: FieldStyle {
    func makeBody(configuration: FieldStyleConfiguration) -> some View {
        VStack {
            configuration.label
            if configuration.required { Text(verbatim: "!") }
            configuration.description
            configuration.error
            configuration.control
        }
    }
}

private struct CustomItemStyle: SummaryListItemStyle {
    func makeBody(configuration: SummaryListItemStyleConfiguration) -> some View {
        HStack { configuration.term; configuration.value }
    }
}

@MainActor @Test func warningTextRendersWithAndWithoutAnIconInBothStyles() {
    #expect(render(WarningText(prefix: "Warning", text: "You can be fined")))
    #expect(render(WarningText(prefix: "Warning", text: "You can be fined") { Text(verbatim: "!") }))
    #expect(render(WarningText(prefix: "Warning", text: "Fined") { Text(verbatim: "!") }.warningTextStyle(CustomWarningStyle())))
    #expect(render(WarningText(prefix: "Warning", text: "Fined").warningTextStyle(.plain)))
}

@MainActor @Test func alertRendersEveryKindAndPoliteness() {
    for kind in AlertKind.allCases {
        for politeness in Politeness.allCases {
            #expect(render(LilyAlert(kind: kind, heading: "Heading", message: "Message", politeness: politeness)))
        }
    }
    #expect(render(LilyAlert(message: "No heading")))
    #expect(render(LilyAlert(message: "Custom").lilyAlertStyle(CustomAlertStyle())))
    #expect(render(LilyAlert(message: "Plain").lilyAlertStyle(.plain)))
}

@MainActor @Test func errorSummaryRendersWithProblemsAndWithoutFocus() {
    var chosen: [String] = []
    let problems = [ErrorSummary.Problem("Enter your name") { chosen.append("name") }]
    #expect(render(ErrorSummary(title: "There is a problem", problems: problems)))
    #expect(render(ErrorSummary(title: "There is a problem", problems: [], focusOnAppear: false)))
    #expect(render(ErrorSummary(title: "Custom", problems: problems).errorSummaryStyle(CustomErrorSummaryStyle())))
    #expect(render(ErrorSummary(title: "Plain", problems: problems).errorSummaryStyle(.plain)))
    problems[0].action()
    #expect(chosen == ["name"])
}

@MainActor @Test func fieldRendersEveryCombination() {
    #expect(render(Field(label: "Name") { TextField("", text: .constant("")) }))
    #expect(
        render(
            Field(label: "Name", description: "As on your passport", error: "Enter your name", required: true,
                  requiredLabel: "required") { TextField("", text: .constant("")) }))
    #expect(render(Field(label: "Name", required: true) { Toggle(isOn: .constant(true)) { EmptyView() } }.fieldStyle(CustomFieldStyle())))
    #expect(render(Field(label: "Name") { TextField("", text: .constant("")) }.fieldStyle(.plain)))
    // A combobox is the platform's Picker (mobile/components-mobile.tsv); Field gives it the description and error.
    #expect(
        render(
            Field(label: "Clinical lead", description: "Type part of a name", error: "Could not assign Sam Jones, Swansea") {
                Picker(selection: .constant("person-42")) {
                    Text(verbatim: "Sam Jones, Cardiff").tag("person-17")
                    Text(verbatim: "Sam Jones, Swansea").tag("person-42")
                } label: { EmptyView() }
                .pickerStyle(.menu)
            }))
}

@MainActor @Test func summaryListRendersItemsInBothStyles() {
    #expect(render(SummaryList(label: "Personal details") { SummaryListItem(term: "Name") { Text(verbatim: "Sam Okoro") } }))
    #expect(
        render(
            SummaryList(label: "Details") { SummaryListItem(term: "Name") { Text(verbatim: "Sam") } }
                .summaryListItemStyle(CustomItemStyle())))
    #expect(render(SummaryListItem(term: "Name") { Text(verbatim: "Sam") }.summaryListItemStyle(.plain)))
}

@MainActor @Test func changesAnnounceWithoutFailing() {
    let alert = LilyAlert(message: "Saved", politeness: .polite)
    alert.announce()
    alert.messageChanged(from: "Saving", to: "Saved")
    LilySemantics.errorChanged(from: nil, to: "Enter your name")
    LilySemantics.errorChanged(from: "Enter your name", to: nil)
}

@MainActor @Test func announcePostsWithoutFailing() {
    LilySemantics.announce(LilySemantics.announcement(heading: nil, message: "Saved", politeness: .polite))
    LilySemantics.announce(nil)
}

@Test func politenessHasThreeCases() {
    #expect(Politeness.allCases == [.assertive, .polite, .off])
}

private struct CustomBadgeStyle: BadgeStyle {
    func makeBody(configuration: BadgeStyleConfiguration) -> some View {
        HStack { Text(verbatim: configuration.kind.rawValue); configuration.text }
    }
}

private struct CustomTagStyle: TagStyle {
    func makeBody(configuration: TagStyleConfiguration) -> some View { configuration.text.italic() }
}

private struct CustomCardStyle: CardStyle {
    func makeBody(configuration: CardStyleConfiguration) -> some View { VStack { configuration.heading; configuration.content } }
}

private struct CustomInsetStyle: InsetTextStyle {
    func makeBody(configuration: InsetTextStyleConfiguration) -> some View { configuration.content.border(.secondary) }
}

@MainActor @Test func badgeRendersEveryKindInBothStyles() {
    for kind in BadgeKind.allCases { #expect(render(Badge("3", kind: kind, label: "3 unread messages"))) }
    #expect(render(Badge("New").badgeStyle(CustomBadgeStyle())))
    #expect(render(Badge("New").badgeStyle(.plain)))
    Badge("3", label: "3 unread").textChanged(from: "2", to: "3")
}

@MainActor @Test func railNavRendersExpandedCompactAndFixedWithItsLinks() {
    let home = URL(string: "https://example.org/")!
    for expanded in [true, false] {
        #expect(
            render(
                RailNav(label: "Main", expanded: .constant(expanded), expandLabel: "Expand", collapseLabel: "Collapse") {
                    RailLink(label: "Home", destination: home, current: true, currentLabel: "Current page", initials: "H")
                    RailLink(label: "Inbox", destination: home) { Image(systemName: "tray") }
                }))
    }
    #expect(
        render(
            RailNav(label: "Main", expanded: .constant(true), collapsible: false, expandLabel: "Expand", collapseLabel: "Collapse") {
                Image(systemName: "sidebar.left")
            } content: {
                RailLink(label: "Home", destination: home)
            }))
}

/// The height of a view once it has laid out as a live one does. NestNav learns which rows exist from a preference, so the
/// level its path names appears a pass after the first: macOS 27's ImageRenderer takes that pass, macOS 26's does not.
@MainActor private func height(_ view: some View) -> Int {
    let host = NSHostingView(rootView: view.frame(width: 320))
    for _ in 0..<5 {
        host.layoutSubtreeIfNeeded()
        RunLoop.main.run(until: Date(timeIntervalSinceNow: 0.02))
    }
    return Int(host.fittingSize.height.rounded())
}

/// Top level: one link and one button. Below "services": a back button and three links.
@MainActor private func services(_ path: [String]) -> some View {
    NestNav(label: "Services", path: .constant(path)) {
        NestList {
            NestListItem { Link("Urgent care", destination: URL(string: "https://example.org/urgent")!) }
            NestListItem(value: "services") {
                NestButton("All services")
                NestList(label: "All services") {
                    NestListItem { NestBackButton("Back", label: "Back to the top") }
                    NestListItem { Link("Appointments", destination: URL(string: "https://example.org/a")!) }
                    NestListItem { Link("Medicines", destination: URL(string: "https://example.org/m")!) }
                    NestListItem { Link("Test results", destination: URL(string: "https://example.org/t")!) }
                }
            }
        }
    }
}

@MainActor @Test func nestNavDrawsOnlyTheLevelShown() {
    // The level below, drawn alone: what an open level must look like, with nothing of the level above.
    let alone = height(
        NestNav(label: "Services", path: .constant([])) {
            NestList {
                NestListItem { Link("Appointments", destination: URL(string: "https://example.org/a")!) }
                NestListItem { Link("Medicines", destination: URL(string: "https://example.org/m")!) }
                NestListItem { Link("Test results", destination: URL(string: "https://example.org/t")!) }
            }
        })
    let back = height(Button {} label: { Text(verbatim: "Back").frame(minHeight: 44, alignment: .leading) })
    let top = height(services([]))
    let below = height(services(["services"]))
    #expect(top > 0)
    #expect(below == alone + back)
    // A path naming a row that is not there shows the deepest level that is: here the top.
    #expect(height(services(["missing"])) == top)
    #expect(height(services(["services", "missing"])) == below)
}

@MainActor @Test func liveTagKeepsOneSpokenCopyAndSkipsBlankUpdates() {
    let blank = "\t\u{00A0}\u{3000}"
    let tag = Tag("  新着  ", label: blank, live: true)
    #expect(LilySemantics.tagLabel(text: "  新着  ", label: blank, live: true) == "  新着  ")
    #expect(tag.spokenValue.isEmpty)
    #expect(tag.announcement(for: blank) == nil)
    #expect(tag.announcement(for: "  新着  ") == LilySemantics.announcement(heading: nil, message: "  新着  ", politeness: .polite))
    #expect(Tag(blank, label: "Status", live: true).spokenValue.isEmpty)
    #expect(Tag("Ready", label: "Status", live: true).spokenValue == "Ready")
    #expect(Tag("Ready", label: "Status").announcement(for: "Done") == nil)
    #expect(LilySemantics.tagLabel(text: blank, label: blank, live: false).isEmpty)
}

@MainActor @Test func tagRendersStaticAndLiveInBothStyles() {
    #expect(render(Tag("High", label: "priority")))
    #expect(render(Tag("Running", label: "Job status", live: true).tagStyle(CustomTagStyle())))
    #expect(render(Tag("Draft", label: "status").tagStyle(.plain)))
    Tag("Done", label: "Job status", live: true).textChanged(from: "Running", to: "Done")
    Tag("Done", label: "status").textChanged(from: "Draft", to: "Done")
}

@MainActor @Test func cardRendersWithAndWithoutHeadingAndLabel() {
    #expect(render(Card { Text(verbatim: "Body") }))
    #expect(render(Card(heading: "Appointment", headingLevel: .h2, label: "Next appointment") { Text(verbatim: "Body") }))
    #expect(render(Card(heading: "Custom") { Text(verbatim: "Body") }.cardStyle(CustomCardStyle())))
    #expect(render(Card(heading: "Plain") { Text(verbatim: "Body") }.cardStyle(.plain)))
}

@MainActor @Test func insetTextRendersInBothStyles() {
    #expect(render(InsetText { Text(verbatim: "It can take up to 8 weeks.") }))
    #expect(render(InsetText { Text(verbatim: "Custom") }.insetTextStyle(CustomInsetStyle())))
    #expect(render(InsetText { Text(verbatim: "Plain") }.insetTextStyle(.plain)))
}

private struct CustomObservationStyle: ObservationViewStyle {
    func makeBody(configuration: ObservationViewStyleConfiguration) -> some View {
        VStack {
            configuration.value
            configuration.flag
            Text(verbatim: configuration.interpretation ?? "-")
            Text(verbatim: configuration.observationStatus.rawValue)
        }
    }
}

@MainActor @Test func observationViewRendersEveryStatusAndPart() {
    for status in ObservationStatus.allCases {
        #expect(
            render(
                ObservationView(
                    value: "6.1", unit: "mmol/L", interpretation: "H", flagLabel: "High", range: "3.5 to 5.5 mmol/L",
                    ranges: [.init(label: "Critical", text: "above 6.5")], status: status, statusLabel: "Status words",
                    previousValue: "5.1", previousLabel: "was 5.1 until 3 Nov", label: "Potassium",
                    meter: try! MeterReading(value: 6.1, scale: MeterScale(min: 2.5, max: 6.5, low: 3.5, high: 5.5)))))
    }
    #expect(render(ObservationView(value: "4.2").observationViewStyle(CustomObservationStyle())))
    #expect(render(ObservationView(value: "4.2", interpretation: "N").observationViewStyle(.plain)))
    #expect(ObservationView(value: "4.2", unit: "mmol/L", label: "Potassium").spoken == "Potassium\n4.2\u{00A0}mmol/L")
}

@MainActor @Test func ageAndDurationViewsRenderAndParse() {
    #expect(render(AgeView("5 years 2 months", duration: "P5Y2M", label: "Age")))
    #expect(render(AgeView("3 weeks")))
    #expect(render(DurationView("3 days early", duration: "-P3D", label: "Delivery")))
    #expect(DurationView("3 days early", duration: "-P3D").parsed! == ("P3D", true))
    #expect(DurationView("1 year", duration: "P1Y").parsed == nil)
    #expect(DurationView.warnings("P1Y").count == 1)
    #expect(DurationView.warnings("PT90M").isEmpty)
    #expect(render(DurationView("90 minutes", duration: "PT90M")))
    // An empty value with no label still renders (and speaks nothing rather than crashing).
    #expect(render(AgeView("")))
    #expect(render(DurationView("", duration: "PT0S")))
}

private struct CustomAllergyStyle: AllergyRecordListItemStyle {
    func makeBody(configuration: AllergyRecordListItemStyleConfiguration) -> some View {
        VStack { configuration.substance; Text(verbatim: configuration.codes.severity ?? "-") }
    }
}

@MainActor @Test func allergyRecordListRendersEveryStatusAndItsItems() {
    let words = AllergyWords(
        subject: "Mother", substance: "Peanut", reaction: "Anaphylaxis", severity: "Severe", criticality: "High risk",
        clinicalStatus: "Active", verificationStatus: "Confirmed", type: "Allergy", category: "Food", updated: "3 Nov 2026")
    let codes = AllergyCodes(severity: "severe", criticality: "high", clinicalStatus: "active", verificationStatus: "confirmed")
    for status in AllergyListStatus.allCases {
        #expect(
            render(
                AllergyRecordList(status: status, statusLabel: "Status words", label: "Allergies") {
                    AllergyRecordListItem(words, codes: codes) { Link("Full record", destination: URL(string: "https://example.org")!) }
                    AllergyRecordListItem(AllergyWords(substance: "Latex"))
                }))
    }
    #expect(render(AllergyRecordList(status: .noneKnown, statusLabel: "No known allergies")))
    #expect(render(AllergyRecordListItem(words, codes: codes).allergyRecordListItemStyle(CustomAllergyStyle())))
    #expect(render(AllergyRecordListItem(AllergyWords(substance: "Latex")).allergyRecordListItemStyle(.plain)))
}

private struct CustomMedicationStyle: MedicationViewStyle {
    func makeBody(configuration: MedicationViewStyleConfiguration) -> some View {
        HStack { configuration.name; ForEach(Array(configuration.details.enumerated()), id: \.offset) { $0.element } }
    }
}

@MainActor @Test func medicationViewRendersPlainAndTallManNames() {
    #expect(render(MedicationView(name: "Paracetamol", strength: "500\u{00A0}mg", form: "tablet", label: "Medication")))
    #expect(
        render(
            MedicationView(
                nameSegments: [.init("hydr"), .init("OXY", tallMan: true), .init("zine")], strength: "25\u{00A0}mg",
                route: "oral", frequency: "twice a day", dosageText: "Take with food")))
    #expect(render(MedicationView(name: "Ibuprofen", strength: "200\u{00A0}mg").medicationViewStyle(CustomMedicationStyle())))
    #expect(render(MedicationView(name: "Ibuprofen").medicationViewStyle(.plain)))
    #expect(MedicationView().nameText == nil)
}

private struct CustomScoreStyle: EarlyWarningScoreViewStyle {
    func makeBody(configuration: EarlyWarningScoreViewStyleConfiguration) -> some View {
        HStack { configuration.score; Text(verbatim: configuration.band ?? "-") }
    }
}

@MainActor @Test func earlyWarningScoreViewRenders() {
    #expect(
        render(
            EarlyWarningScoreView(
                score: "7", system: "NEWS2", band: "high", bandLabel: "High clinical risk",
                escalation: "Call the critical care outreach team", label: "Early warning score")))
    #expect(render(EarlyWarningScoreView(score: "2").earlyWarningScoreViewStyle(CustomScoreStyle())))
    #expect(render(EarlyWarningScoreView(score: "0").earlyWarningScoreViewStyle(.plain)))
}

@MainActor @Test func decisionSupportCardRendersAndDismisses() {
    var dismissed: [String?] = []
    var suggested: [String] = []
    let url = URL(string: "https://example.org/guidance")!
    let full = DecisionSupportCard(
        summary: "Warfarin and aspirin together raise the risk of bleeding", indicator: .warning,
        indicatorLabel: "Warning", sourceLabel: "Local formulary", sourceURL: url,
        suggestions: [.init(id: "stop-aspirin", label: "Stop aspirin", isRecommended: true)],
        links: [(label: "Read the guidance", url: url)], dismissLabel: "Dismiss",
        overrideReasons: [.init(code: "patient-declined", display: "Patient declined")],
        overrideReasonLabel: "Reason", overrideReasonPlaceholder: "Choose a reason",
        overrideReasonError: "Choose a reason to dismiss", onSuggestion: { suggested.append($0) },
        onDismiss: { dismissed.append($0) }
    ) { Text(verbatim: "INR 3.4 on 20 Nov.") }
    #expect(render(full))
    full.dismiss()  // no reason chosen: refused
    #expect(dismissed.isEmpty)
    full.onSuggestion("stop-aspirin")
    #expect(suggested == ["stop-aspirin"])
    let simple = DecisionSupportCard(
        summary: "Consider a flu vaccine", indicator: .info, indicatorLabel: "Information", sourceLabel: "Guideline",
        dismissLabel: "Dismiss", onDismiss: { dismissed.append($0) })
    #expect(render(simple))
    simple.dismiss()
    #expect(dismissed == [nil])
    #expect(render(DecisionSupportCard(summary: "S", indicator: .critical, indicatorLabel: "Critical", sourceLabel: "Rule")))
    // Reasons without a label or placeholder still render (and warn).
    #expect(
        render(
            DecisionSupportCard(
                summary: "S", indicator: .info, indicatorLabel: "I", sourceLabel: "R", dismissLabel: "Dismiss",
                overrideReasons: [.init(code: "c", display: "Other")])))
    DecisionSupportCard(summary: "S", indicator: .info, indicatorLabel: "I", sourceLabel: "R").onSuggestion("x")
    DecisionSupportCard(summary: "S", indicator: .info, indicatorLabel: "I", sourceLabel: "R").onDismiss(nil)
}

@MainActor @Test func recordListRendersEveryStatusAndEntryState() {
    for status in RecordListStatus.allCases {
        #expect(
            render(
                RecordList(status: status, statusLabel: "Status words", label: "Immunisations", coverageLabel: "Last 5 years") {
                    RecordListItem(subjectLabel: "Mother", status: "completed", statusLabel: "Given", updatedLabel: "3 Nov 2026") {
                        Text(verbatim: "Influenza vaccine")
                    }
                    RecordListItem(entryState: .withheld, entryStateLabel: "Withheld at the patient's request") {
                        Text(verbatim: "Hidden")
                    }
                    RecordListItem(entryState: .enteredInError, entryStateLabel: "Entered in error") {
                        Text(verbatim: "Measles vaccine")
                    }
                }))
    }
    #expect(render(RecordList(status: .noneKnown, statusLabel: "No immunisations recorded")))
}

@MainActor @Test func narrativeExpansionBelongsToTheSectionKey() throws {
    var binding: Binding<Bool>?
    func view(_ key: String, _ title: String, open: Bool = false) -> some View {
        let section = InternationalPatientSummarySection(
            section: key, heading: title, narrativeLabel: "More", narrativeOpen: open,
            content: { EmptyView() }, narrative: { Text(verbatim: key) }
        )
        return section.narrativeDisclosure { expanded in
            let _ = binding = expanded
            Text(verbatim: title)
        }
    }
    let host = ImageRenderer(content: view("allergies", "Allergies"))
    #expect(host.cgImage != nil)
    let original = try #require(binding)
    #expect(!original.wrappedValue)
    original.wrappedValue = true
    host.content = view("allergies", "Allergies and intolerances")
    #expect(host.cgImage != nil)
    #expect(binding?.wrappedValue == true)
    host.content = view("medications", "Medicines")
    #expect(host.cgImage != nil)
    #expect(binding?.wrappedValue == false)
    host.content = view("problems", "Problems", open: true)
    #expect(host.cgImage != nil)
    #expect(binding?.wrappedValue == true)
}

@MainActor @Test func internationalPatientSummaryAddsMissingRequiredSections() throws {
    var chosen: [String] = []
    let headings = ["medications": "Medicines", "allergies": "Allergies", "problems": "Problems"]
    let summary = try InternationalPatientSummary(
        label: "Patient summary", sections: [.init(key: "allergies", heading: "Allergies", status: .noneKnown)],
        requiredHeadings: headings, omittedLabel: "Section missing from document", contentsLabel: "Contents",
        onSelectSection: { chosen.append($0) },
        banner: { Text(verbatim: "Sam Okoro, born 14 March 1984") },
        content: {
            InternationalPatientSummarySection(
                section: "allergies", heading: "Allergies", status: .noneKnown, statusPlacement: .list,
                narrativeLabel: "Document text", narrativeOpen: true,
                content: { AllergyRecordList(status: .noneKnown, statusLabel: "No known allergies") },
                narrative: { Text(verbatim: "No known drug allergies.") })
        },
        details: { Text(verbatim: "Created 20 November 2026") })
    #expect(render(summary))
    #expect(summary.contents.map(\.key) == ["allergies", "medications", "problems"])
    #expect(summary.contents.filter(\.added).map(\.key) == ["medications", "problems"])
    summary.onSelectSection("medications")
    #expect(chosen == ["medications"])
    let plain = try InternationalPatientSummary(
        label: "Summary", sections: [], requiredHeadings: headings, omittedLabel: "Missing") { EmptyView() }
    #expect(render(plain))
    let section = InternationalPatientSummarySection(
        section: "results", heading: "Results", status: .unavailable, statusLabel: "Not available yet")
    #expect(render(section))
    #expect(section.code == "30954-2")
    #expect(render(InternationalPatientSummarySection(section: "vital-signs", heading: "Vital signs") { Text(verbatim: "BP") }))
    // A narrative without its label still renders (and warns).
    #expect(
        render(
            InternationalPatientSummarySection(
                section: "patient-story", heading: "Patient story", narrativeOpen: true, content: { EmptyView() },
                narrative: { Text(verbatim: "Narrative") })))
}

// HC-C10: omitted sections use the app's headings and need words of their own.
@MainActor @Test func summaryUsesTheSuppliedHeadingAndOnlyChecksFallbacksForOmissions() throws {
    let headings = ["medications": "  薬  ", "allergies": "\u{3000}", "problems": "問題"]
    let summary = try InternationalPatientSummary(
        label: "Summary", sections: [IpsSectionEntry(key: "allergies", heading: "Allergies", id: "custom")],
        requiredHeadings: headings, omittedLabel: "Missing", contentsLabel: "Contents"
    ) { Text(verbatim: "Entry") }
    #expect(render(summary))
    #expect(summary.contents.map(\.heading) == ["Allergies", "  薬  ", "問題"])
    #expect(summary.contents.first?.id == "custom")
    #expect(throws: IpsSectionsError.heading) {
        try InternationalPatientSummary(
            label: "Summary", sections: [], requiredHeadings: headings, omittedLabel: "Missing"
        ) { EmptyView() }
    }
}

@MainActor @Test func internationalPatientSummaryThrowsForAMissingRequiredHeading() {
    // Checked arithmetic: an added section with no heading is invalid data, never an empty heading.
    #expect(throws: IpsSectionsError.heading) {
        try InternationalPatientSummary(
            label: "Summary", sections: [], requiredHeadings: ["medications": "Medicines"], omittedLabel: "Missing"
        ) { EmptyView() }
    }
}

@MainActor private func size(_ view: some View) -> CGSize {
    ImageRenderer(content: view.frame(width: 320)).nsImage?.size ?? .zero
}

// HC-C17: the list reads its entries from what it is given: an entry shows beside none known, and a refuted one, or an empty
// loop, leaves the status words. The heights say which, since the conflict words are the longer ones.
@MainActor @Test func noneKnownReadsItsEntries() {
    let conflict = String(repeating: "The record also says none are known. ", count: 12)
    func list(_ codes: [AllergyCodes]) -> some View {
        AllergyRecordList(status: .noneKnown, statusLabel: "None", conflictLabel: conflict) {
            ForEach(codes.indices, id: \.self) { AllergyRecordListItem(AllergyWords(substance: "Penicillin"), codes: codes[$0]) }
        }
    }
    let empty = size(list([])).height
    let refuted = size(list([AllergyCodes(verificationStatus: "refuted")])).height
    let entry = size(list([AllergyCodes()])).height
    #expect(empty > 0)
    #expect(refuted > empty)
    #expect(entry > refuted + 60)
    let records = size(RecordList(status: .noneKnown, statusLabel: "None", conflictLabel: conflict) { RecordListItem { Text("x") } })
    let inError = size(
        RecordList(status: .noneKnown, statusLabel: "None", conflictLabel: conflict) {
            RecordListItem(entryState: .enteredInError, entryStateLabel: "In error") { Text("x") }
        })
    #expect(records.height > inError.height + 60)
}

@MainActor @Test func formPartsRenderAndFollowTheSharedRules() throws {
    var date = "1949-02-03"
    let dateBinding = Binding(get: { date }, set: { date = $0 })
    #expect(render(DateField(label: "Date of birth", dayLabel: "Day", monthLabel: "Month", yearLabel: "Year", order: .dmy, value: dateBinding)))
    #expect(render(DateField(label: "Year", yearLabel: "Year", order: .mdy, precision: .year, value: dateBinding, description: "e.g.", error: "Enter it")))
    #expect(DateField.warnings(precision: .day, labels: [.year: "Year"]).count == 2)
    #expect(DateField.warnings(precision: .year, labels: [.year: "Year"]).isEmpty)

    var magnitude = "70", unit = "kg"
    let units = [QuantityUnit(value: "kg", label: "kilograms", min: 1, max: 400), QuantityUnit(value: "lb", label: "pounds", min: 2, max: 880)]
    #expect(render(QuantityInput(label: "Weight", magnitudeLabel: "Weight", unitLabel: "Unit", units: units, magnitude: Binding(get: { magnitude }, set: { magnitude = $0 }), unit: Binding(get: { unit }, set: { unit = $0 }), error: "Too heavy")))
    #expect(render(QuantityInput(label: "Height", magnitudeLabel: "Height", units: [units[0]], magnitude: Binding(get: { magnitude }, set: { magnitude = $0 }), unit: Binding(get: { unit }, set: { unit = $0 }))))
    #expect(try QuantityInput.problem(magnitude: "500", unit: "kg", units: units) == .aboveMaximum)
    #expect(try QuantityInput.problem(magnitude: "500", unit: "lb", units: units) == nil)
    #expect(try QuantityInput.problem(magnitude: "500", unit: "stone", units: units) == nil)

    var medicines = ["Ramipril"]
    let fieldset = RepeatableFieldset(
        legend: "Medicines", items: Binding(get: { medicines }, set: { medicines = $0 }), newItem: { "" },
        itemLegend: { "Medicine \($0)" }, addLabel: "Add", removeLabel: { "Remove \($0)" }, min: 1, max: 3,
        addedLabel: { "Added \($0)" }, removedLabel: { "Removed \($0)" }
    ) { item, _ in TextField("Name", text: item) }
    #expect(render(fieldset))
    #expect(RepeatableFieldset<String, Text>.allowed(count: 1, min: 1, max: 3) == (true, false))
    #expect(RepeatableFieldset<String, Text>.allowed(count: 3, min: 1, max: 3) == (false, true))
    #expect(RepeatableFieldset<String, Text>.allowed(count: 2, min: -1, max: nil) == (false, false))

    #expect(render(StepList(label: "Questions", steps: ["About you", "Medicines", "Check"], current: 1) { "\($0.rawValue)" }))
    #expect(StepList.statuses(count: 3, current: 1) == [.finished, .inProgress, .waiting])
    #expect(StepList.statuses(count: 2, current: -1) == [.waiting, .waiting])
}

@MainActor @Test func chatPartsRenderEveryState() {
    #expect(
        render(
            ChatList(label: "Conversation") {
                ChatListItem(current: true) {
                    ChatMessage(label: "Sam, 10:42: Is the clinic open?") {
                        Text(verbatim: "Sam")
                        Text(verbatim: "Is the clinic open?")
                    }
                }
                ChatListItem { ChatMessage { StreamingText("It is open", streaming: true, label: "Assistant") } }
            }))
    #expect(render(ChatList { ChatListItem { StreamingText("Done") } }))
    for state in ToolCallState.allCases {
        for open in [true, false] {
            #expect(
                render(
                    ToolCall(state: state, isExpanded: .constant(open)) {
                        ToolCallName("opening_hours")
                        ToolCallStatus(state.rawValue, state: state)
                    } content: {
                        ToolCallInput(label: "Input") { Text(verbatim: "{}") }
                        ToolCallOutput { Text(verbatim: "{}") }
                        ToolCallOutput(label: "Output") { Text(verbatim: "{}") }
                        ToolCallInput { Text(verbatim: "{}") }
                        ToolCallError("The tool timed out.")
                    }))
        }
    }
}

@MainActor @Test func composerReturnCannotStopAReply() {
    var sent: [String] = []
    var stops = 0
    for busy in [true, false] {
        let composer = ChatComposer(
            label: "Message", sendLabel: "Send", stopLabel: "Stop", text: .constant("Next"), busy: busy,
            onSend: { sent.append($0) }, onStop: { stops += 1 })
        composer.pressReturn()
        #expect(stops == (busy ? 0 : 1))
        if busy { composer.press() }
    }
    #expect(sent == ["Next"])
    #expect(stops == 1)
}

@MainActor @Test func chatComposerRendersSendStopAndDisabledAndItsButtonDoesWhatItSays() {
    var sent: [String] = []
    var stops = 0
    for busy in [false, true] {
        for disabled in [false, true] {
            #expect(
                render(
                    ChatComposer(
                        label: "Message", sendLabel: "Send", stopLabel: "Stop", text: .constant("Hi"), placeholder: "Ask",
                        minRows: 2, maxRows: 4, busy: busy, disabled: disabled, onSend: { sent.append($0) }) {
                            Text(verbatim: "+")
                        }))
        }
    }
    ChatComposer(label: "Message", sendLabel: "Send", stopLabel: "Stop", text: .constant("Hi"), onSend: { sent.append($0) }).press()
    ChatComposer(label: "Message", sendLabel: "Send", stopLabel: "Stop", text: .constant(" "), onSend: { sent.append($0) }).press()
    ChatComposer(
        label: "Message", sendLabel: "Send", stopLabel: "Stop", text: .constant("Hi"), busy: true, onSend: { sent.append($0) },
        onStop: { stops += 1 }
    ).press()
    ChatComposer(
        label: "Message", sendLabel: "Send", stopLabel: "Stop", text: .constant("Hi"), busy: true, disabled: true,
        onSend: { sent.append($0) }, onStop: { stops += 1 }
    ).press()
    #expect(sent == ["Hi"])
    #expect(stops == 1)
}

@Test func dateDraftKeepsAnEchoOnlyAtTheSamePrecision() {
    var draft = DateFieldDraft()
    draft.read("2024-02-29", at: .day)
    #expect(draft.parts.day == "29")
    draft.read("2024-02-29", at: .month)
    #expect(draft.parts == DateParts())
    draft.parts.month = "3"
    draft.read("", at: .month)
    #expect(draft.parts.month == "3")
    draft.read("", at: .day)
    #expect(draft.parts == DateParts())
    draft.parts = DateParts(year: "7", month: "2", day: "3")
    draft.read("0007-02-03", at: .day)
    #expect(draft.parts.year == "7")
    draft.read("1998", at: .year)
    #expect(draft.parts == DateParts(year: "1998"))
}

@MainActor @Test func dateWarningsRequireSpokenLabelsOnlyForShownParts() {
    let labels: [DateFieldPart: String] = [.day: "\u{3000}", .month: "\t\u{00a0}", .year: "  年  "]
    #expect(DateField.warnings(precision: .day, labels: labels).count == 2)
    #expect(DateField.warnings(precision: .month, labels: labels).count == 1)
    #expect(DateField.warnings(precision: .year, labels: labels).isEmpty)
    #expect(DateField.warnings(precision: .year, labels: [.year: " "]).count == 1)
}

@MainActor @Test func onlyAUnitMenuNeedsASpokenLabel() {
    #expect(QuantityInput.unitWarnings(count: 1, label: nil).isEmpty)
    #expect(QuantityInput.unitWarnings(count: 2, label: nil).count == 1)
    #expect(QuantityInput.unitWarnings(count: 2, label: "\t\u{3000}").count == 1)
    #expect(QuantityInput.unitWarnings(count: 2, label: "  単位  ").isEmpty)
}

@Test @MainActor func retiredRepeatableRowsCannotEditOrRemoveTheirNeighbours() {
    var values = ["A", "B", "C"]
    var created = 0
    let fieldset = RepeatableFieldset(
        legend: "Rows", items: Binding(get: { values }, set: { values = $0 }),
        newItem: { created += 1; return "D" }, itemLegend: { "Row \($0)" },
        addLabel: "Add", removeLabel: { "Remove \($0)" }, min: 1, max: 3
    ) { value, _ in TextField("Value", text: value) }
    let first = fieldset.rowBinding(0, rendered: values)
    let last = fieldset.rowBinding(2, rendered: values)
    first.wrappedValue = "edited"
    #expect(first.wrappedValue == "edited")
    fieldset.add(renderedCount: 3)
    #expect(created == 0)
    fieldset.remove(0, renderedCount: 3)
    first.wrappedValue = "stale"
    last.wrappedValue = "stale"
    #expect(last.wrappedValue == "C")
    fieldset.remove(0, renderedCount: 3)
    fieldset.remove(2, renderedCount: 2)
    #expect(values == ["B", "C"])
    fieldset.remove(1, renderedCount: 2)
    fieldset.remove(0, renderedCount: 1)
    fieldset.add(renderedCount: 1)
    fieldset.add(renderedCount: 1)
    #expect(created == 1)
    #expect(values == ["B", "D"])
}

@Test @MainActor func aFactoryFillingTheLastSlotSupersedesThePendingAdd() {
    var values = ["A"]
    var announcements = [Int]()
    let rows = RepeatableFieldset(
        legend: "Rows", items: Binding(get: { values }, set: { values = $0 }),
        newItem: { values.append("B"); return "stale" }, itemLegend: { "Row \($0)" },
        addLabel: "Add", removeLabel: { "Remove \($0)" }, max: 2,
        addedLabel: { announcements.append($0); return "" }
    ) { value, _ in TextField("Value", text: value) }
    rows.add(renderedCount: 1)
    #expect(values == ["A", "B"])
    #expect(announcements.isEmpty)
}

@Test @MainActor func aFactoryReplacingAnExistingRowCancelsTheAdd() {
    var values = ["A"]
    var announcements = [Int]()
    let rows = RepeatableFieldset(
        legend: "Rows", items: Binding(get: { values }, set: { values = $0 }),
        newItem: { values[0] = "B"; return "stale" }, itemLegend: { "Row \($0)" },
        addLabel: "Add", removeLabel: { "Remove \($0)" },
        addedLabel: { announcements.append($0); return "" }
    ) { value, _ in TextField("Value", text: value) }
    rows.add(renderedCount: 1)
    #expect(values == ["B"])
    #expect(announcements.isEmpty)
}

@Test @MainActor func addingARowStillSupportsItemsWithoutEquatable() {
    struct Row { var value: String }
    var values = [Row(value: "A")]
    let rows = RepeatableFieldset(
        legend: "Rows", items: Binding(get: { values }, set: { values = $0 }),
        newItem: { Row(value: "B") }, itemLegend: { "Row \($0)" },
        addLabel: "Add", removeLabel: { "Remove \($0)" }
    ) { row, _ in TextField("Value", text: row.value) }
    rows.add(renderedCount: 1)
    #expect(values.map(\.value) == ["A", "B"])
}

@Test @MainActor func rejectedRepeatableChangesDoNotAnnounceSuccess() {
    var announcements = [Int]()
    var values = ["A", "B"]
    var accepting = false
    let fieldset = RepeatableFieldset(
        legend: "Rows", items: Binding(get: { values }, set: { if accepting { values = $0 } }),
        newItem: { "C" }, itemLegend: { "Row \($0)" }, addLabel: "Add", removeLabel: { "Remove \($0)" },
        addedLabel: { announcements.append($0); return "" }, removedLabel: { announcements.append(-$0); return "" }
    ) { value, _ in TextField("Value", text: value) }
    fieldset.add(renderedCount: 2)
    fieldset.remove(0, renderedCount: 2)
    #expect(announcements.isEmpty)
    accepting = true
    fieldset.add(renderedCount: 2)
    fieldset.remove(1, renderedCount: 3)
    #expect(announcements == [3, -2])
}
