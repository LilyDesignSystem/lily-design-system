import Testing

@testable import LilyCore

@Test func wheelTypeaheadDiscardsUnrepresentableIntervals() {
    for (start, end) in [(Int.min, Int.max), (Int.max, Int.min)] {
        let previous = WheelTypeahead(prefix: "m", at: start)
        #expect(nextWheelPrefix(previous, key: "j", now: end) == WheelTypeahead(prefix: "j", at: end))
    }
}
