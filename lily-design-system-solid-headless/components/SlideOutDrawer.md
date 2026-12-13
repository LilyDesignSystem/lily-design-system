# SlideOutDrawer

A headless slide-out drawer that renders a modal `<dialog>` (opened with showModal()) which slides in from the side of the screen. When open, it can be dismissed with the Escape key. Commonly used for navigation menus, filters, settings panels, or secondary content in mobile and web applications.

## Props

- `class` — string, optional. CSS class name.
- `label` — string, required. Accessible label for the dialog via aria-label.
- `open` — boolean, default false. Whether the drawer is visible; controlled via open + onOpenChange.
- `children` — JSX.Element, required. The drawer content.
- `...restProps` — additional HTML attributes spread onto the `<dialog>`.

## Usage

```tsx
<SlideOutDrawer
  label="Menu"
  open={isOpen}
  onOpenChange={setIsOpen}
>
  <nav>Menu content</nav>
</SlideOutDrawer>
```

```tsx
<SlideOutDrawer
  label="Navigation menu"
  open={isOpen}
  onOpenChange={setIsOpen}
>
  <nav>
    <ul>
      <li>
        <a href="/">Home</a>
      </li>
    </ul>
  </nav>
  <button onClick={() => setIsOpen(false)}>Close</button>
</SlideOutDrawer>
```

```tsx
<SlideOutDrawer
  label="Settings panel"
  open={settingsOpen}
  onOpenChange={setSettingsOpen}
>
  <h2>Settings</h2>
  <form>
    <label>
      <input type="checkbox" /> Enable notifications
    </label>
  </form>
</SlideOutDrawer>
```

## Keyboard

- Escape: closes the drawer (keydown or the native cancel event)
- Tab: stays inside while open (showModal())

## Accessibility

- role="dialog" provided natively by the `<dialog>` element
- aria-label describes the drawer purpose
- aria-modal="true" is true: showModal() makes the page behind inert and traps Tab
- focus moves inside on open and returns to the opener on close
- tabindex="-1" allows the dialog to receive programmatic focus
- WCAG 2.2 AAA: properly labeled modal with keyboard dismissal

## Internationalization

- The label prop externalizes the accessible label string
- No hardcoded user-facing strings

## References

- WAI-ARIA Dialog (Modal) Pattern: https://www.w3.org/WAI/ARIA/apg/patterns/dialog-modal/
- WAI-ARIA dialog role: https://www.w3.org/TR/wai-aria-1.2/#dialog
