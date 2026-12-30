# Monthly recurring dates

What "every month" means when the next month is shorter. No Lily helper repeats events, so this is a rule for the app that
does. Working example: `/task-inbox` in the SvelteKit examples app (`src/routes/task-inbox/monthly.ts`, tested by
`e2e/task-inbox.spec.ts`).

## The rule

1. Count each occurrence from the series' **first** date, never from the one before. Otherwise one short month moves every
   later date: 30 January, 28 February, then 28 March.
2. A day the month does not have becomes its last day: a series on the 30th falls on 28 February (29 in a leap year).
3. A series that starts on the last day of its month stays on the last day: from 31 October come 30 November, 31 December,
   31 January and 28 February; from 30 April comes 31 May.

| First date                      | Next occurrences                  |
| ------------------------------- | --------------------------------- |
| 30 December                     | 30 January, 28 February, 30 March |
| 31 October                      | 30 November, 31 December          |
| 28 February, not in a leap year | 31 March, 30 April                |

## What to tell the person

Show the actual next date, not only "monthly": a clinician can then see that 28 February is meant. If "the 28th, not the
last day" is what someone means, ask; a date alone cannot say which. The rule is for the Gregorian calendar; a series in
another calendar counts that calendar's months.
