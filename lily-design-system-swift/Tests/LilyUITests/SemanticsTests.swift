// One test per accessibility decision the components make (spec/apple-swift, Testing). The rendered accessibility tree is
// tested by UI tests in the example app (tasks.md P44-T5).

import SwiftUI
import Testing

@testable import LilyUI

@Test func spokenJoinsConsumerTextWithALineBreakOnly() {
    #expect(LilySemantics.spoken("Error", "Enter a date") == "Error\nEnter a date")
    #expect(LilySemantics.spoken(nil, "", "Only") == "Only")
    #expect(LilySemantics.spoken(nil, "") == nil)
}

@Test func nestFocusKeysPreserveRowBoundaries() {
    let paths = [[], [""], ["", ""], ["a", "b"], ["a\u{1F}b"], ["a\u{1E}sb"], ["a\u{1F}", "b"], ["a", "\u{1F}b"], ["日本語", "🪷"]]
    let keys = paths.flatMap { level in
        [LilySemantics.nestOpenFocus(level: level), LilySemantics.nestBackFocus(level: level)]
    }
    #expect(Set(keys).count == 2 * paths.count)
}

@MainActor @Test func nestFocusGoesOnlyToTheRequestedButtonOncePerPress() {
    let back = LilySemantics.nestBackFocus(level: ["services"])
    let focus = NestFocus(key: back)
    #expect(!focus.take(LilySemantics.nestOpenFocus(level: ["services"])))
    #expect(focus.take(back))
    #expect(!focus.take(back))
    let nextPress = NestFocus(key: back)
    #expect(focus != nextPress)
    #expect(nextPress.take(back))
}

@Test func nestShowsOnlyTheDeepestOpenLevelAndRowsThatExist() {
    let known: Set<[String]> = [["appointments"], ["appointments", "clinics"], ["records"]]
    #expect(LilySemantics.nestShownPath(["appointments", "clinics"], known: known) == ["appointments", "clinics"])
    // A row that is not there: the deepest level that is.
    #expect(LilySemantics.nestShownPath(["appointments", "missing", "deeper"], known: known) == ["appointments"])
    #expect(LilySemantics.nestShownPath(["missing"], known: known) == [])
    #expect(LilySemantics.nestShownPath([], known: known) == [])

    #expect(LilySemantics.nestRowState(level: [], value: "appointments", path: []) == .shown)
    #expect(LilySemantics.nestRowState(level: [], value: nil, path: []) == .shown)
    #expect(LilySemantics.nestRowState(level: [], value: "appointments", path: ["appointments"]) == .onTheWay)
    #expect(LilySemantics.nestRowState(level: [], value: "records", path: ["appointments"]) == .hidden)
    #expect(LilySemantics.nestRowState(level: [], value: nil, path: ["appointments"]) == .hidden)
    #expect(LilySemantics.nestRowState(level: ["appointments"], value: "clinics", path: ["records"]) == .hidden)

    #expect(LilySemantics.nestLevelOpen(level: [], path: ["appointments"]))
    #expect(LilySemantics.nestLevelOpen(level: ["appointments"], path: ["appointments", "clinics"]))
    #expect(!LilySemantics.nestLevelOpen(level: ["records"], path: ["appointments"]))
    // The two focus keys of one level differ, and no two levels share one.
    #expect(LilySemantics.nestBackFocus(level: ["a"]) != LilySemantics.nestOpenFocus(level: ["a"]))
    #expect(LilySemantics.nestBackFocus(level: ["a", "b"]) != LilySemantics.nestBackFocus(level: ["a b"]))
}

@Test func railToggleSpeaksTheCollapseWordsWhileExpandedAndTheExpandWordsWhileCompact() {
    #expect(LilySemantics.railToggleLabel(expanded: true, expandLabel: "Expand", collapseLabel: "Collapse") == "Collapse")
    #expect(LilySemantics.railToggleLabel(expanded: false, expandLabel: "Expand", collapseLabel: "Collapse") == "Expand")
}

@Test func railLinkValueIsTheConsumersWordOnlyForTheCurrentPage() {
    #expect(LilySemantics.railLinkValue(current: true, currentLabel: "Current page") == "Current page")
    #expect(LilySemantics.railLinkValue(current: false, currentLabel: "Current page") == nil)
    #expect(LilySemantics.railLinkValue(current: true, currentLabel: nil) == nil)
    #expect(LilySemantics.railLinkValue(current: true, currentLabel: "") == nil)
}

@Test func railLinkDropsBlankStateAndKeepsLocalizedSpacing() {
    #expect(LilySemantics.railLinkValue(current: true, currentLabel: "\t\u{00A0}\u{3000}") == nil)
    #expect(LilySemantics.railLinkValue(current: true, currentLabel: "  現在のページ  ") == "  現在のページ  ")
}

@Test func blankPartsDoNotAddPausesToAnnouncementsOrStaticTags() throws {
    let message = "  تم الحفظ  "
    let spoken = try #require(
        LilySemantics.announcement(heading: "\u{00A0}", message: message, politeness: .assertive))
    #expect(String(spoken.characters) == message)
    #expect(spoken.accessibilitySpeechAnnouncementPriority == .high)
    #expect(LilySemantics.announcement(heading: "\t", message: "\u{3000}", politeness: .polite) == nil)
    #expect(LilySemantics.announcement(heading: nil, message: "\t\u{00A0}", politeness: .polite) == nil)
    #expect(LilySemantics.tagLabel(text: message, label: "\n", live: false) == message)
    #expect(LilySemantics.tagLabel(text: "\u{00A0}", label: message, live: false) == message)
}

@Test func fieldHintPutsTheErrorFirstThenTheDescriptionThenRequired() {
    #expect(
        LilySemantics.fieldHint(
            description: "For example, 15 3 1984", error: "Enter your date of birth", required: true,
            requiredLabel: "required") == "Enter your date of birth\nFor example, 15 3 1984\nrequired")
}

// Combobox's describedBy and invalid (tasks.md P96-T39): on Apple platforms a combobox is the platform control
// (mobile/components-mobile.tsv: Picker or Menu), placed in Field. The description is its hint, as describedBy is on the web,
// and the invalid state is the error, spoken first, since iOS has no invalid trait (mobile/semantics.tsv).
@Test func aComboboxInAFieldHearsItsDescriptionAndTheErrorFirst() {
    #expect(
        LilySemantics.fieldHint(description: "Type part of a name", error: nil, required: false, requiredLabel: nil)
            == "Type part of a name")
    #expect(
        LilySemantics.fieldHint(
            description: "Type part of a name", error: "Could not assign Sam Jones, Swansea", required: false,
            requiredLabel: nil) == "Could not assign Sam Jones, Swansea\nType part of a name")
}

@Test func fieldHintSaysRequiredOnlyWithTheConsumersWord() {
    #expect(LilySemantics.fieldHint(description: nil, error: nil, required: true, requiredLabel: nil) == nil)
    #expect(LilySemantics.fieldHint(description: nil, error: nil, required: false, requiredLabel: "required") == nil)
}

@Test func announcementPriorityFollowsPoliteness() throws {
    let assertive = try #require(
        LilySemantics.announcement(heading: "Saved", message: "Your changes were saved", politeness: .assertive))
    #expect(String(assertive.characters) == "Saved\nYour changes were saved")
    #expect(assertive.accessibilitySpeechAnnouncementPriority == .high)
    let polite = try #require(LilySemantics.announcement(heading: nil, message: "Loading", politeness: .polite))
    #expect(polite.accessibilitySpeechAnnouncementPriority == .default)
    #expect(LilySemantics.announcement(heading: nil, message: "Quiet", politeness: .off) == nil)
    #expect(LilySemantics.announcement(heading: nil, message: "", politeness: .assertive) == nil)
}

@MainActor @Test func componentsBuildWithoutDefaultText() {
    // Every text is the caller's; these compile only with the required words given.
    _ = WarningText(prefix: "Warning", text: "You can be fined up to £5,000")
    _ = LilyAlert(kind: .success, heading: "Saved", message: "Your changes were saved", politeness: .polite)
    _ = ErrorSummary(title: "There is a problem", problems: [.init("Enter your name") {}])
    _ = Field(label: "Name", error: "Enter your name", required: true, requiredLabel: "required") { TextField("", text: .constant("")) }
    _ = SummaryList(label: "Personal details") { SummaryListItem(term: "Name") { Text(verbatim: "Sam Okoro") } }
}

@Test func badgeSpeaksItsLabelOrElseItsText() {
    #expect(LilySemantics.badgeLabel(text: "3", label: "3 unread messages") == "3 unread messages")
    #expect(LilySemantics.badgeLabel(text: "New", label: nil) == "New")
    #expect(LilySemantics.badgeLabel(text: "New", label: "") == "New")
}

@Test func tagSpeaksTextThenLabelOrTheLabelAloneWhenLive() {
    #expect(LilySemantics.tagLabel(text: "High", label: "priority", live: false) == "High\npriority")
    #expect(LilySemantics.tagLabel(text: "Running", label: "Job status", live: true) == "Job status")
}

@Test func headingLevelsMapOneToOne() {
    #expect(HeadingLevel.allCases.map(LilySemantics.headingLevel) == [.h2, .h3, .h4, .h5, .h6])
    #expect(HeadingLevel(rawValue: 1) == nil)  // out of range is not representable, never clamped
    #expect(HeadingLevel(rawValue: 7) == nil)
}

@Test func chatComposerSendsTextStopsAReplyAndOtherwiseDoesNothing() {
    #expect(LilySemantics.chatComposerAction(text: "Is it open?", busy: false, disabled: false) == .send)
    #expect(LilySemantics.chatComposerAction(text: " \n\t", busy: false, disabled: false) == .none)
    #expect(LilySemantics.chatComposerAction(text: "", busy: true, disabled: false) == .stop)
    #expect(LilySemantics.chatComposerAction(text: "Is it open?", busy: true, disabled: false) == .stop)
    #expect(LilySemantics.chatComposerAction(text: "Is it open?", busy: false, disabled: true) == .none)
    #expect(LilySemantics.chatComposerAction(text: "", busy: true, disabled: true) == .none)
    #expect(LilySemantics.chatComposerReturnSends(shift: false, otherModifier: false, composing: false))
    #expect(!LilySemantics.chatComposerReturnSends(shift: true, otherModifier: false, composing: false))
    #expect(!LilySemantics.chatComposerReturnSends(shift: false, otherModifier: true, composing: false))
    #expect(!LilySemantics.chatComposerReturnSends(shift: false, otherModifier: false, composing: true))
}

@Test func streamingLabelStaysStableAcrossChunksAndRestarts() {
    for chunk in ["", "Op", "Open now"] {
        #expect(LilySemantics.streamingLabel(label: "Assistant", text: chunk, streaming: true) == "Assistant")
    }
    #expect(LilySemantics.streamingLabel(label: "Assistant", text: "Open now", streaming: false) == "Assistant\nOpen now")
    #expect(LilySemantics.streamingLabel(label: "\u{3000}", text: "New", streaming: true).isEmpty)
    #expect(LilySemantics.streamingLabel(label: nil, text: "  営業中  ", streaming: false) == "  営業中  ")
    #expect(LilySemantics.streamingLabel(label: "Assistant", text: "\n", streaming: false) == "Assistant")
}

@Test func streamingTextIsAnnouncedOncePolitelyWhenItSettles() {
    let settled = LilySemantics.streamingAnnouncement(wasStreaming: true, isStreaming: false, text: "Open until 18:00.")
    #expect(settled.map { String($0.characters) } == "Open until 18:00.")
    #expect(settled?.accessibilitySpeechAnnouncementPriority == .default)
    // Nothing while it moves, nothing when it starts, nothing for a reply that never streamed, nothing for no words.
    #expect(LilySemantics.streamingAnnouncement(wasStreaming: true, isStreaming: true, text: "Open") == nil)
    #expect(LilySemantics.streamingAnnouncement(wasStreaming: false, isStreaming: true, text: "") == nil)
    #expect(LilySemantics.streamingAnnouncement(wasStreaming: false, isStreaming: false, text: "Open") == nil)
    #expect(LilySemantics.streamingAnnouncement(wasStreaming: true, isStreaming: false, text: "") == nil)
    #expect(LilySemantics.streamingAnnouncement(wasStreaming: true, isStreaming: false, text: "\n\u{3000}") == nil)
}

@Test func blankSpeechPiecesDoNotCreatePausesOrEmptyAnnouncements() {
    #expect(LilySemantics.spoken("  ", "山田 太郎", "\t", "  A  ") == "山田 太郎\n  A  ")
    #expect(LilySemantics.spoken("\u{00A0}", "\n") == nil)
    #expect(LilySemantics.announcement(heading: nil, message: " ", politeness: .polite) == nil)
}

@Test func aBlankBadgeHasNoSpokenWhitespaceButCanStillHaveAName() {
    let blank = "\u{3000}\t\u{00A0}"
    #expect(LilySemantics.badgeLabel(text: blank, label: nil).isEmpty)
    #expect(LilySemantics.badgeLabel(text: blank, label: blank).isEmpty)
    #expect(LilySemantics.badgeLabel(text: blank, label: "  未読  ") == "  未読  ")
    #expect(LilySemantics.badgeLabel(text: "  三  ", label: blank) == "  三  ")
}

@Test func blankBadgeLabelKeepsTheVisibleText() {
    #expect(LilySemantics.badgeLabel(text: "3", label: " \u{00A0}") == "3")
    #expect(LilySemantics.badgeLabel(text: "3", label: "  三  ") == "  三  ")
}

@Test func fieldHintSkipsBlankPartsWithoutLosingTheErrorOrRequiredWord() {
    #expect(LilySemantics.fieldHint(description: " \u{00A0}", error: "入力してください", required: true, requiredLabel: "必須") == "入力してください\n必須")
    #expect(LilySemantics.fieldHint(description: "\t", error: " ", required: true, requiredLabel: "\n") == nil)
}

@Test func composerRecognizesTheSameBlankDraftsAsTheWeb() {
    #expect(LilySemantics.chatComposerAction(text: "\u{FEFF} \u{00A0}", busy: false, disabled: false) == .none)
    #expect(LilySemantics.chatComposerAction(text: "\u{0085}", busy: false, disabled: false) == .send)
    #expect(LilySemantics.chatComposerAction(text: "\u{200B}", busy: false, disabled: false) == .send)
    #expect(LilySemantics.chatComposerAction(text: "\u{FEFF}hello\u{FEFF}", busy: false, disabled: false) == .send)
}
