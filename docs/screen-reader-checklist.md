# Screen-reader checklist: the Svelte example pages — Lily Design System™

A checklist for [tasks.md](../tasks.md) P87-T9, the screen-reader record that 1.0.0 needs. It goes page by page through the
SvelteKit examples app, so you hear components used together, as an app uses them. The
[session script](screen-reader-session.md) goes component by component and fills the [matrix](screen-reader-matrix.md); do
this checklist first, and use the script for any component a page leaves in doubt.

The "Listen for" column says what the components' contracts intend. **It is not a result.** Nothing here has been heard
yet; a row is filled only by what a person hears.

## Who can do which part

| Combination           | Needs                                                          | Cost                              |
| --------------------- | -------------------------------------------------------------- | --------------------------------- |
| VoiceOver with Safari | A Mac. VoiceOver is built in.                                  | Free                              |
| NVDA with Firefox     | Windows, or a Windows virtual machine (Parallels, UTM, VMware) | Free (nvaccess.org)               |
| JAWS with Chrome      | Windows, as above                                              | Paid; demo mode, 40 minutes a run |

A sighted developer can do a useful first pass. A daily screen-reader user finds more, above all in the wording, and in the
63 label packs that are unreviewed machine drafts.

## Before you start

1. Start the app: `cd lily-design-system-svelte-sveltekit-examples && pnpm install && pnpm dev`, then open the address it
   prints (usually `http://localhost:5173`) in the browser you are testing.
2. Write down the screen reader, browser and OS versions, for example `VoiceOver / Safari 19 / macOS 26.2`.
3. Open one issue for the session (the
   [screen-reader report form](https://github.com/LilyDesignSystem/lily-design-system/issues/new?template=screen-reader-report.yml)),
   so every result has a reference.
4. Mark each row `pass`, `minor` or `fail` as the [matrix](screen-reader-matrix.md#how-to-contribute-a-row) defines them.
   If unsure between two, choose the lower one and write down what you heard, word for word where you can.

Allow 10 to 15 minutes a page, about three hours for the list.

### VoiceOver keys (macOS)

| Do                                               | Keys                                                       |
| ------------------------------------------------ | ---------------------------------------------------------- |
| Turn VoiceOver on or off                         | Cmd+F5 (or hold Cmd and press Touch ID three times)        |
| VoiceOver modifier ("VO")                        | Control+Option (or Caps Lock, if set in VoiceOver Utility) |
| Next or previous item                            | VO+Right, VO+Left                                          |
| Activate                                         | VO+Space                                                   |
| Rotor: headings, landmarks, links, form controls | VO+U, then Left and Right, then Up and Down                |
| Read from here                                   | VO+A                                                       |
| Stop speaking                                    | Control                                                    |
| Into or out of a group, table or web area        | VO+Shift+Down, VO+Shift+Up                                 |
| Next or previous table cell                      | VO+Right, VO+Left; VO+Up, VO+Down for rows                 |

Turn on Safari's "Press Tab to highlight each item on a webpage" (Settings, Advanced) so Tab reaches links as well as
fields. The caption panel shows what VoiceOver says: copy from it into your notes.

### NVDA and JAWS keys (Windows)

Tab and Shift+Tab move between controls; Down and Up read line by line in browse mode; H, D (NVDA) or R (JAWS), F, T and B
jump to the next heading, landmark, form field, table and button; Insert+F7 lists links, headings and landmarks; Insert+Space
(NVDA) or Enter on a field switches to focus mode. Note whether the switch into focus mode happened by itself.

## The pages

Every page: the skip link is the first Tab stop and moves focus to the main content; the landmarks list shows banner,
navigation, main and contentinfo; the page title is read when the page opens.

| #   | Page (`/route`)         | Do this                                                                                 | Listen for                                                                                                                                                                                                           |
| --- | ----------------------- | --------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1   | `/contact-form`         | Tab through every field; submit empty; follow the first error link; fix it; submit      | Each field's label, role, required state and hint; the error summary read **once**, not twice; the link moves to the field; the field reads invalid and its error                                                    |
| 2   | `/dialog-flow`          | Open each dialog, drawer, sheet and the alert dialog; Tab past the last control; Escape | Dialog role and name on open; Tab past either end goes to the browser's toolbar, then back into the dialog (expected); the page behind is never reachable; Escape closes; focus returns to the button that opened it |
| 3   | `/dialog-flow`          | Reach the tooltip, popover, hover card and expander by keyboard                         | Each opens on focus or Enter as its control says, its content is read, Escape closes it; nothing is reachable only with a mouse                                                                                      |
| 4   | `/popups-in-a-modal`    | Open the dialog; open its menu, combobox and popover; Escape once, then again           | The popup inside the dialog works; the first Escape closes only the popup, the second the dialog; focus returns step by step                                                                                         |
| 5   | `/navigation-and-menus` | The menu bar, dropdown, context menu (Shift+F10) and toolbar: arrows, Home, End, Escape | Menu and menu bar roles, item count and position; toolbar read as one group; focus back on the button after Escape; pagination's current page                                                                        |
| 6   | `/tabbed-interface`     | Arrow between tabs; Tab into the panel; toggle two accordion sections; the tree         | Tab, "1 of 3", selected; the panel named by its tab; expanded and collapsed; tree item level, expanded state and position                                                                                            |
| 7   | `/search-and-filter`    | Type in the combobox; arrow through suggestions; add and remove a tag; read the table   | Combobox expanded and the active option; the number of results when it changes; the tag removed; row and column headers with each cell                                                                               |
| 8   | `/settings-page`        | Each switch, slider, segment group and theme select                                     | Switch on and off; slider value as it changes; segment group position and selected; the theme's name                                                                                                                 |
| 9   | `/file-upload-form`     | Choose a file; let the upload progress; produce the error                               | The file input's label and the chosen file; progress read without flooding; the error with its field                                                                                                                 |
| 10  | `/chat-interface`       | Send a message; wait for the streamed reply; open the tool call                         | The reply read **once** when it ends, not word by word; Enter sends and Shift+Enter adds a line; the tool call's name, status and error                                                                              |
| 11  | `/patient-banner`       | Read the banner from the top                                                            | Named region; name, date of birth and NHS number read whole (the number in groups, not as one large number); age; allergies never blank                                                                              |
| 12  | `/find-patient`         | Type an NHS number with a typing error; submit; read the results table                  | The input's label and hint; the check-digit error; the reason asked for; table headers with each cell                                                                                                                |
| 13  | `/results-inbox`        | Move into the scrolling table and through it                                            | The scroll region named and reachable; each value with its unit and its abnormal flag in words, never colour alone                                                                                                   |
| 14  | `/time-wheels`          | Tab to each wheel; arrow up and down; reset the form                                    | The legend names the whole time; each wheel names its part and value; arrows change it; reset returns every wheel                                                                                                    |
| 15  | `/rtl-demo`             | Read through, and fill the form, in the right-to-left language                          | Reading order follows the language; breadcrumb and pagination current item; nothing read in the wrong order                                                                                                          |

Row 1 also settles [P23-T9](../tasks.md): `error-summary` uses both `role="alert"` and moved focus. If any combination
speaks the summary twice, that is the evidence for removing `role="alert"`.

## Record

Copy this table into the session's issue, one per combination:

| #   | Page                  | Result | What you heard (or a note) |
| --- | --------------------- | ------ | -------------------------- |
| 1   | /contact-form         |        |                            |
| 2   | /dialog-flow, dialogs |        |                            |
| 3   | /dialog-flow, popups  |        |                            |
| 4   | /popups-in-a-modal    |        |                            |
| 5   | /navigation-and-menus |        |                            |
| 6   | /tabbed-interface     |        |                            |
| 7   | /search-and-filter    |        |                            |
| 8   | /settings-page        |        |                            |
| 9   | /file-upload-form     |        |                            |
| 10  | /chat-interface       |        |                            |
| 11  | /patient-banner       |        |                            |
| 12  | /find-patient         |        |                            |
| 13  | /results-inbox        |        |                            |
| 14  | /time-wheels          |        |                            |
| 15  | /rtl-demo             |        |                            |

## After the session

1. Add a row to the matrix's [Recorded sessions](screen-reader-matrix.md#recorded-sessions) table: date, tester (a name or
   handle, or "maintainer"), environment, the pages, the issue.
2. Fill the matrix cells for the components a page settled, then run `bin/generate-core`.
3. Open an issue for each `fail` and `minor`, labelled `accessibility`; a `fail` blocks 1.0.0.
4. When VoiceOver, NVDA and JAWS each have a session, tick P87-T9.

---

Lily™ and Lily Design System™ are trademarks.
