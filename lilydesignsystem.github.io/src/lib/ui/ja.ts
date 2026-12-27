import type { UiStrings } from "../i18n.js";

export default {
    skipLink: "メインコンテンツへスキップ",
    nav: {
        label: "メイン",
        home: "ホーム",
        components: "コンポーネント",
        tutorials: "チュートリアル",
        examples: "サンプル",
        skills: "スキル",
        help: "ヘルプ",
        about: "概要",
        github: "GitHub",
    },
    footer: {
        license:
            "無料のオープンソース — BSD、MIT、Apache-2.0、OGL-UK-3.0、CC-BY-SA-4.0、GPL-2.0、または GPL-3.0。",
        trademark: "Lily™ および Lily Design System™ は商標です。",
        why: "Lily を選ぶ理由",
    },
    pickerLabels: {
        theme: "テーマ",
        locale: "言語",
        textSize: "文字サイズ",
        share: "共有",
        link: "ページ",
        search: "検索",
        searchInput: "検索語",
        searchSubmit: "検索",
    },
    home: {
        heroTitle: "ウェブデザインをもっと良く。",
        heroTagline:
            "Lily は、数百のコンポーネントと数十のテーマを備え、すべての主要フレームワークに対応した、無料でオープンソースの、ユーザー中心のデザインシステムです。",
        frameworks: "対応フレームワーク",
        tutorials: {
            heading: "チュートリアル",
            description: "お使いのフレームワークで、Lily を一歩ずつ学べます。",
        },
        components: {
            heading: "コンポーネント",
            description:
                "再利用できるアクセシブルなコンポーネントが数百あり、それぞれにドキュメントとデモがあります。",
        },
        examples: {
            heading: "サンプル",
            description:
                "クローンして調整できる、スタイル付きの完全なリファレンスアプリケーションが 7 つあります。",
        },
        styles: {
            heading: "スタイル",
            description: "原則、色、タイポグラフィ、アイコン、レイアウト、ページテンプレート。",
        },
        compare: {
            heading: "比較",
            description: "Lily が他のデザインシステムとどう関わるかを、公平に述べます。",
        },
        accessibility: {
            heading: "アクセシビリティ",
            description: "何が検証され、何が検証されていないか、問題の報告方法。",
        },
    },
} satisfies UiStrings;
