<script lang="ts">
    // A chat interface (tasks.md P22-T29, spec/coss-ui-lessons item 6). Scripted content only: nothing is sent to any service.
    // The conversation is a ChatNav of ChatMessages; an earlier tool call failed and says so in words, with its error as an
    // alert; a reply streams in word by word inside StreamingText, busy while it moves and announced once when it settles; and
    // the ChatComposer sends on Enter and becomes Stop while a reply streams. Stopping keeps what had arrived and says it was
    // stopped. e2e/chat-interface.spec.ts checks it by keyboard alone.
    import { onDestroy, onMount } from "svelte";
    import BackLink from "#lib/components/BackLink/BackLink.svelte";
    import ChatNav from "#lib/components/ChatNav/ChatNav.svelte";
    import ChatList from "#lib/components/ChatList/ChatList.svelte";
    import ChatListItem from "#lib/components/ChatListItem/ChatListItem.svelte";
    import ChatMessage from "#lib/components/ChatMessage/ChatMessage.svelte";
    import ChatComposer from "#lib/components/ChatComposer/ChatComposer.svelte";
    import StreamingText from "#lib/components/StreamingText/StreamingText.svelte";
    import ToolCall from "#lib/components/ToolCall/ToolCall.svelte";
    import ToolCallName from "#lib/components/ToolCallName/ToolCallName.svelte";
    import ToolCallStatus from "#lib/components/ToolCallStatus/ToolCallStatus.svelte";
    import ToolCallInput from "#lib/components/ToolCallInput/ToolCallInput.svelte";
    import ToolCallError from "#lib/components/ToolCallError/ToolCallError.svelte";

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

    const messages: Message[] = $state([
        {
            id: 1,
            author: "you",
            text: "When does the Riverside pharmacy (invented) open on Saturday?",
        },
        {
            id: 2,
            author: "assistant",
            text: "I tried to check the pharmacy's opening hours, but the opening-hours service did not answer, so I cannot tell you. Please call the pharmacy, or try again later.",
        },
    ]);
    let draft = $state("");
    let streaming = $state(false);
    let streamed = $state("");
    let replyIndex = 0;
    let nextId = 3;
    let timer: ReturnType<typeof setTimeout> | undefined;
    let words: string[] = [];
    let ready = $state(false);
    onMount(() => (ready = true));
    onDestroy(() => clearTimeout(timer));

    function finish(stopped: boolean) {
        clearTimeout(timer);
        messages.push({ id: nextId++, author: "assistant", text: streamed, stopped });
        streamed = "";
        streaming = false;
    }

    function step() {
        const word = words.shift();
        if (word === undefined) return finish(false);
        streamed += word;
        timer = setTimeout(step, WORD_MS);
    }

    function send(text: string) {
        messages.push({ id: nextId++, author: "you", text: text.trim() });
        draft = "";
        words = REPLIES[replyIndex++ % REPLIES.length].split(/(?<= )/);
        streamed = "";
        streaming = true;
        timer = setTimeout(step, WORD_MS);
    }
</script>

<svelte:head>
    <title>Chat interface — Lily SvelteKit examples</title>
</svelte:head>

<main class="page-wrapper">
    <BackLink href="/">Back to examples</BackLink>
    <h1>Chat interface</h1>
    <p>
        A scripted conversation with an invented assistant. Nothing you type is sent anywhere, and
        the replies are fixed text.
    </p>

    <ChatNav label="Conversation">
        <ChatList label="Messages">
            {#each messages as message (message.id)}
                <ChatListItem>
                    <ChatMessage
                        label={AUTHOR[message.author]}
                        data-author={message.author}
                    >
                        <h2 class="chat-message-author">{AUTHOR[message.author]}</h2>
                        {#if message.id === 2}
                            <!-- The tool call that failed, before the reply that explains it. -->
                            <ToolCall
                                status="error"
                                open
                            >
                                {#snippet summary()}
                                    <ToolCallName>opening_hours</ToolCallName>
                                    <ToolCallStatus status="error">Failed</ToolCallStatus>
                                {/snippet}
                                <ToolCallInput label="Input"
                                    ><pre>{'{ "place": "Riverside pharmacy", "day": "Saturday" }'}</pre></ToolCallInput
                                >
                                <ToolCallError
                                    >The opening-hours service did not answer within 10 seconds.</ToolCallError
                                >
                            </ToolCall>
                        {/if}
                        <p class="chat-message-text">{message.text}</p>
                        {#if message.stopped}
                            <p class="chat-message-stopped">
                                Stopped before the reply was complete.
                            </p>
                        {/if}
                    </ChatMessage>
                </ChatListItem>
            {/each}
            {#if streaming}
                <ChatListItem current>
                    <ChatMessage
                        label={AUTHOR.assistant}
                        data-author="assistant"
                    >
                        <h2 class="chat-message-author">{AUTHOR.assistant}</h2>
                        <StreamingText
                            label="Reply"
                            {streaming}
                        >
                            <p class="chat-message-text">{streamed}</p>
                        </StreamingText>
                    </ChatMessage>
                </ChatListItem>
            {/if}
        </ChatList>
    </ChatNav>

    <ChatComposer
        label="Message"
        sendLabel="Send"
        stopLabel="Stop"
        bind:value={draft}
        busy={streaming}
        disabled={!ready}
        onSend={send}
        onStop={() => finish(true)}
    />
</main>
