# DrillBackButton — spec

Part of drill navigation (tasks.md Phase 66): `drill-nav`, `drill-list`, `drill-list-item`, `drill-button`, `drill-back-button`.
The contract is [AGENTS.md](../AGENTS.md); the shared behaviour is described under [drill-nav](../../drill-nav/AGENTS.md).

## Why

A drawer of links with levels that slide, as on large shops' "All" menus, observed on 2026-12-05; Porsche's Drilldown and
Foundation's drilldown menu are independent examples of the same pattern.

## Verify

- Each library's own tests, and `e2e/drill-nav.spec.ts` in the SvelteKit examples for the behaviour in a modal drawer.
