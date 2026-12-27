import type { UiStrings } from "../i18n.js";

export default {
    skipLink: "Перейти к основному содержимому",
    nav: {
        label: "Основная",
        home: "Главная",
        components: "Компоненты",
        tutorials: "Уроки",
        examples: "Примеры",
        skills: "Навыки",
        help: "Помощь",
        about: "О проекте",
        github: "GitHub",
    },
    footer: {
        license:
            "Бесплатное программное обеспечение с открытым исходным кодом — BSD, MIT, Apache-2.0, OGL-UK-3.0, CC-BY-SA-4.0, GPL-2.0 или GPL-3.0.",
        trademark: "Lily™ и Lily Design System™ являются товарными знаками.",
        why: "Почему Lily",
    },
    pickerLabels: {
        theme: "Тема",
        locale: "Язык",
        textSize: "Размер текста",
        share: "Поделиться",
        link: "Места",
        search: "Поиск",
        searchInput: "Поисковый запрос",
        searchSubmit: "Найти",
    },
    home: {
        heroTitle: "Создавайте веб-дизайн лучше.",
        heroTagline:
            "Lily — бесплатная, ориентированная на пользователя система дизайна с открытым исходным кодом: сотни компонентов, десятки тем и все основные фреймворки.",
        frameworks: "Поддерживаемые фреймворки",
        tutorials: {
            heading: "Уроки",
            description: "Изучайте Lily шаг за шагом на нужном вам фреймворке.",
        },
        components: {
            heading: "Каталог компонентов",
            description:
                "Сотни переиспользуемых, доступных компонентов — каждый задокументирован и показан в действии.",
        },
        examples: {
            heading: "Примеры приложений",
            description:
                "Семь полноценных стилизованных эталонных приложений, которые можно клонировать и изменить.",
        },
        styles: {
            heading: "Стили",
            description: "Принципы, цвета, шрифты, значки, макеты и шаблоны страниц.",
        },
        compare: {
            heading: "Сравнения",
            description: "Как Lily соотносится с другими дизайн-системами — честно.",
        },
        accessibility: {
            heading: "Доступность",
            description: "Что проверено, что нет, и как сообщить о проблеме.",
        },
    },
} satisfies UiStrings;
