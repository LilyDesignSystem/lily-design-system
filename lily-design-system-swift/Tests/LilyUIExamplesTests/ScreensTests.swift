// The composed example screens' models (tasks.md P59, P53-T1): the same rules the web apps' end-to-end tests check, here on the
// model that the screen draws, plus a render of each screen.

import LilyCore
import SwiftUI
import Testing

@testable import LilyUIExamples

@MainActor @Test func everyScreenIsListedOnceAndTheListRenders() {
    let slugs = ExampleScreens.all.map(\.slug)
    #expect(Set(slugs).count == slugs.count)
    #expect(ExampleScreens.all.allSatisfy { !$0.title.isEmpty && !$0.summary.isEmpty })
    for screen in ExampleScreens.all {
        #expect(ImageRenderer(content: screen.view.frame(width: 320, height: 900)).cgImage != nil, "\(screen.slug)")
    }
    #expect(ImageRenderer(content: ScreenCatalog(title: "Pages").frame(width: 320, height: 640)).cgImage != nil)
}

@MainActor @Test func thePatientSummaryRendersForEveryPatient() {
    for patient in DemoPatients.all {
        let screen = PatientSummaryScreen(model: PatientSummaryModel(patient: patient))
        #expect(ImageRenderer(content: screen.frame(width: 320, height: 900)).cgImage != nil, "\(patient.key)")
    }
}

@MainActor @Test func anEmptyAllergyListSaysWhyAndOnlyAConfirmedOneSaysNoneKnown() {
    let words = DemoPatients.all.map { PatientSummaryModel(patient: $0).allergyLabel }
    #expect(words == [
        "Known allergies", "No known allergies", "Known allergies", "Allergies not recorded",
        "Allergy record unavailable. This does not mean there are none.", "Known allergies", "No known allergies",
    ])
    for p in DemoPatients.all { #expect((p.allergies.status == .known) == !p.allergies.entries.isEmpty) }
}

@MainActor @Test func aRetryLoadsTheResultsOfThePatientItWasAskedFor() async {
    let model = PatientSummaryModel(delay: .milliseconds(10))
    await model.retryResults().value
    #expect(model.results == .known(patient: "r7k2", text: "Potassium 4.6 mmol/L, 3 November 2026."))
    #expect(model.resultsStatus == "Results loaded")
}

@MainActor @Test func aLateAnswerIsNeverShownUnderAnotherPatient() async {
    let model = PatientSummaryModel(delay: .milliseconds(50))
    let late = model.retryResults()
    #expect(model.resultsStatus == "Loading results for EXAMPLE, Alexandra")
    model.switchTo(DemoPatients.patient("q4m9")!)
    await late.value
    #expect(model.results == .unavailable)
    #expect(model.resultsStatus == "")
    #expect(model.switched == "Now showing EXAMPLE, Alexander, born 3 February 1979")
    await model.retryResults().value
    #expect(model.results == .known(patient: "q4m9", text: "Potassium 3.9 mmol/L, 5 November 2026."))
}

@Test func theDemoPatientsAreTheWebAppsAndAKeyNamesOneOrNone() {
    #expect(DemoPatients.all.map(\.key) == ["r7k2", "q4m9", "t8w3", "h2c6", "m5p1", "c9d4", "w3n8"])
    #expect(DemoPatients.patient("nobody") == nil)
    #expect(DemoPatients.patient(nil) == nil)
    #expect(DemoPatients.patient("w3n8")?.name == "ap Gruffydd, Si\u{00E2}n")
    #expect(DemoPatients.searchKey("  AP   Gruffydd ") == "ap gruffydd")
    #expect(DemoPatients.searchKey("Sia\u{0302}n") == DemoPatients.searchKey("Si\u{00E2}n"))
}

@Test func datesAndStrengthsAreWrittenAsTheWebAppsWriteThem() {
    #expect(PatientSummaryModel.born("1949-02-03") == "3 February 1949")
    #expect(PatientSummaryModel.strength(500) == "500 mg")
    #expect(PatientSummaryModel.strength(0.05) == "0.05 mg")
}

@MainActor @Test func aCaseOrUnicodeVariantOfAWelshNameFindsOneRecordInItsOwnSpelling() {
    for (family, given) in [("ap Gruffydd", "Si\u{00E2}n"), ("AP GRUFFYDD", "Sia\u{0302}n"), ("Ap  gruffydd ", "SI\u{00C2}N")] {
        let model = FindPatientModel()
        model.family = family
        model.given = given
        model.search()
        #expect(model.results?.map(\.name) == ["ap Gruffydd, Si\u{00E2}n"])
        #expect(model.heading == "1 patient matches")
    }
}

@MainActor @Test func anExactNhsNumberFindsOnePatientGroupedOrNot() {
    for typed in ["943 476 5927", "9434765927"] {
        let model = FindPatientModel()
        model.nhsNumber = typed
        model.searchNumber()
        #expect(model.results?.map(\.key) == ["h2c6"])
        #expect(model.nhsProblem == nil)
    }
}

@MainActor @Test func anInvalidNhsNumberIsKeptExplainedAndFindsNoOne() {
    let cases: [(String, NhsNumberProblem)] = [
        ("943 476 5928", .checksum), ("943 476 592", .length), ("943-476-59x7", .characters), ("", .empty),
    ]
    for (typed, problem) in cases {
        let model = FindPatientModel()
        model.nhsNumber = typed
        model.searchNumber()
        #expect(model.nhsProblem == problem)
        #expect(model.nhsNumber == typed)
        #expect(model.results == nil)
    }
    let model = FindPatientModel()
    model.nhsNumber = "943 476 5900"
    model.searchNumber()
    #expect(model.results == [])
    #expect(model.heading == "No patients match")
}

@MainActor @Test func possibleDuplicatesAreMarkedAndEveryDemoNumberIsValid() {
    let model = FindPatientModel()
    model.family = "Jones"
    model.given = "Mary"
    model.search()
    #expect(model.results?.filter(model.isPossibleDuplicate).count == 2)
    for p in DemoPatients.all { #expect(NhsNumberProblem.of(p.number) == nil, "\(p.number)") }
}

@MainActor @Test func theWardBoardSummarisesAChangeAndTheSnapshotNeverChanges() {
    let model = WardBoardModel()
    #expect(model.summary == "1 free, 1 being cleaned, of 4 beds")
    model.finishCleaning()
    #expect(model.summary == "2 free, 0 being cleaned, of 4 beds")
    #expect(WardBoardModel.summarise(WardBoardModel.snapshot) == "0 free, 1 being cleaned, of 4 beds")
    #expect(WardBoardModel.snapshot.first { $0.bed == "Bed 3" }?.stateWords == "Being cleaned")
}

@MainActor @Test func theChartPlotsElapsedTimeAndARevealedReadingMovesNothing() {
    let model = ObservationsChartModel()
    let before = model.readings.map { ObservationsChartModel.elapsed($0.time) }
    #expect(before == [0, 60, 240, 480, 720])
    #expect(model.latest.rate == 26)
    model.shown = ObservationsChartModel.all.count
    let after = model.readings.map { ObservationsChartModel.elapsed($0.time) }
    #expect(Array(after.prefix(5)) == before)
    #expect(after.last == 960)
    #expect(model.latest.rate == 16)
    #expect(model.latest.flag == nil)
}

@MainActor @Test func aDictatedReadingChangesTheChartOnlyOnConfirmAndByOneReading() {
    let model = ObservationsChartModel()
    model.choose("15")
    #expect(model.draft == "15")
    #expect(model.readings.count == 5)
    model.draft = "18"
    model.cancelDictation()
    #expect(model.draft == "")
    #expect(model.readings.count == 5)
    #expect(!model.confirmDictation())
    #expect(model.draftError.hasPrefix("Choose what was said"))
    #expect(model.readings.count == 5)
    model.choose("50")
    #expect(model.confirmLabel == "Confirm 50 breaths/min at 19:00")
    #expect(model.confirmDictation())
    #expect(model.dictationStatus == "Added 50 breaths/min at 19:00")
    #expect(model.readings.count == 6)
    #expect(model.readings.filter { $0.time == "19:00" }.map(\.rate) == [50])
    #expect(model.latest.flag == "High")
    #expect(model.latest.score == nil)
    #expect(!model.confirmDictation())
    #expect(model.readings.count == 6)
}

@MainActor @Test func theFlowBoardChangesOnlyOnRefreshAndSaysSoOnce() {
    let model = FlowBoardModel()
    #expect(model.appointments.filter(FlowBoardModel.overdue).map(\.patient) == ["NGUYEN, Linh"])
    #expect(model.coverage.hasPrefix("Riverside Clinic outpatients (invented), today only: 4 appointments"))
    #expect(model.summary == "")
    model.refresh()
    #expect(model.summary == "Updated: 2 waiting, 1 waiting over 20 minutes")
    #expect(model.appointments.last?.status == .arrived)
}

@MainActor @Test func aBulkActionNeedsASelectionAndSaysWhatItDidOnce() {
    let model = ResultsInboxModel()
    model.markReviewed()
    #expect(model.summary == "Select at least one result first.")
    model.selected = ["r3"]
    model.markReviewed()
    #expect(model.summary == "1 marked as reviewed.")
    #expect(model.results.first { $0.id == "r3" }?.reviewedBy == "Dr A. Rahman at 09:30")
    #expect(model.results.first { $0.id == "r1" }?.reviewedBy == nil)
    #expect(model.unreviewed == 2)
    #expect(model.selected.isEmpty)
}

@MainActor @Test func aHandoverDraftStaysWithItsPatientAndRehearsingSendsNothing() {
    let model = HandoverModel()
    model.setDraft("situation", "About the first person")
    model.patient = 1
    #expect(model.draft("situation") == "")
    model.setDraft("situation", "About the second person")
    model.patient = 0
    #expect(model.draft("situation") == "About the first person")
    model.rehearse()
    model.rehearse()
    #expect(model.message.hasPrefix("Rehearsal only. Nothing was sent"))
    #expect(model.draft("situation") == "About the first person")
}

@Test func coverageIsPublishedAsTheWebAppsPublishIt() {
    let cells = Coverage.rawReports.map(Coverage.publish)
    #expect(cells.map(\.kind) == ["coverage", "coverage", "coverage", "missing", "zero-denominator", "suppressed"])
    #expect(ImmunizationCoverageModel.words(cells[0]) == "80% (80 of 100)")
    #expect(ImmunizationCoverageModel.words(cells[1]) == "64% (80 of 125, estimated)")
    #expect(ImmunizationCoverageModel.words(cells[2]) == "0% (0 of 90)")
    #expect(ImmunizationCoverageModel.words(cells[5]) == "Suppressed: fewer than 5 children")
    let total = Coverage.total(cells)
    #expect(total.numerator == 160 && total.denominator == 315 && total.estimated)
    #expect(total.excluded == ["West", "Lakes", "Hills"])
    let csv = Coverage.csv(cells)
    #expect(csv.contains("Hills,suppressed,,,,\n"))
    #expect(csv.contains("East,reported,80,125,census projection for 2026,64%"))
}

@MainActor @Test func theFollowUpListIsShownOnlyToARoleAllowedToSeeTheDistrict() {
    let model = ImmunizationCoverageModel()
    let north = model.cells[0], east = model.cells[1], hills = model.cells[5]
    #expect(model.followUp(for: north) == .failure(.notAllowed("North")))
    model.role = .north
    #expect((try? model.followUp(for: north).get())?.count == 2)
    #expect(model.followUp(for: east) == .failure(.notAllowed("East")))
    #expect(model.followUp(for: hills) == .failure(.suppressed))
}

@MainActor @Test func fieldworkCountsOnlyWhatWasReceivedAndARevisionShowsItsDate() {
    let model = FieldworkModel()
    #expect(FieldworkModel.queue.filter { $0.state == .finalized }.count == 10)
    #expect(model.cells.map(FieldworkModel.words) == ["80%", "0%", "Unavailable: no report received"])
    model.revised = true
    #expect(FieldworkModel.words(model.cells[0]) == "64%")
    if case let .coverage(_, _, d, _) = model.cells[0] { #expect(d.revised == "20 November 2026") } else { Issue.record("North") }
    #expect(model.cells[2].kind == "missing")
}

@MainActor @Test func aVisitIsConfirmedOnlyByItsOwnReceiptAndTheServerKeepsOneCopy() {
    let model = CommunityVisitsModel()
    model.mode = .lose
    model.send("visit-1")
    #expect(model.visits[0].status == .sent)
    model.online = false
    model.send("visit-1")
    #expect(model.visits[0].status == .offline)
    model.online = true
    model.send("visit-1")
    #expect(model.serverCopies == ["visit-1"])
    model.mode = .hold
    model.send("visit-1")
    model.deliverHeld()
    #expect(model.visits[0].status == .confirmed)
    #expect(model.visits[1].status == .saved)
}

@MainActor @Test func aFailedRebookingLeavesTheAppointmentAsItWas() {
    let model = BookingChangeModel()
    model.requestMove()
    model.choice = "a"
    model.accept()
    #expect(model.current == "Tuesday 8 December at 10:30")
    #expect(model.movedFrom == nil)
    #expect(model.outcome.hasSuffix("Your appointment has not changed: it is still Tuesday 8 December at 10:30, UK time."))
    model.choice = "b"
    model.accept()
    #expect(model.current == "Friday 11 December at 14:00")
    #expect(model.movedFrom == "Tuesday 8 December at 10:30")
    #expect(model.history.count == 4)
}

@MainActor @Test func theServerDecidesTheLastPlaceAndOffersARealAlternative() {
    let model = VolunteeringModel()
    model.apply("Applicant A", "pack-6")
    #expect(model.outcomes["Applicant A"]?.state == .confirmed)
    model.apply("Applicant B", "pack-6")
    let b = model.outcomes["Applicant B"]
    #expect(b?.state == .waiting)
    #expect(b?.words.contains("waiting list, number 1") == true)
    #expect(b?.alternative?.id == "pack-13")
    #expect(model.views["Applicant B"]?.first?.places == 1)
    model.refresh("Applicant B")
    #expect(model.views["Applicant B"]?.first?.places == 0)
}

@MainActor @Test func aStreetlightReportGetsAReceiptOnlyOnceAcceptedAndThePublicNeverSeesTheReporter() {
    let model = StreetlightReportModel()
    model.check()
    #expect(model.errors == ["Enter a street address, or describe a landmark near the light", "Choose what is wrong with the light"])
    model.landmark = "the path behind the library, by the third bench"
    model.problem = "out"
    model.name = "Sam Example"
    model.email = "sam@example.com"
    model.check()
    #expect(model.step == .check)
    #expect(model.publicPreview == ["Near: the path behind the library, by the third bench", "The light is out"])
    #expect(model.councilPreview.contains("Sam Example"))
    model.serviceAccepts = false
    model.submit()
    #expect(model.reference.isEmpty && model.step == .check)
    model.serviceAccepts = true
    model.emailWorks = false
    model.submit()
    #expect(model.reference == "SL-20481")
    #expect(model.emailWords == "We could not send the email. Your report is still open; keep your reference.")
    model.transfer()
    model.repaired()
    #expect(!model.caseOpen)
    model.notFixed()
    #expect(model.caseOpen && model.timeline.count == 4)
}

@MainActor @Test func aPartialCountNamesNoWinnerAndThePracticeBallotSaysItIsPractice() {
    let model = ElectionModel()
    #expect(model.elected == nil)
    #expect(model.publication == "Provisional: 12 of 30 counting areas reported. Not a result; no winner yet.")
    model.declare()
    #expect(model.elected == "B Candidate (invented)")
    model.query = "riverside"
    model.search()
    #expect(model.found?.map(\.name) == ["Riverside Library (invented)"])
    model.castPractice()
    #expect(!model.practiceDone)
    model.practiceChoice = "Pear"
    model.castPractice()
    #expect(model.practiceDone)
}

@Test func moneyStaysInItsOwnCurrencyAndAPledgeBalanceComesFromItsPayments() {
    let a = FundingData.pledges[0].balance()
    #expect(FundingData.pledges[0].pledged.formatted() == "€100.00")
    #expect(a.received.formatted() == "€25.00" && a.outstanding.formatted() == "€75.00" && a.overpaid == nil)
    let b = FundingData.pledges[1].balance()
    #expect(b.received.formatted() == "£0.00" && b.outstanding.formatted() == "£500.00")
    let over = Pledge(donor: "C", pledged: Money(currency: "GBP", minor: 100), schedule: "", payments: [Money(currency: "GBP", minor: 150)]).balance()
    #expect(over.outstanding.minor == 0 && over.overpaid?.minor == 50)
    #expect(FundingData.grants[1].awarded == nil)
    let jpy: Int = Money.minorDigits("JPY"), gbp: Int = Money.minorDigits("GBP"), kwd: Int = Money.minorDigits("KWD")
    #expect(jpy == 0)
    #expect(gbp == 2)
    #expect(kwd == 3)
}

@MainActor @Test func aRegistrationKeepsWhatIsKnownAndInventsNothing() {
    let model = RegistrationModel()
    model.name = "Amara"
    model.year = "1987"
    model.search()
    #expect(model.results?.map(\.key) == ["p1", "p2"])
    #expect(model.results?[0].nameWords == "Amara (one name)")
    #expect(model.results?[0].bornWords == "1987 (year only)")
    #expect(model.results?[1].bornWords == "June 1987 (day not known)")
    #expect(model.results?.allSatisfy(RegistrationModel.possibleDuplicate) == true)
    model.acting = .child
    model.share()
    #expect(model.shared.hasPrefix("Shared Ama Example's immunization record"))
    model.acting = .yourself
    #expect(model.shared == "")
    #expect(model.heading == "Your records")
}

@MainActor @Test func aDeclinedTransferKeepsTheBedAndTheRecordSaysSoAfterARefresh() {
    let model = ReferralPathwayModel()
    #expect(model.shown.owner == "Dr A Example, GP (invented)")
    model.admit()
    model.requestTransfer()
    #expect(model.shown.location == "Ward 4, bed 2, Riverside Hospital (invented)")
    #expect(model.shown.owner == "Ward 7 nurse in charge (invented)")
    model.decline()
    model.refresh()
    #expect(model.shown.location == "Ward 4, bed 2, Riverside Hospital (invented)")
    #expect(model.shown.next == "Ask the bed manager for another cardiology bed")
    #expect(model.history.last == "9 Dec 09:05: Ward 7 declined the transfer; still in Ward 4, bed 2")
    model.reviewAll()
    #expect(model.reviewedBy != nil)
}

@MainActor @Test func theSessionWarningSpeaksAt60_30And10AndALateAnswerChangesNothing() {
    let model = SessionTimeoutModel(now: 0)
    var spoken: [String] = []
    for t in stride(from: 1.0, through: 115, by: 1) {
        model.tick(t)
        if spoken.last != model.announcement && !model.announcement.isEmpty { spoken.append(model.announcement) }
    }
    #expect(!model.warningOpen == false)
    #expect(spoken == ["You will be signed out in 1 minute", "You will be signed out in 30 seconds", "You will be signed out in 10 seconds"])
    #expect(model.countdown == "0:05")
    model.response = .late
    let asked = model.staySignedIn()
    model.tick(121)
    #expect(model.ended != nil)
    model.answer(asked.request, at: 205)
    #expect(model.ended != nil)
    #expect(model.extendedUntil == nil)
}

@MainActor @Test func anAnswerAfterTheDeadlineDoesNotExtendEvenBeforeATickSaysSo() {
    let model = SessionTimeoutModel(now: 0)
    model.tick(70)
    let asked = model.staySignedIn()
    // P65-T11: the deadline is 120, and no tick has run since 70.
    model.answer(asked.request, at: 121)
    #expect(model.ended == 120)
    #expect(model.extendedUntil == nil)
}

@MainActor @Test func aRefusalKeepsTheWarningAndASuccessExtendsTheSession() {
    let model = SessionTimeoutModel(now: 0)
    model.tick(70)
    model.response = .refuse
    let refused = model.staySignedIn()
    model.answer(refused.request, at: 72)
    #expect(model.refused && model.warningOpen && model.extendedUntil == nil)
    model.response = .accept
    let ok = model.staySignedIn()
    model.answer(ok.request, at: 74)
    #expect(model.extendedUntil == 194)
    #expect(!model.warningOpen)
}

@Test func eachRecordCarriesItsOwnClinicalFactsAndAMissingOneStaysMissing() throws {
    let allergy = { (key: String) in DemoPatients.patient(key)!.allergies.entries[0] }
    #expect(allergy("r7k2").verification?.value == "confirmed")
    #expect(allergy("t8w3").verification?.value == "unconfirmed")
    #expect(allergy("c9d4").severity == nil)
    #expect(allergy("c9d4").updated == nil)
    #expect(DemoPatients.patient("c9d4")!.medicines[0].route == nil)
    #expect(DemoPatients.patient("t8w3")!.medicines[0].form == "capsule")
}

@MainActor @Test func chatReplyStreamsWordByWordAndStopKeepsWhatArrived() {
    let model = ChatConversationModel()
    #expect(model.messages.count == 2)
    model.draft = "Is it open?"
    model.send("  Is it open?\n")
    #expect(model.draft.isEmpty)
    #expect(model.messages.last?.text == "Is it open?")
    #expect(model.streaming)
    #expect(model.step())
    #expect(model.streamed == "This ")
    #expect(model.step())
    model.finish(stopped: true)
    #expect(!model.streaming)
    #expect(model.messages.last == .init(id: 4, author: .assistant, text: "This is ", stopped: true))
    #expect(!model.step())
    // The next reply runs to its end and is not marked stopped.
    model.send("And Sunday?")
    while model.step() {}
    #expect(model.messages.last?.text == ChatConversationModel.replies[1])
    #expect(model.messages.last?.stopped == false)
}
