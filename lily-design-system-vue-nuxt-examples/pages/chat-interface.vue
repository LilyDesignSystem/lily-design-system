<script setup lang="ts">
// A chat interface (tasks.md P22-T29, spec/coss-ui-lessons item 6), ported from the SvelteKit reference. Scripted content only:
// nothing is sent to any service. The conversation is a ChatNav of ChatMessages; an earlier tool call failed and says so in
// words, with its error as an alert; a reply streams in word by word inside StreamingText, busy while it moves and announced once
// when it settles; and the ChatComposer sends on Enter and becomes Stop while a reply streams. Stopping keeps what had arrived
// and says it was stopped. e2e/chat-interface.spec.ts checks it by keyboard alone.
import { onBeforeUnmount, onMounted, ref } from "vue";

type Message = { id: number; author: "you" | "assistant"; text: string; stopped?: boolean };

const AUTHOR = { you: "You", assistant: "Assistant (scripted)" };
// The scripted replies, used in turn. A real service supplies its own; this page invents nothing about the question asked.
const REPLIES = [
    "This is a scripted example, so I cannot look anything up. In a real service, my answer would arrive here a few words at a time, and a screen reader would hear it once, when it is complete.",
    "Still scripted. You can stop a reply while it streams: the words that have arrived stay, and the message says it was stopped.",
    "One more scripted reply. Press Shift and Enter for a new line in your message; Enter on its own sends it.",
];
// One word every so often; a real stream arrives at the network's pace.
const WORD_MS = 120;
const TOOL_INPUT = '{ "place": "Riverside pharmacy", "day": "Saturday" }';

const messages = ref<Message[]>([
    { id: 1, author: "you", text: "When does the Riverside pharmacy (invented) open on Saturday?" },
    {
        id: 2,
        author: "assistant",
        text: "I tried to check the pharmacy's opening hours, but the opening-hours service did not answer, so I cannot tell you. Please call the pharmacy, or try again later.",
    },
]);
const draft = ref("");
const streaming = ref(false);
const streamed = ref("");
const ready = ref(false);
let timer: ReturnType<typeof setTimeout> | undefined;
let words: string[] = [];
let replyIndex = 0;
let nextId = 3;
onMounted(() => (ready.value = true));
onBeforeUnmount(() => clearTimeout(timer));

function finish(stopped: boolean) {
    clearTimeout(timer);
    messages.value.push({ id: nextId++, author: "assistant", text: streamed.value, stopped });
    streamed.value = "";
    streaming.value = false;
}

function step() {
    const word = words.shift();
    if (word === undefined) return finish(false);
    streamed.value += word;
    timer = setTimeout(step, WORD_MS);
}

function send(text: string) {
    messages.value.push({ id: nextId++, author: "you", text: text.trim() });
    draft.value = "";
    words = REPLIES[replyIndex++ % REPLIES.length].split(/(?<= )/);
    streamed.value = "";
    streaming.value = true;
    timer = setTimeout(step, WORD_MS);
}
</script>

<template>
    <main class="page-wrapper">
        <BackLink href="/">Back to examples</BackLink>
        <h1>Chat interface</h1>
        <p>
            A scripted conversation with an invented assistant. Nothing you type is sent anywhere,
            and the replies are fixed text.
        </p>

        <ChatNav label="Conversation">
            <ChatList label="Messages">
                <ChatListItem
                    v-for="message in messages"
                    :key="message.id"
                >
                    <ChatMessage
                        :label="AUTHOR[message.author]"
                        :data-author="message.author"
                    >
                        <h2 class="chat-message-author">{{ AUTHOR[message.author] }}</h2>
                        <!-- The tool call that failed, before the reply that explains it. -->
                        <ToolCall
                            v-if="message.id === 2"
                            status="error"
                            :open="true"
                        >
                            <template #summary>
                                <ToolCallName>opening_hours</ToolCallName>
                                <ToolCallStatus status="error">Failed</ToolCallStatus>
                            </template>
                            <ToolCallInput label="Input">
                                <pre>{{ TOOL_INPUT }}</pre>
                            </ToolCallInput>
                            <ToolCallError
                                >The opening-hours service did not answer within 10
                                seconds.</ToolCallError
                            >
                        </ToolCall>
                        <p class="chat-message-text">{{ message.text }}</p>
                        <p
                            v-if="message.stopped"
                            class="chat-message-stopped"
                        >
                            Stopped before the reply was complete.
                        </p>
                    </ChatMessage>
                </ChatListItem>
                <ChatListItem
                    v-if="streaming"
                    :current="true"
                >
                    <ChatMessage
                        :label="AUTHOR.assistant"
                        data-author="assistant"
                    >
                        <h2 class="chat-message-author">{{ AUTHOR.assistant }}</h2>
                        <StreamingText
                            label="Reply"
                            :streaming="streaming"
                        >
                            <p class="chat-message-text">{{ streamed }}</p>
                        </StreamingText>
                    </ChatMessage>
                </ChatListItem>
            </ChatList>
        </ChatNav>

        <ChatComposer
            v-model="draft"
            label="Message"
            send-label="Send"
            stop-label="Stop"
            :busy="streaming"
            :disabled="!ready"
            @send="send"
            @stop="finish(true)"
        />
    </main>
</template>
