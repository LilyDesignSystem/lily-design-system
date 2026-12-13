// TabBarButton component
//
// A headless tab button for use within a tabbed interface. Renders a <button>
// with role="tab" and appropriate ARIA attributes for tab selection and panel
// association. It follows the roving tabindex pattern where only the selected
// tab participates in the tab order. Designed to be placed inside a TabBar
// container with role="tablist".
//
// Props:
//   class — string, optional. CSS class name.
//   selected — boolean, default false. Whether this tab is currently active.
//   controls — string, required. The id of the associated tabpanel element.
//   children — JSX.Element, required. Tab label content.
//   ...restProps — additional HTML attributes spread onto the <button>.
//
// Syntax:
//   <TabBarButton selected={true} controls="panel-1">Label</TabBarButton>
//
// Examples:
//
//   <TabBar label="Settings">
//     <TabBarButton selected={activeTab === "general"} controls="panel-general"
//       onClick={() => setActiveTab("general")}>General</TabBarButton>
//     <TabBarButton selected={activeTab === "advanced"} controls="panel-advanced"
//       onClick={() => setActiveTab("advanced")}>Advanced</TabBarButton>
//   </TabBar>
//
// Keyboard:
//   - Tab: moves focus to the selected tab in the tablist
//   - ArrowLeft/ArrowRight: moves between tabs (handled by parent tablist)
//   - Enter/Space: activates the tab (native button behavior)
//
// Accessibility:
//   - role="tab" identifies this element as a tab in a tabbed interface
//   - aria-selected communicates the selection state to screen readers
//   - aria-controls links the tab to its panel for assistive technology
//   - Roving tabindex: selected tab has tabindex=0, others have tabindex=-1
//   - Compound component: must be placed inside a TabBar container
//
// Internationalization:
//   - All visible text is provided through the children prop
//   - No hardcoded strings in the component
//
// Claude rules:
//   - Headless: no CSS, no styles -- consumer provides all styling
//   - Compound component: must be used inside a TabBar container
//   - Consumers manage selection state and panel visibility
//
// References:
//   - WAI-ARIA Tabs Pattern: https://www.w3.org/WAI/ARIA/apg/patterns/tabs/
//   - WAI-ARIA Tab Role: https://www.w3.org/TR/wai-aria-1.2/#tab

import type { JSX } from "@solidjs/web";
import { omit } from "solid-js";
import { withDefaults } from "./defaults";
import { attr } from "./attr";
export interface TabBarButtonProps {
    class?: string;
    /** Whether this tab is currently active */
    selected?: boolean;
    /** The id of the associated tabpanel element */
    controls: string;
    /** Tab label content */
    children: JSX.Element;
    /** Additional HTML attributes */
    [key: string]: unknown;
}

export default function TabBarButton(props: TabBarButtonProps) {
    const p = withDefaults({ class: "" as const, selected: false }, props);
    const restProps = omit(p, "class", "selected", "controls", "children");
    return (
        <button
            class={`tab-bar-button ${p.class}`}
            role="tab"
            aria-selected={attr(p.selected)}
            aria-controls={p.controls}
            tabindex={p.selected ? 0 : -1}
            {...restProps}
        >
            {p.children}
        </button>
    );
}
