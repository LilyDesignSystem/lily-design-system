// TabBar component
//
// A headless tab bar container using the ARIA tablist role. It renders a <div>
// with role="tablist" and manages horizontal focus movement between tab buttons
// via ArrowLeft/ArrowRight keys. Each tab button controls a corresponding
// tabpanel. Commonly used for navigation between content sections.
//
// Props:
//   class — string, optional. CSS class name.
//   label — string, required. Accessible name applied via aria-label.
//   children — JSX.Element, required. TabBarButton elements.
//   ...restProps — additional HTML attributes spread onto the <div>.
//
// Syntax:
//   <TabBar label="Settings">
//     <TabBarButton selected controls="panel-1">General</TabBarButton>
//   </TabBar>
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
//   - ArrowRight: move focus to next tab, wrapping from last to first (ArrowLeft in right-to-left)
//   - ArrowLeft: move focus to previous tab, wrapping from first to last (ArrowRight in right-to-left)
//   - ArrowDown / ArrowUp instead, when aria-orientation is vertical; a disabled tab is passed over
//   - Home: move focus to the first tab
//   - End: move focus to the last tab
//
// Accessibility:
//   - role="tablist" identifies the container as a tab list widget
//   - aria-label provides an accessible name describing the tab bar purpose
//   - Child TabBarButton elements provide role="tab" with roving tabindex
//
// Internationalization:
//   - The label prop accepts any translated string
//   - All tab content comes through the children prop
//   - No hardcoded user-facing strings
//
// Claude rules:
//   - Headless: no CSS, no styles — consumer provides all styling
//   - Compound component: use with TabBarButton
//   - Uses horizontal (ArrowLeft/ArrowRight) navigation
//   - Arrow keys wrap around at boundaries
//
// References:
//   - WAI-ARIA Tabs Pattern: https://www.w3.org/WAI/ARIA/apg/patterns/tabs/

import type { JSX } from "@solidjs/web";
import { omit, onSettled, untrack } from "solid-js";
import { withDefaults } from "./defaults";
import { warnMissingName } from "./dev-warning";
import { attachTabs } from "./widget-keys";

export interface TabBarProps {
    class?: string;
    /** Accessible label. */
    label: string;
    /** TabBarButton elements. */
    children: JSX.Element;
    [key: string]: unknown;
}

export default function TabBar(props: TabBarProps) {
    const p = withDefaults({ class: "" as const }, props);
    const restProps = omit(p, "class", "label", "children");
    warnMissingName("TabBar", p.label, p["aria-label"], p["aria-labelledby"]);
    const barRef: { current: HTMLDivElement | null } = { current: null };

    // The keys are shared (tasks.md P50-T25): arrows swapped in right-to-left, Up and Down when aria-orientation is vertical, a disabled tab passed over.
    onSettled(() => untrack(() => attachTabs(barRef.current!)));

    return (
        <div
            class={`tab-bar ${p.class}`}
            role="tablist"
            aria-label={p.label}
            ref={(el) => (barRef.current = el)}
            {...restProps}
        >
            {p.children}
        </div>
    );
}
