# TabBar

A tab bar is a container for tab buttons using the ARIA tablist role. It provides ArrowLeft/ArrowRight keyboard navigation between tabs with Home/End keys to jump to first/last tabs, implementing the roving focus pattern. Each tab button controls a corresponding tabpanel.

Compound component: use with TabBarButton.

## Props

- `label`: string (required) -- accessible name applied via `aria-label`
- `children`: ReactNode (required) -- TabBarButton elements
- `...restProps`: unknown -- additional attributes spread onto the `<div>`

## Usage

```tsx
import { useState } from "react";
import TabBar from "./TabBar";
import TabBarButton from "./TabBarButton";
import TabPanel from "./TabPanel";

export function Settings() {
  const [activeTab, setActiveTab] = useState("general");
  return (
    <>
      <TabBar label="Settings">
        <TabBarButton
          id="tab-general"
          selected={activeTab === "general"}
          controls="panel-general"
          onClick={() => setActiveTab("general")}
        >
          General
        </TabBarButton>
        <TabBarButton
          id="tab-advanced"
          selected={activeTab === "advanced"}
          controls="panel-advanced"
          onClick={() => setActiveTab("advanced")}
        >
          Advanced
        </TabBarButton>
      </TabBar>
      <TabPanel
        id="panel-general"
        label="General"
        labelledBy="tab-general"
        selected={activeTab === "general"}
      >
        General settings
      </TabPanel>
      <TabPanel
        id="panel-advanced"
        label="Advanced"
        labelledBy="tab-advanced"
        selected={activeTab === "advanced"}
      >
        Advanced settings
      </TabPanel>
    </>
  );
}
```

## Keyboard Interactions

Tab enters at the selected tab, falling back to the first available tab. Left and Right move focus in the writing direction and wrap at the ends. A vertical tab list uses Up and Down. Home and End jump to the first and last available tabs.

Moving focus leaves the current panel open. Enter or Space activates the focused tab. Use `onClick` to switch panels. Tab buttons default to `type="button"` so they can be used inside a form.

## ARIA

- `role="tablist"` -- identifies the container as a tab list widget
- `aria-label` -- provides the accessible name for the tab bar

## References

- WAI-ARIA Tabs Pattern: https://www.w3.org/WAI/ARIA/apg/patterns/tabs/
