// The dialog flow page, as an Alpine component: a confirm dialog, an alert dialog and a help drawer, each a real <dialog> opened
// with showModal(), and a session timeout (tasks.md P58-T2, spec/lessons/dhcw-design-system). The clock is Date.now() read once a
// second, so a test can control it. The session is shown as extended only when the (simulated) service says so: a refusal keeps
// the warning with a reason, and once the session has ended a late answer changes nothing. The countdown changes every second;
// the polite live region speaks only at 60, 30 and 10 seconds left, and once for each outcome. e2e/timeout-dialog.spec.ts and
// e2e/dialog-flow.spec.ts check it.

const SESSION_MS = 120000;
const WARN_SECONDS = 60;
const ANNOUNCE_AT = [60, 30, 10];
const RESPONSES = { accept: [true, 2000], refuse: [false, 2000], late: [true, 90000] };
const PLURAL = new Intl.PluralRules("en-GB");
const unit = (n, one, many) => `${n} ${PLURAL.select(n) === "one" ? one : many}`;
const timeLeft = (s) =>
    `You will be signed out in ${s >= 60 ? unit(Math.round(s / 60), "minute", "minutes") : unit(s, "second", "seconds")}`;
const CLOCK = new Intl.DateTimeFormat("en-GB", { hour: "2-digit", minute: "2-digit" });

export default (Alpine) =>
    Alpine.data("lilyDialogFlow", () => ({
        tip: false,
        deleted: false,
        response: "accept",
        ends: 0,
        now: 0,
        ended: null,
        renewing: false,
        refused: false,
        announced: {},
        request: 0,
        announcement: "",
        extended: "",
        ready: false,
        init() {
            this.start();
            setInterval(() => this.tick(), 1000);
            this.ready = true;
        },
        clock: (ms) => CLOCK.format(ms),
        remaining() {
            return Math.max(0, Math.ceil((this.ends - this.now) / 1000));
        },
        countdown() {
            const r = this.remaining();
            return `${Math.floor(r / 60)}:${String(r % 60).padStart(2, "0")}`;
        },
        // The warning is open while it is due or the session has ended; it is shown modally, so the page behind is inert.
        draw() {
            this.now = Date.now();
            const open = this.ended !== null || this.remaining() <= WARN_SECONDS;
            const dialog = this.$refs.timeout;
            if (open && !dialog.open) dialog.showModal();
            if (!open && dialog.open) dialog.close();
        },
        start() {
            this.ends = Date.now() + SESSION_MS;
            this.ended = null;
            this.renewing = false;
            this.refused = false;
            this.announced = {};
            this.request += 1;
            this.announcement = "";
            this.draw();
        },
        end(at) {
            // An answer still on its way belongs to a session that has ended.
            this.ended = at;
            this.renewing = false;
            this.request += 1;
            this.announcement = "You have been signed out";
            this.draw();
        },
        tick() {
            if (this.ended !== null) return;
            this.now = Date.now();
            const r = this.remaining();
            if (r === 0) return this.end(this.ends);
            const due = ANNOUNCE_AT.find((x) => r <= x && !this.announced[x]);
            if (due !== undefined && r <= WARN_SECONDS) {
                for (const x of ANNOUNCE_AT) if (x >= due) this.announced[x] = true;
                this.announcement = timeLeft(due);
            }
            this.draw();
        },
        stay() {
            const asked = (this.request += 1);
            this.renewing = true;
            this.refused = false;
            this.announcement = "Asking to extend your session…";
            const [accepted, after] = RESPONSES[this.response];
            setTimeout(() => {
                if (asked !== this.request || this.ended !== null) return; // too late: the session ended first
                // The deadline decides, not the tick: a late or throttled tab can run this answer before the tick that says so.
                if (Date.now() >= this.ends) return this.tick();
                this.renewing = false;
                if (!accepted) {
                    this.refused = true;
                    this.announcement =
                        "Your session could not be extended. Copy your notes somewhere safe before the time runs out.";
                    return;
                }
                this.ends = Date.now() + SESSION_MS;
                this.announced = {};
                this.announcement = "";
                this.extended = `Your session was extended until ${CLOCK.format(this.ends)}`;
                this.draw();
            }, after);
        },
        signOut() {
            this.end(Date.now());
        },
    }));
