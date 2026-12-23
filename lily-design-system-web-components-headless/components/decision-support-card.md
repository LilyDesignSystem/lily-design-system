# DecisionSupportCard

`<lily-decision-support-card>`: a clinical decision support card in the CDS Hooks shape (spec/healthcare-ui item 4). Renders a light-DOM `<div class="decision-support-card" role="group">`; the element's children become the detail. Not a live region: whether a critical card interrupts is the consumer's choice.

- Element: `<lily-decision-support-card>`

## Override reasons

Give each card a stable, nonblank `card-id` when two cards can share the same wording. Without an ID, changing the summary, indicator or source label clears the choice.

Use unique, nonblank codes. An empty list allows dismissal without a reason. A list containing only blank codes still requires a choice, so dismissal stays blocked. Resetting the form or hiding its dismiss control clears the choice and error. Cancelling a reset preserves the choice.

## Usage

From the Storybook story, `components/decision-support-card.stories.ts`.

```html
<lily-decision-support-card
  summary="Penicillin allergy recorded"
  indicator="critical"
  indicator-label="Critical"
  source-label="Local formulary"
  suggestions='[{"id":"cancel","label":"Cancel amoxicillin","isRecommended":true}]'
  dismiss-label="Dismiss"
  override-reasons='[{"code":"aware","display":"Patient tolerated before"}]'
  override-reason-label="Reason for dismissing"
  override-reason-placeholder="Choose a reason"
  ><p>Amoxicillin is a penicillin.</p></lily-decision-support-card
>
```

## Attributes

summary, indicator (info | warning | critical -> data-indicator), indicator-label, source-label, source-href, suggestions (JSON [{id,label,isRecommended}]), links (JSON [{label,href}]), dismiss-label, override-reasons (JSON [{code,display}]), override-reason-label, override-reason-placeholder, label, card-id (which card this is, for example the CDS Hooks uuid with the patient's id). A change to any of them, or to class, is shown. A chosen reason belongs to one card: a new card-id, or without one a new summary, indicator or source, clears it, and so does a change that no longer offers it.

## Events

"suggestion" (detail { id }) and "dismiss" (detail { reason }), both bubbling. When reasons are offered, a dismissal without one is refused: the select is marked aria-invalid and focused, and no event fires.
