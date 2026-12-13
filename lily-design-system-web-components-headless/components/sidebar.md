# Sidebar

A complementary `<aside>` region for navigation menus, filters, or other supplementary content alongside the main content.

- Element: `<lily-sidebar>`

## Usage

From the Storybook story, `components/sidebar.stories.ts`.

```html
<lily-sidebar label="Navigation"
  ><nav>
    <a href="/dashboard">Dashboard</a><a href="/projects">Projects</a
    ><a href="/settings">Settings</a>
  </nav></lily-sidebar
>
```

## Attributes

- `label` — REQUIRED. Accessible name for the sidebar region, via aria-label.

## References

- `components/sidebar/index.md` (canonical contract)
- WAI-ARIA Complementary Role: https://www.w3.org/TR/wai-aria-1.2/#complementary
