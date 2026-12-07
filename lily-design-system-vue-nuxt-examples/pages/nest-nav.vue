<script setup lang="ts">
// Nest navigation in a modal drawer (tasks.md P66-T3): one level shown at a time, a way back, focus moving with the
// level, and Escape closing the whole drawer. e2e/nest-nav.spec.ts checks it in a real browser.
import { ref } from "vue";
import Button from "~/components/Button.vue";
import Drawer from "~/components/Drawer.vue";
import NestBackButton from "~/components/NestBackButton.vue";
import NestButton from "~/components/NestButton.vue";
import NestList from "~/components/NestList.vue";
import NestListItem from "~/components/NestListItem.vue";
import NestNav from "~/components/NestNav.vue";

const open = ref(false);
// Kept here, so the drawer reopens at the level it was left on.
const path = ref<string[]>([]);

useHead({ title: "Nest navigation — Lily Design System" });
</script>

<template>
    <main class="page-wrapper">
        <h1>Nest navigation</h1>
        <p>
            A drawer with more links than fit one list. A button opens the level below, the back
            button returns, and Escape closes the drawer.
        </p>
        <Button @click="open = true">All services</Button>
        <Drawer
            v-model:open="open"
            label="All services"
        >
            <Button @click="open = false">Close</Button>
            <NestNav
                v-model:path="path"
                label="Services"
            >
                <NestList>
                    <NestListItem>
                        <a href="#urgent-care">Urgent care</a>
                    </NestListItem>
                    <NestListItem value="appointments">
                        <NestButton>Appointments</NestButton>
                        <NestList label="Appointments">
                            <NestListItem>
                                <NestBackButton label="Back to all services"
                                    >All services</NestBackButton
                                >
                            </NestListItem>
                            <NestListItem>
                                <a href="#appointments">All appointments</a>
                            </NestListItem>
                            <NestListItem value="clinics">
                                <NestButton>Clinics</NestButton>
                                <NestList label="Clinics">
                                    <NestListItem>
                                        <NestBackButton label="Back to appointments"
                                            >Appointments</NestBackButton
                                        >
                                    </NestListItem>
                                    <NestListItem>
                                        <a href="#physiotherapy">Physiotherapy</a>
                                    </NestListItem>
                                    <NestListItem>
                                        <a href="#dietetics">Dietetics</a>
                                    </NestListItem>
                                </NestList>
                            </NestListItem>
                        </NestList>
                    </NestListItem>
                    <NestListItem value="records">
                        <NestButton>Health records</NestButton>
                        <NestList label="Health records">
                            <NestListItem>
                                <NestBackButton label="Back to all services"
                                    >All services</NestBackButton
                                >
                            </NestListItem>
                            <NestListItem>
                                <a href="#medicines">Medicines</a>
                            </NestListItem>
                            <NestListItem>
                                <a href="#results">Test results</a>
                            </NestListItem>
                        </NestList>
                    </NestListItem>
                </NestList>
            </NestNav>
        </Drawer>
    </main>
</template>
