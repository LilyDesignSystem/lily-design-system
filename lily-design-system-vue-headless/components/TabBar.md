# TabBar

A tab bar is a container for tab buttons using the ARIA tablist role. It provides ArrowLeft/ArrowRight keyboard navigation between tabs with Home/End keys to jump to first/last tabs, implementing the roving focus pattern. Each tab button controls a corresponding tabpanel.

Compound component: use with TabBarButton.

## Props

- `label`: string (required) -- accessible name applied via `aria-label`
- default slot (required) -- TabBarButton elements
- `...restProps`: unknown -- additional attributes spread onto the `<div>`

## Usage

```vue
<TabBar label="Settings">
  <TabBarButton
    :selected="activeTab === 'general'"
    controls="panel-general"
    @click="activeTab = 'general'">General</TabBarButton
  >
  <TabBarButton
    :selected="activeTab === 'advanced'"
    controls="panel-advanced"
    @click="activeTab = 'advanced'">Advanced</TabBarButton
  >
</TabBar>
```

## Keyboard Interactions

Tab enters at the selected tab, falling back to the first available tab. Left and Right move focus in the writing direction and wrap at the ends. A vertical tab list uses Up and Down. Home and End jump to the first and last available tabs.

Moving focus leaves the current panel open. Enter or Space activates the focused tab. Use `@click` to switch panels. Tab buttons default to `type="button"` so they can be used inside a form.

## ARIA

- `role="tablist"` -- identifies the container as a tab list widget
- `aria-label` -- provides the accessible name for the tab bar

## References

- WAI-ARIA Tabs Pattern: https://www.w3.org/WAI/ARIA/apg/patterns/tabs/
