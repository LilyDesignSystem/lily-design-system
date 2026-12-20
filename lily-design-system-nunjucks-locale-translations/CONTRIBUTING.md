<!-- Synced from the canonical repository by bin/sync-special-files.
     Do not edit here; edit the root copy and re-run the script.
     Canonical: https://github.com/LilyDesignSystem/lily-design-system/blob/main/CONTRIBUTING.md -->

# Contributing

Lily Design System™ welcomes contributions. This file tells you what the project
expects, so your work lands rather than stalls.

Two things to know before you start:

- **There is one maintainer**, unpaid, and no response-time commitment. See
  [MAINTAINERS.md](MAINTAINERS.md).
- **The specification is the authority.** [spec/](spec/index.md) and the rules in
  [AGENTS/](https://github.com/LilyDesignSystem/lily-design-system/tree/main/AGENTS) decide what is correct here. A change that disagrees with them
  is either a spec change or a bug — say which.

If what you have is an opinion rather than a patch, [RFC.md](RFC.md) is the better
door. It lists the questions this project is genuinely unsure about.

## Three ways to contribute

|           |                                                                    |                                                    |
| --------- | ------------------------------------------------------------------ | -------------------------------------------------- |
| **Time**  | Testing, reports, review, triage, writing                          | No code required, and currently the scarcest input |
| **Code**  | Fixes, parity work, components, docs                               | The specification is the bar                       |
| **Money** | [GitHub Sponsors](https://github.com/sponsors/joelparkerhenderson) | Buys time and an audit; buys no influence          |

---

# Contribute time

Ranked by what the project actually needs, not by effort. None of these require
writing code, and the first three are worth more than most patches.

1. **Tell us Lily is wrong.** An accessibility defect, a broken keyboard contract,
   a component whose ARIA does not match its documented pattern. These are the most
   valuable reports this project can receive, and the habit here is to write them up
   rather than fix them quietly — read [CHANGELOG.md](CHANGELOG.md) for what that
   looks like.
2. **Screen-reader testing.** Automated tooling covers a minority of WCAG success
   criteria. VoiceOver, NVDA, or JAWS results on _any_ component are genuinely
   scarce here, and a report of the form "component X announces Y, which is wrong
   because Z" is directly actionable. You do not need to be an expert; you need a
   screen reader and patience. There is a structured
   [screen-reader report form](https://github.com/LilyDesignSystem/lily-design-system/issues/new?template=screen-reader-report.yml)
   and a [testing matrix](https://github.com/LilyDesignSystem/lily-design-system/blob/main/docs/screen-reader-matrix.md) of the twenty components
   whose rows most need filling — every cell in it is empty until a real session
   fills it.
3. **Real-world use reports.** You tried Lily and something did not fit — the class
   hooks fought your CSS, a prop was missing, the docs assumed knowledge you did not
   have. Even without a patch, this is worth more than a feature request, because
   nobody here can see your context.
4. **Translation and locale review.** Every string in Lily is consumer-supplied by
   design, so there is nothing to translate — but the locale-aware behaviour needs
   checking by people who read those scripts. Is the `dir` detection right for your
   language? Is the endonym label correct? Does the date picker's week start where
   you expect?
5. **Documentation corrections**, including in the specification. A sentence that
   misled you is a defect.
6. **Issue triage.** Reproducing someone else's report, or narrowing it, saves the
   maintainer the scarcest thing the project has.
7. **Tell someone.** A link in a design-systems community, a mention in a talk, a
   comparison you wrote. The project's outreach plan is written down openly in
   [help/outreach/index.md](https://github.com/LilyDesignSystem/lily-design-system/blob/main/help/outreach/index.md) if you want to see where the
   gaps are.

No contribution-size threshold applies. A one-line correction is welcome.

---

# Contribute code

## Developer on-ramp

Setup, the monorepo's shape (subtrees, the copy-pattern, generated
registries), the `bin/` tools in the order you meet them, and the
complete add-a-component walkthrough — validated end to end with a
scratch component — live in [docs/developing.md](https://github.com/LilyDesignSystem/lily-design-system/blob/main/docs/developing.md).

## Before you open a pull request

Run both:

```sh
bin/test          # required files across the repo, components, and subprojects
bin/check-links   # every relative markdown link resolves
```

Then run the test suite for whatever you touched — `npm test` in the JavaScript
subprojects, `dotnet test` for Blazor.

## The rules that will get a change rejected

These are not style preferences; they are the contracts Lily exists to hold.

- **No CSS in the headless layer.** No stylesheets, no `style="..."` attributes
  (except where structurally required), no colour, spacing, typography, or
  breakpoint literals. [AGENTS/headless.md](https://github.com/LilyDesignSystem/lily-design-system/blob/main/AGENTS/headless.md) has the forbidden
  list.
- **No hardcoded user-facing strings.** Every label, error, placeholder, and
  announcement is a prop. No English defaults, including ones that seem obviously
  safe. [AGENTS/internationalization.md](https://github.com/LilyDesignSystem/lily-design-system/blob/main/AGENTS/internationalization.md).
- **Semantic HTML first, ARIA second.** `role="button"` on a `<div>` is a defect.
  The canonical element for each component is fixed in `components/{slug}/AGENTS.md`
  and is not negotiable in an implementation PR.
- **Do not weaken a test to make a build pass.** Ever. If a test is wrong, say why
  it is wrong and change it deliberately.
- **A regression test must bite.** Confirm it fails without your fix before you
  submit it. This project has shipped green suites over real defects more than once;
  a test that passes both ways proves nothing.
- **Class hooks are a public contract.** Renaming or removing a base class or a
  sub-class (`breadcrumb-list-item`) breaks consumer CSS. It is a breaking change
  and needs a reason.
- **Cross-framework parity.** A behaviour change to one framework's component
  usually needs the same change in the other nine web catalogs. If it genuinely should not —
  Blazor's async event ordering has justified an exception before — say so in the PR
  and record why.

## Adding a component

Open a [component proposal](https://github.com/LilyDesignSystem/lily-design-system/blob/main/.github/ISSUE_TEMPLATE/component-proposal.yml) first. A new
component means work across all ten web catalogs plus docs, so agreeing it exists is cheaper than
reverting it. A proposal is agreed when it meets these criteria:

- **A purpose.** One or two sentences saying what it is, what it is for and how it does
  that. If you cannot say what it is for without using its name, its purpose is unclear.
- **A name that is not its look.** "A pink button can only be pink." Names come from the
  structure and role ([the suffix table](https://github.com/LilyDesignSystem/lily-design-system/blob/main/AGENTS/components.md)); a name that is hard to
  find is a warning about the component, not about naming.
- **The change test.** Should this be one component or two? If you change one, do you want
  the others to change in the same way? If yes, one component with variants; if no, two.
- **Not already covered.** The existing components and recipes were considered, each with
  the reason it falls short.
- **A place on the scale**, if it competes for attention (a notice or an action): a volume
  that is not already taken, in [the prominence scales](https://github.com/LilyDesignSystem/lily-design-system/blob/main/spec/components/index.md#prominence-scales).
- **Two independent sources**: another design system, a standard, or two real uses.
- **Not a one-off.** A one-off belongs in the adopter's code, built with Lily's class hooks,
  rest props and recipes.

Once agreed, the mechanical path:

```sh
bin/new-component <kebab-case-slug> --purpose "<one-line purpose>"
```

That adds the `components.tsv` row, docs directory (`bin/create-component-directory`), CSS hook,
placeholder implementations across the full-catalog headless libraries (plus tests and stories),
example-app entries, and docs-site route, then runs the generators. Replace the placeholders and
run `bin/test` to see anything still missing.

## Commit and pull request conventions

- One logical change per pull request. A rename and a behaviour change in the same
  PR is two PRs.
- Explain **why** in the description, not just what. The repository's own history is
  written this way — read a few entries in [CHANGELOG.md](CHANGELOG.md) for the
  expected altitude.
- If you used an AI tool for anything substantial, say so in the PR description —
  which tool, and what it did — and add a `Co-Authored-By:` trailer naming the tool
  on the commits it touched. Keep that trailer through any squash or rebase rather
  than letting it get silently dropped — it is the disclosure that survives when
  the PR description does not. Neither the trailer nor the PR description replaces
  git's `Author`/`Committer` fields, which are always yours; the trailer names a
  tool that touched the commit, not a co-author with standing, and it is not a
  sign-off of any kind. The reasoning is in [AI_STATEMENT.md](AI_STATEMENT.md) §4
  and §10, and the project discloses its own use in the same document.
- You remain responsible for what you submit: understood, explained on request,
  tested, and honest. A contribution its author cannot explain is not accepted,
  whoever or whatever wrote it.

## Releases

Deciding what a release contains, signing off on readiness, and triggering a real
publish are the maintainer's alone. AI coding agents may prepare releases (version
bumps, changelogs, and `--dry-run` checks) but never push real packages to npm or
NuGet — real publishes run exclusively through
[`.github/workflows/publish.yml`](https://github.com/LilyDesignSystem/lily-design-system/blob/main/.github/workflows/publish.yml) inside the
human-approved `production` GitHub Environment using OIDC Trusted Publishing
([GOVERNANCE.md](GOVERNANCE.md) § AI agent publish authority). The process itself
is documented so it is checkable: [docs/releasing.md](https://github.com/LilyDesignSystem/lily-design-system/blob/main/docs/releasing.md) — version
lines, the two stable contracts, dry-run and consumer-smoke gates, deprecation policy.

## Licensing your contribution

By contributing, you agree your work is offered under the same terms as the rest of
the project — the license menu in [LICENSE.md](LICENSE.md). There is no CLA and no
copyright assignment.

Do not contribute code, CSS, or documentation copied from another design system.
Lily learns from the systems in [AGENTS/citations.md](https://github.com/LilyDesignSystem/lily-design-system/blob/main/AGENTS/citations.md) by taking
_patterns and research_ — what a component is for, which ARIA pattern applies —
never their source.

---

# Contribute money

**[github.com/sponsors/joelparkerhenderson](https://github.com/sponsors/joelparkerhenderson)** —
recurring or one-time. An **Open Collective** (public ledger, fiscal host,
organisation-friendly invoicing) is planned but does not exist yet — it is
listed here only so nobody wires money to an impostor slug in the meantime;
[spec/free-open-source-funding/](https://github.com/LilyDesignSystem/lily-design-system/blob/main/spec/free-open-source-funding/index.md)
tracks its state. For anything else, including invoicing an organisation,
email <joel@joelparkerhenderson.com>.

## What it would actually pay for

Stated concretely, because "support the project" means nothing:

1. **An independent accessibility audit.** This is the single highest-value thing
   money could buy here. Lily _targets_ WCAG 2.2 AAA and has never been audited by
   anyone; the automated baselines run AA rule sets and cover a minority of success
   criteria ([AI_STATEMENT.md](AI_STATEMENT.md) §12; the precise verified/unverified
   split is the [accessibility statement](https://github.com/LilyDesignSystem/lily-design-system/blob/main/docs/accessibility-statement.md)). The
   scope an auditor needs is prepared in
   [docs/audit-readiness.md](https://github.com/LilyDesignSystem/lily-design-system/blob/main/docs/audit-readiness.md), so funding converts to an
   audit without a discovery phase.
2. **Screen-reader and device testing.** JAWS is commercial software. Real testing
   needs Windows hardware, iOS and Android devices, and time on each.
3. **Maintainer time.** Everything here is unpaid evenings. The most honest thing
   money buys is more of them.
4. **Conference travel**, if a talk is accepted somewhere that does not cover it.

## What it does not buy

- **Not support.** There is no SLA, paid or otherwise, and sponsorship creates none.
- **Not priority.** A sponsor's bug does not jump a non-sponsor's bug. Severity and
  the number of people affected decide the order.
- **Not influence over the design.** The contracts in [spec/](spec/index.md) are
  argued on merit. If you want to change one, [RFC.md](RFC.md) is the route, and it
  is the same route for everybody.
- **Not a feature.** If you need specific work done to a deadline, that is paid
  contract work rather than sponsorship. Email and say so plainly.

## Other ways an organisation can help without money

Often worth more, and free to you:

- **Let your team use Lily and report back**, on the record if you can.
- **Contribute an audit you already commissioned.** If your accessibility team
  reviewed a Lily component as part of your own work, those findings are gold.
- **Sponsor time rather than cash** — an engineer's day per month on parity work or
  screen-reader testing.
- **Say publicly that you use it.** A named adopter is the credibility this project
  cannot manufacture.

## Transparency

There is no legal entity, no foundation, and no treasury. Money goes to an
individual, via GitHub Sponsors, and is taxed as his income. The planned Open
Collective adds the opposite posture for those who want it — a public ledger
under a fiscal host, with spending visible to everyone — and when it goes
live, this section changes in the same commit. Any structural change is
announced in [NEWS.md](NEWS.md) rather than quietly made.

---

# Everything else

## Code of conduct

[CODE_OF_CONDUCT.md](CODE_OF_CONDUCT.md) applies everywhere this project happens.

## Reporting security issues

Do not open a public issue. Email <joel@joelparkerhenderson.com> with `SECURITY` in
the subject line, or use GitHub Private Vulnerability Reporting at
<https://github.com/LilyDesignSystem/lily-design-system/security/advisories/new>.
See [SECURITY.md](SECURITY.md) for response targets and scope. There is no security
team; the maintainer is the whole path.

## Becoming a maintainer

The route is open and described in [MAINTAINERS.md](MAINTAINERS.md). What earns it
is demonstrated judgement about the contracts above.

## Questions

Open an issue at <https://github.com/LilyDesignSystem/lily-design-system/> or email
<joel@joelparkerhenderson.com>.

---

Lily™ and Lily Design System™ are trademarks.
