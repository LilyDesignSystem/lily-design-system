import type { UiStrings } from "../i18n.js";

export default {
    skipLink: "跳去主要內容",
    nav: {
        label: "主要",
        home: "主頁",
        components: "元件",
        tutorials: "教學",
        examples: "範例",
        skills: "技能",
        help: "幫助",
        about: "關於",
        github: "GitHub",
    },
    footer: {
        license:
            "免費開源軟件 — BSD、MIT、Apache-2.0、OGL-UK-3.0、CC-BY-SA-4.0、GPL-2.0 或 GPL-3.0。",
        trademark: "Lily™ 同 Lily Design System™ 係商標。",
        why: "點解揀 Lily",
    },
    pickerLabels: {
        theme: "主題",
        locale: "語言",
        textSize: "文字大細",
        share: "分享",
        link: "地方",
        search: "搜尋",
        searchInput: "搜尋字詞",
        searchSubmit: "搜尋",
    },
    home: {
        heroTitle: "令網頁設計做得更好。",
        heroTagline:
            "Lily 係一套免費、開源、以用戶為中心嘅設計系統,有幾百個元件、幾十個主題,支援所有主流框架。",
        frameworks: "支援嘅框架",
        tutorials: { heading: "教學", description: "一步一步學 Lily,你用邊個框架都得。" },
        components: {
            heading: "元件",
            description: "幾百個可以重用又無障礙嘅元件,每個都有文件同示範。",
        },
        examples: {
            heading: "範例",
            description: "七個完整、有樣式嘅參考應用程式,可以複製返嚟改。",
        },
        styles: { heading: "樣式", description: "原則、顏色、字體排印、圖示、版面同頁面範本。" },
        compare: { heading: "比較", description: "Lily 同其他設計系統嘅關係，公平咁講。" },
        accessibility: { heading: "無障礙", description: "邊啲已驗證、邊啲冇，同埋點樣報告問題。" },
    },
} satisfies UiStrings;
