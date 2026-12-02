<script setup lang="ts">
// Ported from the SvelteKit reference (lily-design-system-svelte-sveltekit-examples/src/routes), by the same rules.
import { onMounted, ref } from "vue";

// Volunteer assignments and NGO casework (tasks.md P54-T7). An invented community organisation. Applied, confirmed and
// waiting are three states, each in words. Two applicants both see the last place on a shift; the organisation's
// (simulated) server decides, so the first is confirmed and the second is told the place went first, put on the waiting
// list with their position, and offered a real alternative with places left. Open-ended work has no shift. A verification
// queue shows what the public would see before anything is published, without the contact's private details.
// e2e/volunteering.spec.ts checks it.

type Role = { id: string; title: string; when: string | null; places: number };
// The server's truth. Each applicant's panel shows a copy taken when it loaded, which can be out of date.
const server = ref<Role[]>([
    {
        id: "pack-6",
        title: "Food bank packing",
        when: "Saturday 6 December, 10:00 to 13:00",
        places: 1,
    },
    {
        id: "pack-13",
        title: "Food bank packing",
        when: "Saturday 13 December, 10:00 to 13:00",
        places: 4,
    },
    { id: "reading", title: "Reading buddy at the library", when: null, places: 3 },
]);
const waiting = ref<Record<string, string[]>>({});
type Outcome = {
    state: "applied" | "confirmed" | "waiting";
    words: string;
    alternative?: Role;
};
const outcomes = ref<Record<string, Outcome>>({});
const snapshot = (): Role[] => server.value.map((r) => ({ ...r }));
const views = ref<Record<string, Role[]>>({
    "Applicant A": snapshot(),
    "Applicant B": snapshot(),
});
const ready = ref(false);
onMounted(() => (ready.value = true));

function apply(who: string, roleId: string) {
    const role = server.value.find((r) => r.id === roleId)!;
    if (role.when === null) {
        // Open-ended work: no shift and no place count to win; a coordinator replies.
        outcomes.value[who] = {
            state: "applied",
            words: `Applied for ${role.title}. A coordinator will contact you within a week; there is no shift to book.`,
        };
        return;
    }
    if (role.places > 0) {
        server.value = server.value.map((r) =>
            r.id === roleId ? { ...r, places: r.places - 1 } : r,
        );
        outcomes.value[who] = {
            state: "confirmed",
            words: `Confirmed: ${role.title}, ${role.when}.`,
        };
        return;
    }
    const queue = [...(waiting.value[roleId] ?? []), who];
    waiting.value = { ...waiting.value, [roleId]: queue };
    const alternative = server.value.find(
        (r) => r.id !== roleId && r.title === role.title && r.places > 0,
    );
    outcomes.value[who] = {
        state: "waiting",
        words: `The last place on ${role.when} was taken just before you. You are on its waiting list, number ${queue.length}.`,
        alternative,
    };
}

function refresh(who: string) {
    views.value[who] = snapshot();
}

const STATE_WORDS = {
    applied: "Applied",
    confirmed: "Confirmed",
    waiting: "On the waiting list",
} as const;

// Listings sent in by partner groups, checked before they are published. The contact's phone is for the checker only.
type Listing = {
    id: string;
    title: string;
    group: string;
    area: string;
    contact: string;
    phone: string;
    verified: boolean;
};
const listings = ref<Listing[]>([
    {
        id: "L1",
        title: "Help at a winter coat swap",
        group: "Riverside Residents (invented)",
        area: "Riverside",
        contact: "Pat Example",
        phone: "07700 900123",
        verified: false,
    },
]);
const published = ref<Listing[]>([]);
function publish(id: string) {
    const l = listings.value.find((x) => x.id === id)!;
    listings.value = listings.value.filter((x) => x.id !== id);
    published.value = [...published.value, { ...l, verified: true }];
}

useHead({ title: "Volunteering — Lily Design System" });
</script>

<template>
    <Header label="Site header">
        <div class="page-wrapper">
            <h1>Volunteering</h1>
        </div>
    </Header>

    <main class="page-wrapper">
        <BackLink href="/">Back to examples</BackLink>
        <p>An invented community organisation. Two applicants use it at the same time.</p>

        <template
            v-for="who in Object.keys(views)"
            :key="who"
        >
            <section
                class="volunteer-panel"
                :aria-labelledby="`${who}-heading`.replace(' ', '-')"
                :data-who="who"
            >
                <h2 :id="`${who}-heading`.replace(' ', '-')">{{ who }}</h2>
                <ul class="volunteer-roles">
                    <template
                        v-for="role in views[who]"
                        :key="role.id"
                    >
                        <li>
                            <strong>{{ role.title }}</strong
                            >, {{ role.when ?? "open-ended, no shift"
                            }}{{
                                role.when
                                    ? `: ${role.places === 1 ? "1 place left" : `${role.places} places left`}`
                                    : ""
                            }}
                            <button
                                type="button"
                                class="button"
                                :disabled="!ready || Boolean(outcomes[who])"
                                @click="() => apply(who, role.id)"
                            >
                                Apply<span class="screen-reader-span"
                                    >: {{ role.title }}, {{ role.when ?? "open-ended" }}</span
                                >
                            </button>
                        </li>
                    </template>
                </ul>
                <button
                    type="button"
                    class="button"
                    :disabled="!ready"
                    @click="() => refresh(who)"
                >
                    Refresh the list
                </button>
                <div
                    class="volunteer-outcome"
                    role="status"
                    :data-state="outcomes[who]?.state"
                >
                    <template v-if="outcomes[who]">
                        <p>
                            <strong>{{ STATE_WORDS[outcomes[who].state] }}.</strong>
                            {{ outcomes[who].words }}
                        </p>
                        <template v-if="outcomes[who].alternative">
                            <p class="volunteer-alternative">
                                Places are still open on {{ outcomes[who].alternative.when }}:
                                {{ outcomes[who].alternative.places }} left.
                            </p>
                        </template>
                    </template>
                </div>
            </section>
        </template>

        <h2>Listings waiting to be checked</h2>
        <p>
            Partner groups send in opportunities. A checker sees the contact's details; the public
            preview never does.
        </p>
        <template
            v-for="l in listings"
            :key="l.id"
        >
            <section
                class="volunteer-listing"
                :aria-labelledby="`${l.id}-heading`"
            >
                <h3 :id="`${l.id}-heading`">{{ l.title }}</h3>
                <p class="volunteer-checker">
                    For the checker: {{ l.contact }}, {{ l.phone }}, {{ l.group }}.
                </p>
                <h4>Public preview</h4>
                <div class="volunteer-public-preview">
                    <p>
                        <strong>{{ l.title }}</strong
                        >, in {{ l.area }}, with {{ l.group }}. Apply through this page; we pass
                        your details on.
                    </p>
                </div>
                <button
                    type="button"
                    class="button"
                    :disabled="!ready"
                    @click="() => publish(l.id)"
                >
                    Checked: publish it
                </button>
            </section> </template
        ><template v-if="false">
            <p>No listings are waiting.</p>
        </template>
        <template v-if="published.length">
            <h2>Published</h2>
            <ul class="volunteer-published">
                <template
                    v-for="l in published"
                    :key="l.id"
                    ><li>
                        <strong>{{ l.title }}</strong
                        >, in {{ l.area }}, with {{ l.group }}.
                    </li></template
                >
            </ul>
        </template>
    </main>
</template>
