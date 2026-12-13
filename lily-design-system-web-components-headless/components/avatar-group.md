# AvatarGroup

A `<div role="group">` that semantically groups a set of Avatar components. No native element behaviour is worth deferring to for a plain `<div>`, so the custom element instance itself stands in for the wrapper (see lib/dom-utils.applySelfClassName). Purely presentational otherwise: overlap, spacing, and truncation are the consumer's CSS.

- Element: `<lily-avatar-group>`

## Usage

From the Storybook story, `components/avatar-group.stories.ts`.

```html
<lily-avatar-group label="Team members"
  ><span>AB</span><span>CD</span><span>EF</span></lily-avatar-group
>
```

## Attributes

- `label` — REQUIRED. Accessible name for the group, via aria-label.

## References

- `components/avatar-group/index.md` (canonical contract)
