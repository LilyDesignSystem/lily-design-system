import type { Messages } from "./types.ts";

const en: Messages = {
    title: "Invite a member",
    intro: "Share this message with the person you are inviting, in the language they read.",
    messageLanguage: "Message language",
    both: "Both",
    languageName: { en: "English", cy: "Welsh" },
    loading: (language) => `Loading the ${language} message`,
    copy: (language) => `Copy the ${language} message`,
    copied: "Copied",
    invitation: (organisation, link) =>
        `${organisation} has invited you to edit its roadmaps. Accept the invitation: ${link}`,
};
export default en;
