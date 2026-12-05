<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref } from "vue";

const confirmOpen = ref(false);
const alertOpen = ref(false);
const drawerOpen = ref(false);
const deleted = ref(false);
const tip = ref(false);

// WCAG 1.4.13: Escape dismisses the tooltip while focus or the pointer stays on the button (tasks.md P65-T19).
function dismissTip(event: KeyboardEvent) {
    if (event.key === "Escape") tip.value = false;
}
onMounted(() => document.addEventListener("keydown", dismissTip));
onUnmounted(() => document.removeEventListener("keydown", dismissTip));

function handleDelete() {
    deleted.value = true;
    confirmOpen.value = false;
}

// Session timeout (tasks.md P58-T2; ported from the SvelteKit reference, spec/lessons/dhcw-design-system). TimeoutDialog only shows a modal while `open`; the
// clock, the words and the renewal are this page's. The clock is Date.now() read once a second, so a test can control it.
// The session is shown as extended only when the (simulated) service says so: a refusal keeps the warning with a reason,
// and once the session has ended a late answer changes nothing. The visible countdown changes every second; the polite
// live region speaks only at 60, 30 and 10 seconds left, and once for each outcome. All of it is synthetic.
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

const response = ref<keyof typeof RESPONSES>("accept");
const notes = ref("");
const now = ref(0);
const sessionEnds = ref(0);
const sessionReady = ref(false);
const renewing = ref(false);
const refused = ref(false);
const ended = ref<number | null>(null);
const announcement = ref("");
const pageStatus = ref("");
let announced = new Set<number>();
let request = 0;

const remaining = computed(() => Math.max(0, Math.ceil((sessionEnds.value - now.value) / 1000)));
const countdown = computed(
    () => `${Math.floor(remaining.value / 60)}:${String(remaining.value % 60).padStart(2, "0")}`,
);
const warningOpen = computed(
    () => sessionReady.value && (ended.value !== null || remaining.value <= WARN_SECONDS),
);

function startSession() {
    now.value = Date.now();
    sessionEnds.value = now.value + SESSION_MS;
    renewing.value = false;
    refused.value = false;
    ended.value = null;
    announcement.value = "";
    announced = new Set();
    request++;
}

function tick() {
    now.value = Date.now();
    if (ended.value !== null) return;
    if (remaining.value === 0) {
        ended.value = sessionEnds.value;
        renewing.value = false;
        request++; // an answer still on its way belongs to a session that has ended
        announcement.value = t.endedTitle;
        return;
    }
    const due = ANNOUNCE_AT.find((s) => remaining.value <= s && !announced.has(s));
    if (due !== undefined && remaining.value <= WARN_SECONDS) {
        for (const s of ANNOUNCE_AT) if (s >= due) announced.add(s);
        announcement.value = t.timeLeft(due);
    }
}

function staySignedIn() {
    renewing.value = true;
    refused.value = false;
    announcement.value = t.renewing;
    const asked = ++request;
    const { ok, delayMs } = RESPONSES[response.value];
    setTimeout(() => {
        if (asked !== request || ended.value !== null) return; // too late: the session ended first
        // The deadline decides, not the tick: a late or throttled tab can run this answer before the tick that says so.
        if (Date.now() >= sessionEnds.value) return tick();
        renewing.value = false;
        if (!ok) {
            refused.value = true;
            announcement.value = t.refused;
            return;
        }
        now.value = Date.now();
        sessionEnds.value = now.value + SESSION_MS;
        announced = new Set();
        announcement.value = "";
        pageStatus.value = t.extended(clockTime(sessionEnds.value));
    }, delayMs);
}

function signOut() {
    ended.value = Date.now();
    renewing.value = false;
    request++;
    announcement.value = t.endedTitle;
}

let clock: ReturnType<typeof setInterval> | undefined;
onMounted(() => {
    startSession();
    sessionReady.value = true;
    clock = setInterval(tick, 1000);
});
onUnmounted(() => clearInterval(clock));
</script>

<template>
    <main class="page-wrapper">
        <h1>Dialog Examples</h1>

        <section class="section">
            <!-- Shown on hover and focus alike; the tooltip is inside, so the pointer can move onto it. -->
            <span
                style="anchor-name: --delete-account"
                @mouseenter="tip = true"
                @mouseleave="tip = false"
                @focusin="tip = true"
                @focusout="tip = false"
            >
                <Button
                    aria-describedby="delete-tip"
                    @click="confirmOpen = true"
                    :disabled="deleted"
                >
                    Delete Account
                </Button>
                <Tooltip
                    id="delete-tip"
                    label="Opens a confirmation dialog"
                    v-model:visible="tip"
                    style="position-anchor: --delete-account"
                />
            </span>

            <Dialog
                v-if="confirmOpen"
                :open="confirmOpen"
                label="Confirm account deletion"
            >
                <h3>Delete your account?</h3>
                <p>This action cannot be undone. All your data will be permanently removed.</p>
                <div>
                    <Button @click="confirmOpen = false">Cancel</Button>
                    <Button @click="handleDelete">Delete permanently</Button>
                </div>
            </Dialog>
        </section>

        <section class="section">
            <Button @click="alertOpen = true"> Show Session Warning </Button>

            <AlertDialog
                v-if="alertOpen"
                :open="alertOpen"
                label="Session expiring"
            >
                <p>
                    Your session will expire in 5 minutes. Save your work to avoid losing changes.
                </p>
                <Button @click="alertOpen = false"> Dismiss </Button>
            </AlertDialog>
        </section>

        <section class="section">
            <Button @click="drawerOpen = true"> Open Help Panel </Button>

            <Drawer
                v-if="drawerOpen"
                :open="drawerOpen"
                label="Help panel"
                side="right"
            >
                <h3>Need help?</h3>
                <ul>
                    <li><a href="/docs/getting-started">Getting Started</a></li>
                    <li><a href="/docs/faq">FAQ</a></li>
                    <li><a href="/docs/api">API Reference</a></li>
                </ul>
                <Button @click="drawerOpen = false">Close</Button>
            </Drawer>
        </section>

        <p
            v-if="deleted"
            role="status"
        >
            Account has been deleted.
        </p>
        <h2 id="session-timeout-heading">Session timeout</h2>
        <section
            class="session-timeout-example"
            aria-labelledby="session-timeout-heading"
            :data-session-ready="sessionReady ? '' : undefined"
        >
            <p>
                An invented session of two minutes. The warning opens with one minute left. Choose
                what the simulated service answers when you ask to stay signed in.
            </p>
            <p>
                <label for="session-response">The service will</label>
                <select
                    id="session-response"
                    class="select"
                    v-model="response"
                >
                    <option value="accept">accept after 2 seconds</option>
                    <option value="refuse">refuse after 2 seconds</option>
                    <option value="late">accept after 90 seconds, too late</option>
                </select>
            </p>
            <p>
                <label for="session-notes">Notes</label>
                <textarea
                    id="session-notes"
                    class="textarea"
                    rows="3"
                    v-model="notes"
                ></textarea>
            </p>
            <p
                class="session-timeout-status"
                role="status"
            >
                {{ pageStatus }}
            </p>
        </section>

        <TimeoutDialog
            :open="warningOpen"
            aria-labelledby="session-timeout-title"
            aria-describedby="session-timeout-message"
            @cancel="(event: Event) => event.preventDefault()"
        >
            <template v-if="ended === null">
                <h2 id="session-timeout-title">{{ t.title }}</h2>
                <p id="session-timeout-message">
                    {{ t.warning }} <span class="session-timeout-countdown">{{ countdown }}</span
                    >.
                    <template v-if="refused"
                        ><strong class="session-timeout-refused">{{ t.refused }}</strong></template
                    >
                </p>
                <button
                    type="button"
                    class="button"
                    :disabled="renewing"
                    @click="staySignedIn"
                >
                    {{ renewing ? t.renewing : t.stay }}
                </button>
                <button
                    type="button"
                    class="button"
                    @click="signOut"
                >
                    {{ t.signOut }}
                </button> </template
            ><template v-else>
                <h2 id="session-timeout-title">{{ t.endedTitle }}</h2>
                <p id="session-timeout-message">{{ t.ended(clockTime(ended)) }}</p>
                <button
                    type="button"
                    class="button"
                    @click="startSession"
                >
                    {{ t.startAgain }}
                </button>
            </template>
            <p
                class="session-timeout-announcement"
                role="status"
            >
                {{ announcement }}
            </p>
        </TimeoutDialog>
    </main>
</template>
