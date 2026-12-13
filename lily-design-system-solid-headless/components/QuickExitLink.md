# QuickExitLink

QuickExitLink component (Solid)

A link that leaves the page at once for a safe site, for a person who may be at risk from someone who can see their screen. Activating it calls onExit, then replaces the current history entry with href, so Back does not return. With shortcut (the default), Shift pressed on its own three times leaves from anywhere on the page. The logic is shared/quick-exit.ts. See components/quick-exit-link/AGENTS.md.
