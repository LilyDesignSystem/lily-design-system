import type { UiStrings } from "../i18n.js";

export default {
    skipLink: "跳到主要内容",
    nav: {
        label: "主要",
        home: "首页",
        components: "组件",
        tutorials: "教程",
        examples: "示例",
        skills: "技能",
        help: "帮助",
        about: "关于",
        github: "GitHub",
    },
    footer: {
        license:
            "免费开源软件 — BSD、MIT、Apache-2.0、OGL-UK-3.0、CC-BY-SA-4.0、GPL-2.0 或 GPL-3.0。",
        trademark: "Lily™ 和 Lily Design System™ 是商标。",
        why: "为什么选择 Lily",
    },
    pickerLabels: {
        theme: "主题",
        locale: "语言",
        textSize: "文字大小",
        share: "分享",
        link: "地点",
        search: "搜索",
        searchInput: "搜索词",
        searchSubmit: "搜索",
    },
    home: {
        heroTitle: "更好地设计网页。",
        heroTagline:
            "Lily 是一个免费、开源、以用户为中心的设计系统,提供数百个组件、数十种主题,并支持所有主流框架。",
        frameworks: "支持的框架",
        tutorials: {
            heading: "教程",
            description: "在你使用的框架中,按部就班地学习 Lily。",
        },
        components: {
            heading: "组件目录",
            description: "数百个可复用、无障碍的组件,每个都有文档和演示。",
        },
        examples: {
            heading: "示例应用",
            description: "七个完整、带样式的参考应用,你可以克隆并自行调整。",
        },
        styles: { heading: "样式", description: "原则、颜色、字体排印、图标、布局和页面模板。" },
        compare: { heading: "对比", description: "Lily 与其他设计系统的关系，公正地说明。" },
        accessibility: {
            heading: "无障碍",
            description: "哪些已验证、哪些没有，以及如何报告问题。",
        },
    },
} satisfies UiStrings;
