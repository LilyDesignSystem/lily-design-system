// The identifier inputs and views (tasks.md P44-T4): each input's traits, and each view and input rendered.

import SwiftUI
import Testing

import LilyCore
@testable import LilyIdentifiers

@MainActor private func render(_ view: some View) -> Bool {
    ImageRenderer(content: view.frame(width: 320)).cgImage != nil
}

@Test func theNhsNumberInputAsksForDigitsAndKeepsThemPrivate() {
    let traits = EnglandNationalHealthServiceNumberInput.traits
    #expect(traits.keyboard == .numberPad)
    #expect(traits.autocorrection == false)
    #expect(traits.autocapitalization == false)
    #expect(traits.autofill == false)
    #expect(traits.privacySensitive == true)
}

@Test func everyIdentifierInputTurnsCorrectionAutofillAndCapturingOff() {
    for keyboard in [IdentifierInputTraits.Keyboard.numberPad, .asciiCapable] {
        let traits = IdentifierInputTraits(keyboard: keyboard)
        #expect(!traits.autocorrection && !traits.autocapitalization && !traits.autofill && traits.privacySensitive)
    }
}

@Test @MainActor func theNhsNumberInputAndViewRender() {
    #expect(render(EnglandNationalHealthServiceNumberInput(label: "NHS number", text: .constant("943 476 5919"))))
    #expect(render(EnglandNationalHealthServiceNumberInput(label: "NHS number", text: .constant(""), prompt: "10 digits")))
    #expect(render(EnglandNationalHealthServiceNumberView("943 476 5919", label: "NHS number")))
    #expect(render(EnglandNationalHealthServiceNumberView("943 476 5919")))
}

@Test func theInputDoesNotValidateTheAppDoes() {
    // The input keeps what is typed; the app asks LilyCore, which gives the reason.
    #expect(validateNhsNumber("943 476 5919") == .valid)
    #expect(validateNhsNumber("943 476 5918") == .invalid(.checksum))
}
