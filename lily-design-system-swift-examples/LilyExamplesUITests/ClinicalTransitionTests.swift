// P50-T6. The generated JSON is a resource of the UI test bundle alone.
import XCTest

final class ClinicalTransitionTests: XCTestCase {
    // HC-T1 HC-C16 HC-C12
    @MainActor func testMasked() throws { try runTransition("HC-T1") }
    // HC-T2 HC-C16 HC-C13
    @MainActor func testEnteredInError() throws { try runTransition("HC-T2") }
    // HC-T3 HC-C16
    @MainActor func testCorrected() throws { try runTransition("HC-T3") }
    // HC-T4 HC-C16
    @MainActor func testReplacement() throws { try runTransition("HC-T4") }
    // HC-T5 HC-C14
    @MainActor func testBlankWords() throws { try runTransition("HC-T5") }
    // HC-T6 HC-C17
    @MainActor func testConflict() throws { try runTransition("HC-T6") }
    // HC-T7 HC-C17
    @MainActor func testWithdrawnEntry() throws { try runTransition("HC-T7") }
    // HC-T8 HC-C15
    @MainActor func testNewCard() throws { try runTransition("HC-T8") }
    // HC-T9 HC-C15
    @MainActor func testReasonRemoved() throws { try runTransition("HC-T9") }
    // HC-T10 HC-C15
    @MainActor func testReasonRetained() throws { try runTransition("HC-T10") }

    private typealias Object = [String: Any]

    @MainActor private func elements(_ element: any XCUIElementSnapshot) -> [any XCUIElementSnapshot] {
        [element] + element.children.flatMap { elements($0) }
    }

    @MainActor private func runTransition(_ id: String) throws {
        continueAfterFailure = false
        let url = try XCTUnwrap(Bundle(for: Self.self).url(forResource: "clinical-transitions", withExtension: "json"))
        let table = try XCTUnwrap(JSONSerialization.jsonObject(with: Data(contentsOf: url)) as? [Object])
        let row = try XCTUnwrap(table.first { $0["id"] as? String == id })
        let steps = try XCTUnwrap(row["steps"] as? [Object])
        XCTAssertFalse(steps.isEmpty)
        let inputs = steps.map { $0.filter { ["props", "entries"].contains($0.key) } }
        let app = XCUIApplication()
        app.launchEnvironment["LILY_CLINICAL_STEPS"] = String(decoding: try JSONSerialization.data(withJSONObject: inputs), as: UTF8.self)
        app.launch()

        for (index, step) in steps.enumerated() {
            if index > 0 { app.buttons["step-\(index - 1)"].tap() }
            let context = "\(id) step \(index + 1)"
            let current = app.buttons["step-\(index)"]
            XCTAssertTrue(current.exists || current.waitForExistence(timeout: 5), context)
            let props = try XCTUnwrap(step["props"] as? Object)
            let expected = try XCTUnwrap(step["expect"] as? Object)
            let reasons = props["overrideReasons"] as? [[String: String]] ?? []
            func display(_ code: String) throws -> String {
                if code.isEmpty { return "No choice" }
                return try XCTUnwrap(reasons.first { $0["code"] == code }?["display"])
            }
            let wheel = app.pickerWheels.firstMatch
            if let action = step["act"] as? Object {
                if let code = action["choose"] as? String {
                    wheel.adjust(toPickerWheelValue: try display(code))
                } else {
                    XCTAssertEqual(action["dismiss"] as? Bool, true)
                    // A dismissal must not be what clears a stale selection.
                    let chosen = try XCTUnwrap(expected["chosen"] as? String)
                    XCTAssertEqual(wheel.value as? String, try display(chosen), context)
                    app.buttons[try XCTUnwrap(props["dismissLabel"] as? String)].tap()
                }
            }
            if let code = expected["chosen"] as? String {
                XCTAssertEqual(wheel.value as? String, try display(code), context)
            }
            if let sent = expected["dismissed"] {
                XCTAssertEqual(app.staticTexts["dismissal"].label, sent is NSNull ? "No dismissal" : try XCTUnwrap(sent as? String), context)
            }

            let tree = elements(try app.snapshot())
            let actual = tree.flatMap { [$0.label, $0.value as? String ?? "", $0.title] }.joined(separator: "\n")
            var shows = expected["shows"] as? [String] ?? []
            var hides = expected["hides"] as? [String] ?? []
            // Both mobile catalogs hide entries while unavailable. Keep this exception narrow and explicit.
            if id == "HC-T6" && index == 2 {
                XCTAssertEqual(props["status"] as? String, "unavailable")
                XCTAssertEqual(shows, ["Penicillin"])
                hides += shows + ["Conflicting record"]
                shows = ["Could not be loaded"]
            }
            for word in shows { XCTAssertTrue(actual.contains(word), "\(context) missing \(word) in \(actual)") }
            for word in hides { XCTAssertFalse(actual.contains(word), "\(context) retained \(word) in \(actual)") }
            if row["component"] as? String == "observation-view" {
                let spoken = try XCTUnwrap(tree.first { $0.identifier == "observation" }?.label)
                let fields = tree.filter { $0.identifier == "field" }.map(\.label)
                for word in shows {
                    // The label is spoken only. The previous result is struck through and its caption is spoken.
                    if word != props["previousValue"] as? String { XCTAssertTrue(spoken.contains(word), context + " speech: " + word) }
                    if word != props["label"] as? String { XCTAssertTrue(fields.contains { $0.contains(word) }, context + " style: " + word) }
                }
                if index == 0 && props["meterValue"] != nil {
                    XCTAssertTrue(fields.contains("meter") && fields.contains("[data-interpretation]"), context)
                }
            }
            for selector in expected["absent"] as? [String] ?? [] {
                XCTAssertTrue(["meter", "del", "[data-interpretation]"].contains(selector))
                XCTAssertFalse(actual.contains(selector), "\(context) retained \(selector)")
            }
        }
    }
}
