"use client";

// Session timeout (tasks.md P58-T2, spec/lessons/dhcw-design-system), ported from the SvelteKit reference's /dialog-flow.
// TimeoutDialog only shows a modal while `open`; the clock, the words and the renewal are this component's. The clock is
// Date.now() read once a second, so a test can control it. The session is shown as extended only when the (simulated) service
// says so: a refusal keeps the warning with a reason, and once the session has ended a late answer changes nothing. The visible
// countdown changes every second; the polite live region speaks only at 60, 30 and 10 seconds left, and once for each outcome.
// All of it is synthetic. e2e/timeout-dialog.spec.ts checks it.

import { useEffect, useReducer, useRef } from "react";
import TimeoutDialog from "@lily/TimeoutDialog";

const locale = "en-GB";
const SESSION_MS = 120_000;
const WARN_SECONDS = 60;
const ANNOUNCE_AT = [60, 30, 10];
const RESPONSES = {
    accept: { ok: true, delayMs: 2_000 },
    refuse: { ok: false, delayMs: 2_000 },
    late: { ok: true, delayMs: 90_000 },
} as const;
// The words, per locale: an app adds its own languages here, or loads them; the component holds none.
const MESSAGES = {
    "en-GB": {
        title: "You will be signed out soon",
        warning: "You will be signed out in",
        stay: "Stay signed in",
        signOut: "Sign out",
        renewing: "Asking to extend your session…",
        refused:
            "Your session could not be extended. Copy your notes somewhere safe before the time runs out.",
        endedTitle: "You have been signed out",
        ended: (at: string) => `Your session ended at ${at}. Nothing was sent.`,
        startAgain: "Start a new session",
        extended: (until: string) => `Your session was extended until ${until}`,
        timeLeft: (seconds: number) => {
            const plural = new Intl.PluralRules(locale);
            if (seconds >= 60) {
                const m = Math.round(seconds / 60);
                return `You will be signed out in ${m} ${plural.select(m) === "one" ? "minute" : "minutes"}`;
            }
            return `You will be signed out in ${seconds} ${plural.select(seconds) === "one" ? "second" : "seconds"}`;
        },
    },
} as const;
const t = MESSAGES[locale];
const clockTime = (ms: number) =>
    new Intl.DateTimeFormat(locale, { hour: "2-digit", minute: "2-digit" }).format(ms);

type Session = {
    response: keyof typeof RESPONSES;
    notes: string;
    now: number;
    sessionEnds: number;
    ready: boolean;
    renewing: boolean;
    refused: boolean;
    ended: number | null;
    announcement: string;
    pageStatus: string;
    announced: Set<number>;
    request: number;
};

export default function SessionTimeoutExample() {
    // One mutable record, read by the once-a-second clock; every change re-renders.
    const s = useRef<Session>({
        response: "accept",
        notes: "",
        now: 0,
        sessionEnds: 0,
        ready: false,
        renewing: false,
        refused: false,
        ended: null,
        announcement: "",
        pageStatus: "",
        announced: new Set(),
        request: 0,
    }).current;
    const [, render] = useReducer((n: number) => n + 1, 0);
    const update = (change: Partial<Session>) => {
        Object.assign(s, change);
        render();
    };
    const remainingOf = () => Math.max(0, Math.ceil((s.sessionEnds - s.now) / 1000));

    function startSession() {
        const now = Date.now();
        update({
            now,
            sessionEnds: now + SESSION_MS,
            renewing: false,
            refused: false,
            ended: null,
            announcement: "",
            announced: new Set(),
            request: s.request + 1,
        });
    }

    function tick() {
        s.now = Date.now();
        if (s.ended !== null) return render();
        const remaining = remainingOf();
        if (remaining === 0) {
            // An answer still on its way belongs to a session that has ended.
            return update({
                ended: s.sessionEnds,
                renewing: false,
                request: s.request + 1,
                announcement: t.endedTitle,
            });
        }
        const due = ANNOUNCE_AT.find((x) => remaining <= x && !s.announced.has(x));
        if (due !== undefined && remaining <= WARN_SECONDS) {
            for (const x of ANNOUNCE_AT) if (x >= due) s.announced.add(x);
            s.announcement = t.timeLeft(due);
        }
        render();
    }

    function staySignedIn() {
        const asked = s.request + 1;
        update({ renewing: true, refused: false, announcement: t.renewing, request: asked });
        const { ok, delayMs } = RESPONSES[s.response];
        setTimeout(() => {
            if (asked !== s.request || s.ended !== null) return; // too late: the session ended first
            // The deadline decides, not the tick: a late or throttled tab can run this answer before the tick that says so.
            if (Date.now() >= s.sessionEnds) return tick();
            if (!ok) return update({ renewing: false, refused: true, announcement: t.refused });
            const now = Date.now();
            update({
                renewing: false,
                now,
                sessionEnds: now + SESSION_MS,
                announced: new Set(),
                announcement: "",
                pageStatus: t.extended(clockTime(now + SESSION_MS)),
            });
        }, delayMs);
    }

    function signOut() {
        update({
            ended: Date.now(),
            renewing: false,
            request: s.request + 1,
            announcement: t.endedTitle,
        });
    }

    useEffect(() => {
        startSession();
        update({ ready: true });
        const id = setInterval(tick, 1000);
        return () => clearInterval(id);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    const remaining = remainingOf();
    const countdown = `${Math.floor(remaining / 60)}:${String(remaining % 60).padStart(2, "0")}`;
    const warningOpen = s.ready && (s.ended !== null || remaining <= WARN_SECONDS);

    return (
        <>
            <h2 id="session-timeout-heading">Session timeout</h2>
            <section
                className="session-timeout-example"
                aria-labelledby="session-timeout-heading"
                data-session-ready={s.ready ? "" : undefined}
            >
                <p>
                    An invented session of two minutes. The warning opens with one minute left.
                    Choose what the simulated service answers when you ask to stay signed in.
                </p>
                <p>
                    <label htmlFor="session-response">The service will</label>
                    <select
                        id="session-response"
                        className="select"
                        value={s.response}
                        onChange={(e) =>
                            update({ response: e.currentTarget.value as Session["response"] })
                        }
                    >
                        <option value="accept">accept after 2 seconds</option>
                        <option value="refuse">refuse after 2 seconds</option>
                        <option value="late">accept after 90 seconds, too late</option>
                    </select>
                </p>
                <p>
                    <label htmlFor="session-notes">Notes</label>
                    <textarea
                        id="session-notes"
                        className="textarea"
                        rows={3}
                        value={s.notes}
                        onChange={(e) => update({ notes: e.currentTarget.value })}
                    />
                </p>
                <p
                    className="session-timeout-status"
                    role="status"
                >
                    {s.pageStatus}
                </p>
            </section>

            <TimeoutDialog
                open={warningOpen}
                aria-labelledby="session-timeout-title"
                aria-describedby="session-timeout-message"
                onCancel={(event: React.SyntheticEvent) => event.preventDefault()}
            >
                {s.ended === null ? (
                    <>
                        <h2 id="session-timeout-title">{t.title}</h2>
                        <p id="session-timeout-message">
                            {t.warning}{" "}
                            <span className="session-timeout-countdown">{countdown}</span>.
                            {s.refused && (
                                <strong className="session-timeout-refused">{t.refused}</strong>
                            )}
                        </p>
                        <button
                            type="button"
                            className="button"
                            disabled={s.renewing}
                            onClick={staySignedIn}
                        >
                            {s.renewing ? t.renewing : t.stay}
                        </button>{" "}
                        <button
                            type="button"
                            className="button"
                            onClick={signOut}
                        >
                            {t.signOut}
                        </button>
                    </>
                ) : (
                    <>
                        <h2 id="session-timeout-title">{t.endedTitle}</h2>
                        <p id="session-timeout-message">{t.ended(clockTime(s.ended))}</p>
                        <button
                            type="button"
                            className="button"
                            onClick={startSession}
                        >
                            {t.startAgain}
                        </button>
                    </>
                )}
                <p
                    className="session-timeout-announcement"
                    role="status"
                >
                    {s.announcement}
                </p>
            </TimeoutDialog>
        </>
    );
}
