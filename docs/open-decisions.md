# Open decisions

<!-- Written by bin/list-open-decisions from tasks.md. Do not edit: change the task. -->

What waits for the maintainer: 13 things that only a person can do, and 35 questions. Each has the advice of whoever wrote
the task. The number leads to the whole story in [tasks.md](../tasks.md). To answer, write the choice in the task, or tell
an agent "P22-T3: no".

## Only you can do

- **P16-T8** Write any funding application yourself.
  - Advice: NLnet accepts no proposal written by AI, so an agent can only gather facts for it.
  - Unblocks: a paid accessibility audit (P25-T13).
- **P52-T3** Review the ten pilot tests (Playwright and Selenium) and say whether the pattern is right.
  - Advice: an agent can write the pilot first; the review comes before the other components.
  - Unblocks: the rest of Phase 52.
- **P64-T5** Create the Maven Central token and signing key, and record the key type.
  - Advice: use a yearly reminder to renew the token.
  - Unblocks: the first Kotlin release.
- **P86-T4** Deprecate the Svelte headless versions below 0.15.0 on npm, with the clinical safety notice.
  - Advice: do it soon: those versions still install without a warning.
  - Unblocks: people being warned about a known clinical fault.
- **P87-T7** Have a clinical safety lead accept or change the reasons in the hazard log.
  - Advice: this needs a person with that role; an agent must not sign it.
  - Unblocks: Svelte 1.0.
- **P102-T5** Provide the Maven Central signing credentials for Kotlin.
  - Advice: together with P64-T5.
  - Unblocks: the first Kotlin release.
- **P103-T5** Publish the two .NET MAUI packages to NuGet by hand once.
  - Advice: one of your own keys is needed; later releases then go through `publish.yml`.
  - Unblocks: people installing Lily for MAUI.
- **P104-T4** Release Swift 0.3.1.
  - Advice: it fixes a compiler crash in 0.3.0. An agent can run it once you say so.
  - Unblocks: Swift users on Xcode 26.6.
- **P107-T14** Publish `@lilydesignsystem/core` 0.1.0 by hand once, then add its trusted publisher on npm.
  - Advice: do this first of all: it unblocks the most work.
  - Unblocks: the move of nine catalogs' helpers to one core.
- **P110-T2** Approve the production deployment of Publish run 52961028442.
  - Advice: approve it: it carries the fix for the audit's only P0, and P110-T3's faults are no worse than in 0.12.2.
  - Unblocks: people with a strict Content Security Policy getting the fix; P110-T3.
- **P110-T3** Approve the release of Blazor data grid 0.13.1.
  - Advice: release it soon after P110-T2, on its own.
  - Unblocks: Blazor data grid users getting these three fixes.
- **P73-T5** Look at the npm and NuGet publishing settings once and confirm that they name `publish.yml` and `production`.
  - Advice: an agent confirmed on 2026-12-31 that `production` needs your review; the registries' own pages need your login.
- **P95-T13** Read the two United Nations style pages in a browser, since both refuse automated reading.
  - Advice: ten minutes: compare the blue and the rules with the `united-nations` theme.

## Questions that hold up other work

- **P12-T8** One pnpm workspace with a shared version catalog, or separate lockfiles with a check that fails on mixed versions?
  - Advice: the check first: it changes no package, and shows whether a workspace is worth its larger move.
  - Unblocks: one version per dev dependency; faster installs in CI.
- **P12-T11** May the Svelte data grid's template be split into sub-components?
  - Advice: yes: the logic is already in shared modules, and the template is what is left of the size. The markup and tests stay as they are.
  - Unblocks: the end of the data grid clean-up.
- **P22-T16** Should variants share three attribute names, `data-color`, `data-size` and `data-variant`?
  - Advice: yes for new variants, with the existing names left as they are.
  - Unblocks: consistent variants across the 74 themes.
- **P22-T28** In which registries should the skills be listed?
  - Advice: start with the two entry skills in one registry; a listing is hard to take back.
  - Unblocks: people finding the skills.
- **P25-T13** Pay for an independent accessibility audit?
  - Advice: yes, when there is money for it: it is the claim adopters in health and government ask about first.
  - Unblocks: an accessibility statement that someone else has confirmed.
- **P29-T11b** Publish about 500 KB of machine translation of the healthcare guide, unreviewed, in 63 languages?
  - Advice: no: publish the new English and mark it as English in the other languages until a reviewer exists. A wrong clinical sentence is worse than an untranslated one.
  - Unblocks: P35-T9.
- **P32-T6** List Lily in the public shadcn registry directory?
  - Advice: yes: it costs nothing and brings React and Svelte users.
  - Unblocks: people finding the registry.
- **P35-T9** May the tutorials page show English cards in its translated versions?
  - Advice: yes, marked as English.
  - Unblocks: links to four finished tutorials and the training page.
- **P50-T26** Which of the audits' larger suggestions do you want, such as a co-maintainer, a newsletter or paid support?
  - Advice: a second person who can publish comes first: today one lost account stops every release.
  - Unblocks: the project outliving one maintainer.
- **P50-T27** Stop adding components until Lily Core has members?
  - Advice: yes: Core has no members yet, and proving some of the 674 components matters more to an adopter than a 675th.
  - Unblocks: effort for proving the components that exist.
- **P55-T4** How should a list learn its entries before it is rendered on a server?
  - Advice: let the consumer pass the entries as a prop as well, and keep the present way for browsers.
  - Unblocks: clinical status rules that hold in server HTML.
- **P63-T5** Should Lily take its identifier checks from the publicprojects packages instead of keeping its own?
  - Advice: yes: they cover every identifier in 15 languages, and two copies of a check digit can disagree.
  - Unblocks: checking identifiers in Swift and Kotlin (P43-T4).
- **P65-T23** What should the data grid do with a clock time that never happened, such as 02:30 on the night the clocks go forward?
  - Advice: mark the cell invalid and leave the UTC column blank, so no time is invented.
  - Unblocks: correct exports of such times.
- **P65-T26** What should a Gantt chart do with an impossible date, such as 30 February?
  - Advice: treat the task as unscheduled, as the critical path already does: no bar, no move, no variance.
  - Unblocks: Gantt charts that never move a task because of bad data.
- **P73-T3** Should ten packages keep their own copy of 1.7 MB of translations, or depend on one?
  - Advice: one: `@lilydesignsystem/locale-translations` exists. Do it in the same release as the move to core (P107-T14).
  - Unblocks: smaller packages.
- **P73-T4** Keep copying `shared/` into each package, or depend on `@lilydesignsystem/core`?
  - Advice: core for the helpers, which P107-T14 starts; copies stay in .NET, Swift and Kotlin.
  - Unblocks: P107-T14.
- **P85-T38** Should Angular without zone.js and Blazor listen for clicks, so that Safari gets its focus back when a dialog closes?
  - Advice: no: document `returnFocus`, which already works there.
  - Unblocks: keyboard focus after a dialog in Safari, in those two.
- **P96-T52** Should identifier fields accept Arabic, Persian and Devanagari digits and store them as 0 to 9?
  - Advice: yes: people type the digits of their own keyboard, and the number is the same.
  - Unblocks: identifier fields for those languages.
- **P96-T59** Publish the administration screens, such as `PageHeader` and `AppShell`, as a package, or let Roadmaps copy them?
  - Advice: copy first; publish when a second project wants them.
  - Unblocks: Roadmaps adopting them.
- **P96-T74** May the three practitioner themes keep 14px text for the whole page?
  - Advice: no: set 16px and let staff choose `data-density="high"`, which is the rule for every other theme.
  - Unblocks: one rule for text size.
- **P99-T8** How old is a baby born on 31 January 2025 on 28 February 2026: 12 months and 28 days, or 13 months?
  - Advice: ask a clinical safety lead. Until then the present answer, 12 months and 28 days, never overstates an age.
  - Unblocks: one rule for age in every language.
- **P99-T14** May the Svelte packages require Svelte 5.56 (they accept 5.29 now)?
  - Advice: yes, in the next minor release. It is a small upgrade within Svelte 5, and it ends the warnings in every adopter's build.
  - Unblocks: the last Svelte deprecation warnings.
- **P107-T4** May subprojects link to the root `AGENTS/` and governance files instead of holding copies?
  - Advice: yes, for `AGENTS/` and every governance file but `LICENSE.md`. The rule was made when each subproject was a repository of its own, which ended on 2026-10-10. The price: a directory copied out alone has dead links, and Windows needs `core.symlinks`.
  - Unblocks: about 5,000 fewer files, and one changed file instead of 82 or 279 for each edit.

## Questions that can wait

- **P10-T6** Should Lily offer its own `add <component>` command, now that the shadcn-compatible registry copies a component into a project?
  - Advice: no: the registry (P16-T5) does it; close this task.
- **P22-T3** Should components that open also send `lily:open` and `lily:close` events that a page can cancel?
  - Advice: not before 1.0: no adopter has asked, and it touches every component that opens in three catalogs.
- **P22-T18** Should Lily generate rules files for AI assistants beside `llms.txt`?
  - Advice: no: the skills and `llms.txt` already do this, and more copies go stale.
- **P22-T24** Add six menu parts, such as a checkbox item and a radio item?
  - Advice: wait for an adopter who needs one: each is a new component in every catalog.
- **P23-T13** Try Angular's own accessibility package, `@angular/aria`, for one component?
  - Advice: yes, as a measured trial only, once it is marked stable.
- **P24-T9** Should a second code host also run the checks?
  - Advice: no: `bin/ci` already runs them on any machine, and GitHub is the one that gates a release.
- **P34-T4** Should `listbox` allow several choices?
  - Advice: wait for an adopter: `CheckboxGroup` does this today with native controls.
- **P51-T8** Should the tutorials' finished applications live in this repository or in one that people clone?
  - Advice: one repository to clone, after a reader has followed a tutorial (P51-T5).
- **P62-T5** Build the clinician's half of the pre-operative assessment tutorial?
  - Advice: after a reader has tried the patient's half.
- **P80-T7** When a person changes the theme in one tab, should their other open tabs follow?
  - Advice: yes for theme, text size and motion, and only when the application turns it on.
- **P96-T29** Take three colours that DHCW has changed since: focus text, warning heading and warning background?
  - Advice: yes: the theme says that it follows DHCW.
- **P96-T51** Add Myanmar's identity number, which encodes a citizenship category?
  - Advice: no: the category has been used to exclude people, and no adopter has asked.
