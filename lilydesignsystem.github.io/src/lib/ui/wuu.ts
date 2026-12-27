import type { UiStrings } from "../i18n.js";

export default {
    skipLink: "跳到主要内容",
    nav: {
        label: "主要",
        home: "首页",
        components: "组件",
        tutorials: "教程",
        examples: "例子",
        skills: "技能",
        help: "帮助",
        about: "关于",
        github: "GitHub",
    },
    footer: {
        license:
            "免费开源软件 — BSD、MIT、Apache-2.0、OGL-UK-3.0、CC-BY-SA-4.0、GPL-2.0 或者 GPL-3.0。",
        trademark: "Lily™ 搭 Lily Design System™ 是商标。",
        why: "为啥用 Lily",
    },
    pickerLabels: {
        theme: "主题",
        locale: "语言",
        textSize: "字体大小",
        share: "分享",
        link: "地方",
        search: "搜索",
        searchInput: "搜索关键词",
        searchSubmit: "搜索",
    },
    home: {
        heroTitle: "拿网页设计做得更好。",
        heroTagline:
            "Lily 是一套免费、开源、以用户为中心个设计系统,有几百个组件、几十个主题,支持所有主流框架。",
        frameworks: "支持个框架",
        tutorials: { heading: "教程", description: "一步一步学 Lily,侬用啥框架都可以。" },
        components: {
            heading: "组件",
            description: "几百个可以重复用、人人用得来个组件,每一个侪有文档搭演示。",
        },
        examples: { heading: "例子", description: "七个完整、带样式个参考应用,可以克隆过来改。" },
    },
} satisfies UiStrings;
