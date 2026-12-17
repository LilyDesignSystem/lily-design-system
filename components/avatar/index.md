# Avatar

An avatar is a small picture or a person's initials that identifies them in a header, comment thread, chat, account menu or team list.

**Status:** stable — exercised in composed page flows under e2e and axe, beyond the per-component checks.

`Avatar` is the outer element: it carries the accessible name, from `alt`, and holds what the consumer chooses to show, an `AvatarImage` (a photo), an `AvatarText` (initials), or both. The component loads nothing and picks nothing: showing the initials when there is no photo, or when the photo fails to load, is the consumer's decision.

## Implementation Notes

- Renders a `<span class="avatar" role="img" aria-label>`, the name from `alt`
- Renders its children: `AvatarImage` and `AvatarText` are each `aria-hidden="true"`, so the name is read once
- Spreads `restProps` onto the root element for consumer customization

## Help

Use Avatar as the outer container for user avatars. Put an `AvatarImage` inside when there is a photo and an `AvatarText` with initials when there is not. Common scenarios include user profiles, comment threads, chat interfaces, account menus, and team member lists.

## Syntax

```svelte
<Avatar alt="...">
  <AvatarImage
    src="..."
    alt=""
  />
</Avatar>
```

## Usage

Avatar with a photo:

```svelte
<Avatar alt="Dr Sarah Mitchell">
  <AvatarImage
    src="/photos/sarah-mitchell.jpg"
    alt=""
  />
</Avatar>
```

Avatar with initials (no photo available):

```svelte
<Avatar alt="Nurse James Lee">
  <AvatarText>JL</AvatarText>
</Avatar>
```

Avatar group showing a care team:

```svelte
<AvatarGroup label="Care team">
  <Avatar alt="Dr Sarah Mitchell">
    <AvatarImage
      src="/photos/sarah-mitchell.jpg"
      alt=""
    />
  </Avatar>
  <Avatar alt="Nurse James Lee">
    <AvatarText>JL</AvatarText>
  </Avatar>
  <Avatar alt="Dr Priya Sharma">
    <AvatarText>PS</AvatarText>
  </Avatar>
</AvatarGroup>
```

## Props

| Prop           | Type            | Default    | Description                                                        |
| -------------- | --------------- | ---------- | ------------------------------------------------------------------ |
| `alt`          | `string`        | (required) | Accessible name of the person, set as `aria-label` on the `<span>` |
| `children`     | `slot`          | (required) | An `AvatarImage`, an `AvatarText`, or both                         |
| `...restProps` | HTML attributes |            | Additional attributes spread onto the outer `<span>` element       |

## Examples

Showing initials when a photo fails to load, decided by the consumer:

```svelte
<script>
  let failed = $state(false);
</script>

<Avatar alt="Alice Smith">
  {#if failed}
    <AvatarText>AS</AvatarText>
  {:else}
    <AvatarImage
      src="/team/alice.jpg"
      alt=""
      onerror={() => (failed = true)}
    />
  {/if}
</Avatar>
```

## Keyboard Interactions

- None -- this is a decorative/informational component, not interactive

## ARIA

- `role="img"` -- on the outer container, conveying that the entire avatar is an image representation
- `aria-label` -- set from the `alt` prop, providing the accessible name for the avatar
- `aria-hidden="true"` -- on `AvatarImage` and `AvatarText`, so the name is not read twice

## When to Use

- Use to display a user's visual identity, such as a profile photo or initials, in headers, comment threads, chat messages, or contact lists.
- Use with AvatarImage for a photo and AvatarText for initials when no image is available.
- Use in contexts where quick visual identification of people helps users navigate, such as team rosters or conversation threads.
- Use with the `alt` prop to provide an accessible name for the avatar via `aria-label`.

## When Not to Use

- Do not use for decorative icons or illustrations -- use Icon instead.
- Do not use for organisation logos or non-person images -- use Image with appropriate alt text.
- Do not use when only one avatar is shown alongside extended profile information -- use a Person component instead.

## Headless

This component provides `role="img"` and `aria-label` with zero visual styling. The consumer chooses what to show and is responsible for all CSS including circular framing, sizing, background color for initials, font styling, border, and shadow effects.

## Styles

The consumer provides all CSS styling. The component renders with a `.avatar` class for targeting. No default styles are included — this is a fully headless component.

## Testing

- Verify the component renders a `<span>` element with class `avatar` and `role="img"`
- Verify `aria-label` is set from the `alt` prop
- Verify the children render inside the `<span>`
- Verify pass-through attributes are applied

## Advice

- **Designers**: Maintain consistent avatar sizes throughout the application. Use a contrasting background color behind initials text to ensure legibility.
- **Developers**: Always provide the `alt` prop: it is the avatar's only accessible name. Give `AvatarImage` an empty `alt`, since the outer `Avatar` already names the person.

## Composition

Avatar follows a parent/child composition pattern:

- **Avatar** -- outer `<span>` container with `role="img"` and `aria-label` for the accessible name.
- **AvatarImage** -- `<img>` for a photo, `aria-hidden="true"`.
- **AvatarText** -- `<span>` with initials or short text, `aria-hidden="true"`.

## Related components

- `avatar-image` — an avatar indicator inside image such as a user photo
- `avatar-text` — an avatar indicator inner text such as a user name
- `avatar-group` — a group of avatar components

## Known limitations

None known.

## References

- WAI-ARIA Img Role: https://www.w3.org/TR/wai-aria-1.2/#img

---

Lily™ and Lily Design System™ are trademarks.
