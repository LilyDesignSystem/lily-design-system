// The rules of decision-support-card (components/decision-support-card, CDS Hooks cards). The urgency is always words; a
// dismissal that needs a reason and has none is refused; the app applies suggestions and enforces selectionBehavior.

public enum DecisionSupportIndicator: String, Sendable, CaseIterable {
    case info, warning, critical
}

/// What happens when the dismiss button is pressed.
public enum DismissOutcome: Equatable, Sendable {
    /// Dismissed, with the chosen reason's code, or nil when no reasons are offered.
    case dismissed(reason: String?)
    /// Refused: reasons are offered and none was chosen. Focus moves to the reasons.
    case refused
}

public enum DecisionSupportRules {
    /// The card's accessible name: the label, else the summary.
    public static func name(label: String?, summary: String) -> String {
        if let label, !label.allSatisfy(\.isWhitespace) { return label }
        return summary
    }

    /// Which card this is: the app's id (the CDS Hooks uuid with the patient's id), else what it says.
    public static func identity(cardId: String?, summary: String, indicator: DecisionSupportIndicator, sourceLabel: String) -> [String] {
        if let cardId, !cardId.allSatisfy(\.isWhitespace) { return [cardId] }
        return [summary, indicator.rawValue, sourceLabel]
    }

    /// Whether a dismissal goes ahead: the chosen reason must be one this card offers.
    public static func dismiss(offered: [String], chosen: String?) -> DismissOutcome {
        if offered.isEmpty { return .dismissed(reason: nil) }
        // A reason chosen on another card, or no longer offered, is no reason for this one.
        guard let chosen, !chosen.allSatisfy(\.isWhitespace), offered.contains(chosen) else { return .refused }
        return .dismissed(reason: chosen)
    }

    /// The reason picker's hint: the app's error words after a refused dismissal, else nothing.
    public static func reasonHint(refused: Bool, error: String?) -> String {
        guard refused, let error, !error.allSatisfy(\.isWhitespace) else { return "" }
        return error
    }

    public static func warnings(
        summary: String, indicatorLabel: String, sourceLabel: String, reasonsOffered: Bool = false,
        overrideReasonLabel: String? = nil
    ) -> [String] {
        var out: [String] = []
        if reasonsOffered, overrideReasonLabel?.allSatisfy(\.isWhitespace) ?? true {
            out.append("DecisionSupportCard: overrideReasons need an overrideReasonLabel to name the picker")
        }
        if summary.count > 140 { out.append("DecisionSupportCard: CDS Hooks keeps a summary under 140 characters") }
        if indicatorLabel.allSatisfy(\.isWhitespace) { out.append("DecisionSupportCard: an indicatorLabel is required, or urgency is colour alone") }
        if sourceLabel.allSatisfy(\.isWhitespace) { out.append("DecisionSupportCard: a sourceLabel is required") }
        return out
    }
}
