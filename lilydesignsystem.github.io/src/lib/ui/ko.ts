import type { UiStrings } from "../i18n.js";

export default {
    skipLink: "본문으로 건너뛰기",
    nav: {
        label: "주요",
        home: "홈",
        components: "컴포넌트",
        tutorials: "튜토리얼",
        examples: "예제",
        skills: "스킬",
        help: "도움말",
        about: "소개",
        github: "GitHub",
    },
    footer: {
        license:
            "무료 오픈 소스 — BSD, MIT, Apache-2.0, OGL-UK-3.0, CC-BY-SA-4.0, GPL-2.0 또는 GPL-3.0.",
        trademark: "Lily™ 및 Lily Design System™은 상표입니다.",
        why: "Lily를 선택하는 이유",
    },
    pickerLabels: {
        theme: "테마",
        locale: "언어",
        textSize: "글자 크기",
        share: "공유",
        link: "페이지",
        search: "검색",
        searchInput: "검색어",
        searchSubmit: "검색",
    },
    home: {
        heroTitle: "웹 디자인을 더 잘 만드세요.",
        heroTagline:
            "Lily는 수백 개의 컴포넌트와 수십 가지 테마를 갖추고 모든 주요 프레임워크를 지원하는 무료 오픈 소스 사용자 중심 디자인 시스템입니다.",
        frameworks: "지원 프레임워크",
        tutorials: {
            heading: "튜토리얼",
            description: "사용하는 프레임워크에서 Lily를 단계별로 배워 보세요.",
        },
        components: {
            heading: "컴포넌트",
            description: "재사용 가능한 접근성 컴포넌트 수백 개, 각각 문서와 데모가 있습니다.",
        },
        examples: {
            heading: "예제",
            description:
                "복제해서 조정할 수 있는, 스타일이 적용된 완전한 참조 애플리케이션 일곱 개.",
        },
        styles: {
            heading: "스타일",
            description: "원칙, 색상, 타이포그래피, 아이콘, 레이아웃, 페이지 템플릿.",
        },
        compare: {
            heading: "비교",
            description: "Lily가 다른 디자인 시스템과 어떤 관계인지 공정하게 설명합니다.",
        },
        accessibility: {
            heading: "접근성",
            description: "무엇이 검증되고 무엇이 아닌지, 문제를 신고하는 방법.",
        },
    },
} satisfies UiStrings;
