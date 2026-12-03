// The national identifier inputs and views (tasks.md P44-T4), a separate product from LilyUI as on the web: most apps need
// none. An input sets how the system treats what is typed (the keyboard, and no autocorrection, capitalisation, autofill or
// screenshot capture), and its traits are a value, so a test can assert them; it never validates. The app calls LilyCore's
// validator (validateNhsNumber) and shows the reason in its own words. A view speaks the identifier character by character, in
// the groups its separators make. Ported so far: England's NHS number. The rest follow the validators, family by family.

import LilyCore
import SwiftUI

/// How an identifier input asks for its text.
public struct IdentifierInputTraits: Sendable, Equatable {
    /// The keyboard to show where there is a software keyboard (iOS).
    public enum Keyboard: Sendable, Equatable {
        /// Digits only, for identifiers that are all digits.
        case numberPad
        /// Letters and digits, for identifiers with check letters.
        case asciiCapable
    }

    public let keyboard: Keyboard
    /// Always false: an identifier is not a word to correct.
    public let autocorrection: Bool
    /// Always false: no automatic capital letters.
    public let autocapitalization: Bool
    /// Always false: the system must not offer or remember it as autofill.
    public let autofill: Bool
    /// Always true: hidden from screenshots, the app switcher and widgets where the system redacts.
    public let privacySensitive: Bool

    public init(keyboard: Keyboard) {
        self.keyboard = keyboard
        autocorrection = false
        autocapitalization = false
        autofill = false
        privacySensitive = true
    }
}

extension View {
    /// Applies an identifier input's traits.
    @ViewBuilder func identifierInput(_ traits: IdentifierInputTraits) -> some View {
        let base = autocorrectionDisabled(!traits.autocorrection).privacySensitive(traits.privacySensitive)
        #if os(iOS)
            base
                .keyboardType(traits.keyboard == .numberPad ? .numberPad : .asciiCapable)
                .textInputAutocapitalization(.never)
                .textContentType(nil)
        #else
            base
        #endif
    }
}

/// The NHS number of England (and of Wales and the Isle of Man, which share the scheme): a text field for ten digits.
public struct EnglandNationalHealthServiceNumberInput: View {
    /// Digits only, nothing corrected, capitalised, offered or remembered.
    nonisolated public static let traits = IdentifierInputTraits(keyboard: .numberPad)

    let label: String
    let prompt: String?
    @Binding var text: String

    /// - Parameters:
    ///   - label: the field's accessible name ("NHS number").
    ///   - text: what is typed, kept as typed; validate it with `validateNhsNumber`.
    ///   - prompt: optional placeholder text.
    public init(label: String, text: Binding<String>, prompt: String? = nil) {
        self.label = label
        _text = text
        self.prompt = prompt
    }

    public var body: some View {
        TextField(text: $text, prompt: prompt.map { Text(verbatim: $0) }) { Text(verbatim: label) }
            .identifierInput(Self.traits)
    }
}

/// An NHS number shown as given, spoken one digit at a time.
public struct EnglandNationalHealthServiceNumberView: View {
    let number: String
    let label: String?

    /// - Parameters:
    ///   - number: the number as the app writes it ("943 476 5919"); its spaces become pauses.
    ///   - label: spoken first, naming the value ("NHS number").
    public init(_ number: String, label: String? = nil) {
        self.number = number
        self.label = label
    }

    public var body: some View {
        Text(verbatim: number)
            .accessibilityElement(children: .ignore)
            .accessibilityAddTraits(.isStaticText)
            .accessibilityLabel(spoken)
    }

    /// The label, then the number spelled out character by character.
    var spoken: Text {
        let digits = Text(verbatim: number).speechSpellsOutCharacters()
        guard let label, !label.isEmpty else { return digits }
        return Text(verbatim: "\(label) ") + digits
    }
}
