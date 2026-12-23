# DecisionSupportCard

DecisionSupportCard: a clinical decision support card in the CDS Hooks shape (spec/healthcare-ui item 4). Not a live region: whether a critical card interrupts is the consumer's choice. Props and rules: DecisionSupportCard.md.

## Override reasons

Give each card a stable, nonblank `cardId` when two cards can share the same wording. Without an ID, changing the summary, indicator or source label clears the choice.

Use unique, nonblank codes. An empty list allows dismissal without a reason. A list containing only blank codes still requires a choice, so dismissal stays blocked. Resetting the form or hiding its dismiss control clears the choice and error. Cancelling a reset preserves the choice.
