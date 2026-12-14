// UI chrome strings for the /<code>/ tree: nav, footer, picker
// labels, and the localized home page's hero/card copy. Deeper content
// (tutorials, component docs, etc.) is not translated yet — see
// spec/locales-for-global-sharing-with-svelte/index.md's "starts empty"
// rollout note.
//
// Proper nouns ("Lily", "Lily Design System", "GitHub") are left
// unconverted per that spec's "Guard against corruption" rule.

import { DEFAULT_LOCALE } from "./locales";

export type UiStrings = {
    skipLink: string;
    nav: {
        /** The accessible name of the header's main <nav>; a screen reader adds "navigation". */
        label: string;
        home: string;
        components: string;
        tutorials: string;
        examples: string;
        skills: string;
        help: string;
        about: string;
        github: string;
    };
    footer: {
        license: string;
        trademark: string;
        why: string;
    };
    pickerLabels: {
        theme: string;
        locale: string;
        textSize: string;
        share: string;
        link: string;
        search: string;
        searchInput: string;
        searchSubmit: string;
    };
    home: {
        heroTitle: string;
        heroTagline: string;
        frameworks: string;
        tutorials: { heading: string; description: string };
        components: { heading: string; description: string };
        examples: { heading: string; description: string };
        /** The three tiles added 2026-11-21 (P41-T8). A language without them shows the English words, see `homeTile`. */
        styles?: { heading: string; description: string };
        compare?: { heading: string; description: string };
        accessibility?: { heading: string; description: string };
    };
};

const en: UiStrings = {
    skipLink: "Skip to main content",
    nav: {
        label: "Main",
        home: "Home",
        components: "Components",
        tutorials: "Tutorials",
        examples: "Examples",
        skills: "Skills",
        help: "Help",
        about: "About",
        github: "GitHub",
    },
    footer: {
        license: "Free open source.",
        trademark: "Lily™ and Lily Design System™ are trademarks.",
        why: "Why Lily",
    },
    pickerLabels: {
        theme: "Theme",
        locale: "Language",
        textSize: "Text size",
        share: "Share",
        link: "Places",
        search: "Search",
        searchInput: "Search terms",
        searchSubmit: "Search",
    },
    home: {
        heroTitle: "Build web designs better.",
        heroTagline:
            "Lily is a free open-source user-centred design system with hundreds of components, dozens of themes, and all major frameworks.",
        frameworks: "Supported frameworks",
        tutorials: {
            heading: "Tutorials",
            description: "Learn Lily step by step, in whichever framework you use.",
        },
        components: {
            heading: "Components",
            description:
                "Hundreds of reusable, accessible components, each documented and demonstrated.",
        },
        examples: {
            heading: "Examples",
            description: "Seven complete, styled reference applications you can clone and adjust.",
        },
        styles: {
            heading: "Styles",
            description: "Principles, colours, typographies, icons, layouts and page templates.",
        },
        compare: {
            heading: "Compare",
            description: "How Lily relates to other design systems, said fairly.",
        },
        accessibility: {
            heading: "Accessibility",
            description: "What is verified, what is not, and how to report a problem.",
        },
    },
};

// The four English variants share this chrome-string set verbatim: none
// of these particular strings happen to have a US/UK spelling difference
// (no "colour"/"color", "organise"/"organize", etc. among them). The
// divergence that matters for these locales shows up in deeper prose
// content, not in nav/footer/picker labels.
const enGb: UiStrings = en;
const enGbOxendict: UiStrings = en;
// US spelling: "centered" where en, en-gb and en-gb-oxendict say "centred".
const enUs: UiStrings = {
    ...en,
    home: {
        ...en.home,
        heroTagline:
            "Lily is a free open-source user-centered design system with hundreds of components, dozens of themes, and all major frameworks.",
    },
};

const es: UiStrings = {
    skipLink: "Saltar al contenido principal",
    nav: {
        label: "Principal",
        home: "Inicio",
        components: "Componentes",
        tutorials: "Tutoriales",
        examples: "Ejemplos",
        skills: "Habilidades",
        help: "Ayuda",
        about: "Acerca de",
        github: "GitHub",
    },
    footer: {
        license:
            "Software libre y de código abierto — BSD, MIT, Apache-2.0, OGL-UK-3.0, CC-BY-SA-4.0, GPL-2.0 o GPL-3.0.",
        trademark: "Lily™ y Lily Design System™ son marcas registradas.",
        why: "Por qué Lily",
    },
    pickerLabels: {
        theme: "Tema",
        locale: "Idioma",
        textSize: "Tamaño del texto",
        share: "Compartir",
        link: "Lugares",
        search: "Buscar",
        searchInput: "Términos de búsqueda",
        searchSubmit: "Buscar",
    },
    home: {
        heroTitle: "Diseña mejor para la web.",
        heroTagline:
            "Lily es un sistema de diseño gratuito, de código abierto y centrado en el usuario, con cientos de componentes, decenas de temas y todos los frameworks principales.",
        frameworks: "Frameworks compatibles",
        tutorials: {
            heading: "Tutoriales",
            description: "Aprende Lily paso a paso, en el framework que uses.",
        },
        components: {
            heading: "Catálogo de componentes",
            description:
                "Cientos de componentes reutilizables y accesibles, cada uno documentado y demostrado.",
        },
        examples: {
            heading: "Aplicaciones de ejemplo",
            description:
                "Siete aplicaciones de referencia completas y con estilo que puedes clonar y adaptar.",
        },
        styles: {
            heading: "Estilos",
            description:
                "Principios, colores, tipografías, iconos, diseños y plantillas de página.",
        },
        compare: {
            heading: "Comparaciones",
            description: "Cómo se relaciona Lily con otros sistemas de diseño, dicho con justicia.",
        },
        accessibility: {
            heading: "Accesibilidad",
            description: "Qué se verifica, qué no, y cómo informar de un problema.",
        },
    },
};

const fr: UiStrings = {
    skipLink: "Passer au contenu principal",
    nav: {
        label: "Principale",
        home: "Accueil",
        components: "Composants",
        tutorials: "Tutoriels",
        examples: "Exemples",
        skills: "Compétences",
        help: "Aide",
        about: "À propos",
        github: "GitHub",
    },
    footer: {
        license:
            "Logiciel libre et open source — BSD, MIT, Apache-2.0, OGL-UK-3.0, CC-BY-SA-4.0, GPL-2.0 ou GPL-3.0.",
        trademark: "Lily™ et Lily Design System™ sont des marques déposées.",
        why: "Pourquoi Lily",
    },
    pickerLabels: {
        theme: "Thème",
        locale: "Langue",
        textSize: "Taille du texte",
        share: "Partager",
        link: "Places",
        search: "Rechercher",
        searchInput: "Termes de recherche",
        searchSubmit: "Rechercher",
    },
    home: {
        heroTitle: "Concevez mieux pour le web.",
        heroTagline:
            "Lily est un système de conception gratuit, open source et centré sur l’utilisateur, avec des centaines de composants, des dizaines de thèmes et tous les frameworks majeurs.",
        frameworks: "Frameworks pris en charge",
        tutorials: {
            heading: "Tutoriels",
            description: "Apprenez Lily étape par étape, dans le framework de votre choix.",
        },
        components: {
            heading: "Catalogue de composants",
            description:
                "Des centaines de composants réutilisables et accessibles, chacun documenté et illustré.",
        },
        examples: {
            heading: "Applications d'exemple",
            description:
                "Sept applications de référence complètes et stylisées, à cloner et adapter.",
        },
        styles: {
            heading: "Styles",
            description:
                "Principes, couleurs, typographies, icônes, mises en page et modèles de page.",
        },
        compare: {
            heading: "Comparaisons",
            description:
                "Comment Lily se situe par rapport aux autres systèmes de design, en toute équité.",
        },
        accessibility: {
            heading: "Accessibilité",
            description:
                "Ce qui est vérifié, ce qui ne l'est pas, et comment signaler un problème.",
        },
    },
};

const pt: UiStrings = {
    skipLink: "Pular para o conteúdo principal",
    nav: {
        label: "Principal",
        home: "Início",
        components: "Componentes",
        tutorials: "Tutoriais",
        examples: "Exemplos",
        skills: "Habilidades",
        help: "Ajuda",
        about: "Sobre",
        github: "GitHub",
    },
    footer: {
        license:
            "Software livre e de código aberto — BSD, MIT, Apache-2.0, OGL-UK-3.0, CC-BY-SA-4.0, GPL-2.0 ou GPL-3.0.",
        trademark: "Lily™ e Lily Design System™ são marcas registradas.",
        why: "Por que Lily",
    },
    pickerLabels: {
        theme: "Tema",
        locale: "Idioma",
        textSize: "Tamanho do texto",
        share: "Compartilhar",
        link: "Lugares",
        search: "Pesquisar",
        searchInput: "Termos de pesquisa",
        searchSubmit: "Pesquisar",
    },
    home: {
        heroTitle: "Crie designs melhores para a web.",
        heroTagline:
            "Lily é um sistema de design gratuito, de código aberto e centrado em quem o usa, com centenas de componentes, dezenas de temas e todos os principais frameworks.",
        frameworks: "Frameworks compatíveis",
        tutorials: {
            heading: "Tutoriais",
            description: "Aprenda Lily passo a passo, no framework que você usa.",
        },
        components: {
            heading: "Catálogo de componentes",
            description:
                "Centenas de componentes reutilizáveis e acessíveis, cada um documentado e demonstrado.",
        },
        examples: {
            heading: "Aplicativos de exemplo",
            description:
                "Sete aplicativos de referência completos e estilizados que você pode clonar e ajustar.",
        },
        styles: {
            heading: "Estilos",
            description: "Princípios, cores, tipografias, ícones, layouts e modelos de página.",
        },
        compare: {
            heading: "Comparações",
            description:
                "Como o Lily se relaciona com outros sistemas de design, dito com justiça.",
        },
        accessibility: {
            heading: "Acessibilidade",
            description: "O que é verificado, o que não é, e como relatar um problema.",
        },
    },
};

const ru: UiStrings = {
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
};

const hi: UiStrings = {
    skipLink: "मुख्य सामग्री पर जाएँ",
    nav: {
        label: "मुख्य",
        home: "होम",
        components: "कॉम्पोनेंट्स",
        tutorials: "ट्यूटोरियल",
        examples: "उदाहरण",
        skills: "स्किल्स",
        help: "सहायता",
        about: "परिचय",
        github: "GitHub",
    },
    footer: {
        license:
            "निःशुल्क और ओपन-सोर्स — BSD, MIT, Apache-2.0, OGL-UK-3.0, CC-BY-SA-4.0, GPL-2.0, या GPL-3.0।",
        trademark: "Lily™ और Lily Design System™ ट्रेडमार्क हैं।",
        why: "Lily क्यों",
    },
    pickerLabels: {
        theme: "थीम",
        locale: "भाषा",
        textSize: "टेक्स्ट का आकार",
        share: "साझा करें",
        link: "स्थान",
        search: "खोजें",
        searchInput: "खोज शब्द",
        searchSubmit: "खोजें",
    },
    home: {
        heroTitle: "वेब डिज़ाइन को बेहतर बनाइए।",
        heroTagline:
            "Lily एक निःशुल्क, ओपन-सोर्स, उपयोगकर्ता-केंद्रित डिज़ाइन सिस्टम है जिसमें सैकड़ों कॉम्पोनेंट्स, दर्जनों थीम और सभी प्रमुख फ्रेमवर्क हैं।",
        frameworks: "समर्थित फ़्रेमवर्क",
        tutorials: {
            heading: "ट्यूटोरियल",
            description: "जिस फ्रेमवर्क का आप उपयोग करते हैं, उसमें Lily को चरण-दर-चरण सीखें।",
        },
        components: {
            heading: "कॉम्पोनेंट कैटलॉग",
            description:
                "सैकड़ों पुन: प्रयोज्य, सुगम्य कॉम्पोनेंट्स — हर एक दस्तावेज़ित और प्रदर्शित।",
        },
        examples: {
            heading: "उदाहरण ऐप्स",
            description:
                "सात पूर्ण, स्टाइल किए गए संदर्भ ऐप्स जिन्हें आप क्लोन और समायोजित कर सकते हैं।",
        },
        styles: {
            heading: "शैलियाँ",
            description: "सिद्धांत, रंग, टाइपोग्राफ़ी, आइकन, लेआउट और पेज टेम्पलेट।",
        },
        compare: {
            heading: "तुलनाएँ",
            description: "Lily अन्य डिज़ाइन सिस्टम से कैसे संबंधित है, निष्पक्ष रूप से।",
        },
        accessibility: {
            heading: "पहुँचनीयता",
            description: "क्या सत्यापित है, क्या नहीं, और समस्या की रिपोर्ट कैसे करें।",
        },
    },
};

const id: UiStrings = {
    skipLink: "Lewati ke konten utama",
    nav: {
        label: "Utama",
        home: "Beranda",
        components: "Komponen",
        tutorials: "Tutorial",
        examples: "Contoh",
        skills: "Keterampilan",
        help: "Bantuan",
        about: "Tentang",
        github: "GitHub",
    },
    footer: {
        license:
            "Gratis dan sumber terbuka — BSD, MIT, Apache-2.0, OGL-UK-3.0, CC-BY-SA-4.0, GPL-2.0, atau GPL-3.0.",
        trademark: "Lily™ dan Lily Design System™ adalah merek dagang.",
        why: "Mengapa Lily",
    },
    pickerLabels: {
        theme: "Tema",
        locale: "Bahasa",
        textSize: "Ukuran teks",
        share: "Bagikan",
        link: "Tempat",
        search: "Cari",
        searchInput: "Kata pencarian",
        searchSubmit: "Cari",
    },
    home: {
        heroTitle: "Rancang desain web yang lebih baik.",
        heroTagline:
            "Lily adalah sistem desain gratis, sumber terbuka, dan berpusat pada pengguna dengan ratusan komponen, puluhan tema, dan semua framework utama.",
        frameworks: "Framework yang didukung",
        tutorials: {
            heading: "Tutorial",
            description: "Pelajari Lily langkah demi langkah, di framework yang Anda gunakan.",
        },
        components: {
            heading: "Katalog komponen",
            description:
                "Ratusan komponen yang dapat digunakan kembali dan aksesibel, masing-masing didokumentasikan dan didemonstrasikan.",
        },
        examples: {
            heading: "Aplikasi contoh",
            description:
                "Tujuh aplikasi referensi lengkap dan bergaya yang dapat Anda kloning dan sesuaikan.",
        },
        styles: {
            heading: "Gaya",
            description: "Prinsip, warna, tipografi, ikon, tata letak, dan templat halaman.",
        },
        compare: {
            heading: "Perbandingan",
            description: "Bagaimana Lily dibandingkan dengan sistem desain lain, dengan adil.",
        },
        accessibility: {
            heading: "Aksesibilitas",
            description: "Apa yang diverifikasi, apa yang tidak, dan cara melaporkan masalah.",
        },
    },
};

const cy: UiStrings = {
    skipLink: "Neidio i'r prif gynnwys",
    nav: {
        label: "Prif lywio",
        home: "Hafan",
        components: "Cydrannau",
        tutorials: "Tiwtorialau",
        examples: "Enghreifftiau",
        skills: "Sgiliau",
        help: "Cymorth",
        about: "Amdanom",
        github: "GitHub",
    },
    footer: {
        license:
            "Meddalwedd ffynhonnell agored am ddim — BSD, MIT, Apache-2.0, OGL-UK-3.0, CC-BY-SA-4.0, GPL-2.0, neu GPL-3.0.",
        trademark: "Mae Lily™ a Lily Design System™ yn nodau masnach.",
        why: "Pam Lily",
    },
    pickerLabels: {
        theme: "Thema",
        locale: "Iaith",
        textSize: "Maint testun",
        share: "Rhannu",
        link: "Lleoedd",
        search: "Chwilio",
        searchInput: "Termau chwilio",
        searchSubmit: "Chwilio",
    },
    home: {
        heroTitle: "Dylunio gwefannau yn well.",
        heroTagline:
            "Mae Lily yn system ddylunio ffynhonnell agored am ddim sy’n canolbwyntio ar y defnyddiwr, gyda channoedd o gydrannau, dwsinau o themâu, a’r holl brif fframweithiau.",
        frameworks: "Fframweithiau a gefnogir",
        tutorials: {
            heading: "Tiwtorialau",
            description: "Dysgwch Lily gam wrth gam, yn y fframwaith rydych chi'n ei ddefnyddio.",
        },
        components: {
            heading: "Catalog cydrannau",
            description:
                "Cannoedd o gydrannau hygyrch y gellir eu hailddefnyddio, pob un wedi'i ddogfennu a'i ddangos.",
        },
        examples: {
            heading: "Apiau enghreifftiol",
            description:
                "Saith cymhwysiad cyfeirio cyflawn, wedi'u harddullio, y gallwch eu clonio a'u haddasu.",
        },
        styles: {
            heading: "Arddulliau",
            description:
                "Egwyddorion, lliwiau, teipograffeg, eiconau, cynlluniau a thempledi tudalen.",
        },
        compare: {
            heading: "Cymariaethau",
            description: "Sut mae Lily yn ymwneud â systemau dylunio eraill, wedi'i ddweud yn deg.",
        },
        accessibility: {
            heading: "Hygyrchedd",
            description: "Beth sy'n cael ei wirio, beth sydd ddim, a sut i roi gwybod am broblem.",
        },
    },
};

const ar: UiStrings = {
    skipLink: "الانتقال إلى المحتوى الرئيسي",
    nav: {
        label: "الرئيسية",
        home: "الرئيسية",
        components: "المكوّنات",
        tutorials: "الدروس",
        examples: "أمثلة",
        skills: "المهارات",
        help: "المساعدة",
        about: "حول",
        github: "GitHub",
    },
    footer: {
        license:
            "برنامج مجاني ومفتوح المصدر — BSD أو MIT أو Apache-2.0 أو OGL-UK-3.0 أو CC-BY-SA-4.0 أو GPL-2.0 أو GPL-3.0.",
        trademark: "Lily™ وLily Design System™ علامتان تجاريتان.",
        why: "لماذا Lily",
    },
    pickerLabels: {
        theme: "السمة",
        locale: "اللغة",
        textSize: "حجم النص",
        share: "مشاركة",
        link: "الأماكن",
        search: "بحث",
        searchInput: "عبارات البحث",
        searchSubmit: "بحث",
    },
    home: {
        heroTitle: "صمّم الويب بشكل أفضل.",
        heroTagline:
            "Lily نظام تصميم مجاني ومفتوح المصدر ويتمحور حول المستخدم، يضم مئات المكوّنات وعشرات السمات وجميع أطر العمل الرئيسية.",
        frameworks: "أطر العمل المدعومة",
        tutorials: {
            heading: "الدروس",
            description: "تعلّم Lily خطوة بخطوة، في إطار العمل الذي تستخدمه.",
        },
        components: {
            heading: "كتالوج المكوّنات",
            description:
                "مئات المكوّنات القابلة لإعادة الاستخدام والوصول، كل منها موثّق وموضّح بمثال حي.",
        },
        examples: {
            heading: "تطبيقات نموذجية",
            description: "سبعة تطبيقات مرجعية كاملة ومنسّقة يمكنك استنساخها وتعديلها.",
        },
        styles: {
            heading: "الأنماط",
            description: "المبادئ والألوان والخطوط والأيقونات والتخطيطات وقوالب الصفحات.",
        },
        compare: {
            heading: "مقارنات",
            description: "كيف يرتبط Lily بأنظمة التصميم الأخرى، بإنصاف.",
        },
        accessibility: {
            heading: "إمكانية الوصول",
            description: "ما الذي يُتحقق منه وما لا يُتحقق منه، وكيف تبلّغ عن مشكلة.",
        },
    },
};

const ur: UiStrings = {
    skipLink: "بنیادی مواد پر جائیں",
    nav: {
        label: "مرکزی",
        home: "ہوم",
        components: "اجزاء",
        tutorials: "سبق",
        examples: "مثالیں",
        skills: "مہارتیں",
        help: "مدد",
        about: "تعارف",
        github: "GitHub",
    },
    footer: {
        license:
            "مفت اور اوپن سورس — BSD، MIT، Apache-2.0، OGL-UK-3.0، CC-BY-SA-4.0، GPL-2.0، یا GPL-3.0۔",
        trademark: "Lily™ اور Lily Design System™ تجارتی نشانات ہیں۔",
        why: "Lily کیوں",
    },
    pickerLabels: {
        theme: "تھیم",
        locale: "زبان",
        textSize: "متن کا سائز",
        share: "شیئر کریں",
        link: "مقامات",
        search: "تلاش",
        searchInput: "تلاش کے الفاظ",
        searchSubmit: "تلاش",
    },
    home: {
        heroTitle: "ویب ڈیزائن کو بہتر بنائیں۔",
        heroTagline:
            "Lily ایک مفت، اوپن سورس اور صارف مرکوز ڈیزائن سسٹم ہے جس میں سیکڑوں اجزاء، درجنوں تھیمز اور تمام بڑے فریم ورکس شامل ہیں۔",
        frameworks: "معاون فریم ورکس",
        tutorials: {
            heading: "سبق",
            description: "جس فریم ورک میں کام کرتے ہیں اُس میں Lily مرحلہ وار سیکھیں۔",
        },
        components: {
            heading: "اجزاء کی فہرست",
            description:
                "سیکڑوں دوبارہ قابلِ استعمال، قابلِ رسائی اجزاء — ہر ایک دستاویزی اور عملی مثال کے ساتھ۔",
        },
        examples: {
            heading: "نمونہ ایپس",
            description: "سات مکمل، ڈیزائن شدہ حوالہ ایپس جنہیں آپ کاپی اور تبدیل کر سکتے ہیں۔",
        },
        styles: {
            heading: "اسلوب",
            description: "اصول، رنگ، ٹائپوگرافی، آئیکن، لے آؤٹ اور صفحہ کے سانچے۔",
        },
        compare: {
            heading: "موازنے",
            description: "Lily دوسرے ڈیزائن سسٹمز سے کیسے تعلق رکھتا ہے، منصفانہ طور پر۔",
        },
        accessibility: {
            heading: "رسائی",
            description: "کیا تصدیق شدہ ہے، کیا نہیں، اور مسئلے کی اطلاع کیسے دیں۔",
        },
    },
};

const bn: UiStrings = {
    skipLink: "মূল বিষয়বস্তুতে যান",
    nav: {
        label: "প্রধান",
        home: "হোম",
        components: "কম্পোনেন্ট",
        tutorials: "টিউটোরিয়াল",
        examples: "উদাহরণ",
        skills: "স্কিল",
        help: "সহায়তা",
        about: "পরিচিতি",
        github: "GitHub",
    },
    footer: {
        license:
            "বিনামূল্যে ও ওপেন-সোর্স — BSD, MIT, Apache-2.0, OGL-UK-3.0, CC-BY-SA-4.0, GPL-2.0, বা GPL-3.0।",
        trademark: "Lily™ এবং Lily Design System™ ট্রেডমার্ক।",
        why: "কেন Lily",
    },
    pickerLabels: {
        theme: "থিম",
        locale: "ভাষা",
        textSize: "টেক্সটের আকার",
        share: "শেয়ার করুন",
        link: "স্থানসমূহ",
        search: "অনুসন্ধান",
        searchInput: "অনুসন্ধানের শব্দ",
        searchSubmit: "অনুসন্ধান",
    },
    home: {
        heroTitle: "ওয়েব ডিজাইন আরও ভালো করুন।",
        heroTagline:
            "Lily একটি বিনামূল্যের, ওপেন-সোর্স, ব্যবহারকারী-কেন্দ্রিক ডিজাইন সিস্টেম, যাতে শত শত কম্পোনেন্ট, কয়েক ডজন থিম এবং সব প্রধান ফ্রেমওয়ার্ক রয়েছে।",
        frameworks: "সমর্থিত ফ্রেমওয়ার্ক",
        tutorials: {
            heading: "টিউটোরিয়াল",
            description: "আপনি যে ফ্রেমওয়ার্ক ব্যবহার করেন, তাতে ধাপে ধাপে Lily শিখুন।",
        },
        components: {
            heading: "কম্পোনেন্ট ক্যাটালগ",
            description:
                "শত শত পুনঃব্যবহারযোগ্য, প্রবেশযোগ্য কম্পোনেন্ট — প্রতিটি নথিভুক্ত ও প্রদর্শিত।",
        },
        examples: {
            heading: "উদাহরণ অ্যাপ",
            description:
                "সাতটি সম্পূর্ণ, স্টাইল করা রেফারেন্স অ্যাপ, যা আপনি ক্লোন করে সামঞ্জস্য করতে পারেন।",
        },
        styles: {
            heading: "স্টাইল",
            description: "নীতি, রং, টাইপোগ্রাফি, আইকন, লেআউট এবং পৃষ্ঠার টেমপ্লেট।",
        },
        compare: {
            heading: "তুলনা",
            description: "Lily অন্যান্য ডিজাইন সিস্টেমের সঙ্গে কীভাবে সম্পর্কিত, ন্যায্যভাবে বলা।",
        },
        accessibility: {
            heading: "অ্যাক্সেসিবিলিটি",
            description: "কী যাচাই করা হয়, কী হয় না, এবং সমস্যা কীভাবে জানাবেন।",
        },
    },
};

const zh: UiStrings = {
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
};

const ja: UiStrings = {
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
};

const ko: UiStrings = {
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
};

const sw: UiStrings = {
    skipLink: "Ruka hadi maudhui makuu",
    nav: {
        label: "Kuu",
        home: "Mwanzo",
        components: "Vipengele",
        tutorials: "Mafunzo",
        examples: "Mifano",
        skills: "Stadi",
        help: "Msaada",
        about: "Kuhusu",
        github: "GitHub",
    },
    footer: {
        license:
            "Programu huria ya chanzo wazi bila malipo — BSD, MIT, Apache-2.0, OGL-UK-3.0, CC-BY-SA-4.0, GPL-2.0 au GPL-3.0.",
        trademark: "Lily™ na Lily Design System™ ni alama za biashara.",
        why: "Kwa nini Lily",
    },
    pickerLabels: {
        theme: "Mandhari",
        locale: "Lugha",
        textSize: "Ukubwa wa maandishi",
        share: "Shiriki",
        link: "Maeneo",
        search: "Tafuta",
        searchInput: "Maneno ya kutafuta",
        searchSubmit: "Tafuta",
    },
    home: {
        heroTitle: "Buni tovuti kwa ubora zaidi.",
        heroTagline:
            "Lily ni mfumo wa usanifu huria, wa chanzo wazi na unaomlenga mtumiaji, wenye mamia ya vipengele, makumi ya mandhari, na mifumo mikuu yote ya kazi.",
        frameworks: "Mifumo ya kazi inayotumika",
        tutorials: {
            heading: "Mafunzo",
            description: "Jifunze Lily hatua kwa hatua, katika mfumo wowote unaotumia.",
        },
        components: {
            heading: "Vipengele",
            description:
                "Mamia ya vipengele vinavyoweza kutumika tena na vinavyofikika, kila kimoja kikiwa na nyaraka na onyesho.",
        },
        examples: {
            heading: "Mifano",
            description:
                "Programu saba kamili za marejeo zenye mitindo ambazo unaweza kunakili na kurekebisha.",
        },
        styles: {
            heading: "Mitindo",
            description: "Kanuni, rangi, uchapaji, ikoni, mpangilio na violezo vya kurasa.",
        },
        compare: {
            heading: "Ulinganisho",
            description: "Jinsi Lily inavyohusiana na mifumo mingine ya usanifu, kwa haki.",
        },
        accessibility: {
            heading: "Ufikivu",
            description: "Kinachothibitishwa, kisichothibitishwa, na jinsi ya kuripoti tatizo.",
        },
    },
};

const sv: UiStrings = {
    skipLink: "Hoppa till huvudinnehållet",
    nav: {
        label: "Huvudnavigering",
        home: "Start",
        components: "Komponenter",
        tutorials: "Handledningar",
        examples: "Exempel",
        skills: "Färdigheter",
        help: "Hjälp",
        about: "Om",
        github: "GitHub",
    },
    footer: {
        license:
            "Gratis öppen källkod — BSD, MIT, Apache-2.0, OGL-UK-3.0, CC-BY-SA-4.0, GPL-2.0 eller GPL-3.0.",
        trademark: "Lily™ och Lily Design System™ är varumärken.",
        why: "Varför Lily",
    },
    pickerLabels: {
        theme: "Tema",
        locale: "Språk",
        textSize: "Textstorlek",
        share: "Dela",
        link: "Platser",
        search: "Sök",
        searchInput: "Sökord",
        searchSubmit: "Sök",
    },
    home: {
        heroTitle: "Bygg bättre webbdesign.",
        heroTagline:
            "Lily är ett gratis, användarcentrerat designsystem med öppen källkod, hundratals komponenter, dussintals teman och alla stora ramverk.",
        frameworks: "Ramverk som stöds",
        tutorials: {
            heading: "Handledningar",
            description: "Lär dig Lily steg för steg, i det ramverk du använder.",
        },
        components: {
            heading: "Komponenter",
            description:
                "Hundratals återanvändbara, tillgängliga komponenter, alla dokumenterade och demonstrerade.",
        },
        examples: {
            heading: "Exempel",
            description:
                "Sju kompletta, stilsatta referensapplikationer som du kan klona och anpassa.",
        },
        styles: {
            heading: "Stilar",
            description: "Principer, färger, typografi, ikoner, layouter och sidmallar.",
        },
        compare: {
            heading: "Jämförelser",
            description: "Hur Lily förhåller sig till andra designsystem, rättvist beskrivet.",
        },
        accessibility: {
            heading: "Tillgänglighet",
            description:
                "Vad som är verifierat, vad som inte är det, och hur man rapporterar ett problem.",
        },
    },
};

const nl: UiStrings = {
    skipLink: "Direct naar de hoofdinhoud",
    nav: {
        label: "Hoofdnavigatie",
        home: "Home",
        components: "Componenten",
        tutorials: "Handleidingen",
        examples: "Voorbeelden",
        skills: "Vaardigheden",
        help: "Help",
        about: "Over",
        github: "GitHub",
    },
    footer: {
        license:
            "Gratis opensourcesoftware — BSD, MIT, Apache-2.0, OGL-UK-3.0, CC-BY-SA-4.0, GPL-2.0 of GPL-3.0.",
        trademark: "Lily™ en Lily Design System™ zijn handelsmerken.",
        why: "Waarom Lily",
    },
    pickerLabels: {
        theme: "Thema",
        locale: "Taal",
        textSize: "Tekstgrootte",
        share: "Delen",
        link: "Plaatsen",
        search: "Zoeken",
        searchInput: "Zoektermen",
        searchSubmit: "Zoeken",
    },
    home: {
        heroTitle: "Ontwerp betere websites.",
        heroTagline:
            "Lily is een gratis, gebruikersgericht designsysteem met open source, honderden componenten, tientallen thema’s en alle grote frameworks.",
        frameworks: "Ondersteunde frameworks",
        tutorials: {
            heading: "Handleidingen",
            description: "Leer Lily stap voor stap, in het framework dat je gebruikt.",
        },
        components: {
            heading: "Componenten",
            description:
                "Honderden herbruikbare, toegankelijke componenten, elk gedocumenteerd en gedemonstreerd.",
        },
        examples: {
            heading: "Voorbeelden",
            description:
                "Zeven complete, opgemaakte referentietoepassingen die je kunt klonen en aanpassen.",
        },
        styles: {
            heading: "Stijlen",
            description:
                "Principes, kleuren, typografie, pictogrammen, lay-outs en paginasjablonen.",
        },
        compare: {
            heading: "Vergelijkingen",
            description: "Hoe Lily zich verhoudt tot andere designsystemen, eerlijk gezegd.",
        },
        accessibility: {
            heading: "Toegankelijkheid",
            description: "Wat is geverifieerd, wat niet, en hoe je een probleem meldt.",
        },
    },
};

const de: UiStrings = {
    skipLink: "Zum Hauptinhalt springen",
    nav: {
        label: "Hauptnavigation",
        home: "Start",
        components: "Komponenten",
        tutorials: "Anleitungen",
        examples: "Beispiele",
        skills: "Skills",
        help: "Hilfe",
        about: "Über",
        github: "GitHub",
    },
    footer: {
        license:
            "Freie Open-Source-Software — BSD, MIT, Apache-2.0, OGL-UK-3.0, CC-BY-SA-4.0, GPL-2.0 oder GPL-3.0.",
        trademark: "Lily™ und Lily Design System™ sind Marken.",
        why: "Warum Lily",
    },
    pickerLabels: {
        theme: "Design",
        locale: "Sprache",
        textSize: "Textgröße",
        share: "Teilen",
        link: "Orte",
        search: "Suchen",
        searchInput: "Suchbegriffe",
        searchSubmit: "Suchen",
    },
    home: {
        heroTitle: "Webdesign besser machen.",
        heroTagline:
            "Lily ist ein kostenloses, nutzerzentriertes Open-Source-Designsystem mit Hunderten von Komponenten, Dutzenden von Designs und allen wichtigen Frameworks.",
        frameworks: "Unterstützte Frameworks",
        tutorials: {
            heading: "Anleitungen",
            description:
                "Lernen Sie Lily Schritt für Schritt, in dem Framework, das Sie verwenden.",
        },
        components: {
            heading: "Komponenten",
            description:
                "Hunderte wiederverwendbare, barrierefreie Komponenten, jede dokumentiert und vorgeführt.",
        },
        examples: {
            heading: "Beispiele",
            description:
                "Sieben vollständige, gestaltete Referenzanwendungen, die Sie klonen und anpassen können.",
        },
        styles: {
            heading: "Stile",
            description: "Prinzipien, Farben, Typografie, Symbole, Layouts und Seitenvorlagen.",
        },
        compare: {
            heading: "Vergleiche",
            description: "Wie sich Lily zu anderen Designsystemen verhält, fair dargestellt.",
        },
        accessibility: {
            heading: "Barrierefreiheit",
            description: "Was verifiziert ist, was nicht, und wie man ein Problem meldet.",
        },
    },
};

const da: UiStrings = {
    skipLink: "Gå til hovedindholdet",
    nav: {
        label: "Hovednavigation",
        home: "Hjem",
        components: "Komponenter",
        tutorials: "Vejledninger",
        examples: "Eksempler",
        skills: "Færdigheder",
        help: "Hjælp",
        about: "Om",
        github: "GitHub",
    },
    footer: {
        license:
            "Gratis open source — BSD, MIT, Apache-2.0, OGL-UK-3.0, CC-BY-SA-4.0, GPL-2.0 eller GPL-3.0.",
        trademark: "Lily™ og Lily Design System™ er varemærker.",
        why: "Hvorfor Lily",
    },
    pickerLabels: {
        theme: "Tema",
        locale: "Sprog",
        textSize: "Tekststørrelse",
        share: "Del",
        link: "Steder",
        search: "Søg",
        searchInput: "Søgeord",
        searchSubmit: "Søg",
    },
    home: {
        heroTitle: "Design bedre til nettet.",
        heroTagline:
            "Lily er et gratis, brugercentreret designsystem med åben kildekode, hundredvis af komponenter, snesevis af temaer og alle de store frameworks.",
        frameworks: "Understøttede frameworks",
        tutorials: {
            heading: "Vejledninger",
            description: "Lær Lily trin for trin i det framework, du bruger.",
        },
        components: {
            heading: "Komponenter",
            description:
                "Hundredvis af genbrugelige, tilgængelige komponenter, alle dokumenteret og demonstreret.",
        },
        examples: {
            heading: "Eksempler",
            description:
                "Syv komplette, stilede referenceapplikationer, som du kan klone og tilpasse.",
        },
        styles: {
            heading: "Stilarter",
            description: "Principper, farver, typografi, ikoner, layouts og sideskabeloner.",
        },
        compare: {
            heading: "Sammenligninger",
            description: "Hvordan Lily forholder sig til andre designsystemer, retfærdigt fortalt.",
        },
        accessibility: {
            heading: "Tilgængelighed",
            description:
                "Hvad der er verificeret, hvad der ikke er, og hvordan man melder et problem.",
        },
    },
};

const th: UiStrings = {
    skipLink: "ข้ามไปยังเนื้อหาหลัก",
    nav: {
        label: "หลัก",
        home: "หน้าแรก",
        components: "คอมโพเนนต์",
        tutorials: "บทเรียน",
        examples: "ตัวอย่าง",
        skills: "สกิล",
        help: "ช่วยเหลือ",
        about: "เกี่ยวกับ",
        github: "GitHub",
    },
    footer: {
        license:
            "ซอฟต์แวร์โอเพนซอร์สฟรี — BSD, MIT, Apache-2.0, OGL-UK-3.0, CC-BY-SA-4.0, GPL-2.0 หรือ GPL-3.0",
        trademark: "Lily™ และ Lily Design System™ เป็นเครื่องหมายการค้า",
        why: "ทำไมต้อง Lily",
    },
    pickerLabels: {
        theme: "ธีม",
        locale: "ภาษา",
        textSize: "ขนาดข้อความ",
        share: "แชร์",
        link: "สถานที่",
        search: "ค้นหา",
        searchInput: "คำค้นหา",
        searchSubmit: "ค้นหา",
    },
    home: {
        heroTitle: "ออกแบบเว็บให้ดียิ่งขึ้น",
        heroTagline:
            "Lily เป็นระบบการออกแบบโอเพนซอร์สฟรีที่ยึดผู้ใช้เป็นศูนย์กลาง พร้อมคอมโพเนนต์หลายร้อยรายการ ธีมหลายสิบแบบ และเฟรมเวิร์กหลักทั้งหมด",
        frameworks: "เฟรมเวิร์กที่รองรับ",
        tutorials: {
            heading: "บทเรียน",
            description: "เรียนรู้ Lily ทีละขั้นตอน ในเฟรมเวิร์กที่คุณใช้",
        },
        components: {
            heading: "คอมโพเนนต์",
            description:
                "คอมโพเนนต์ที่นำกลับมาใช้ซ้ำได้และเข้าถึงได้หลายร้อยรายการ พร้อมเอกสารและตัวอย่างการใช้งาน",
        },
        examples: {
            heading: "ตัวอย่าง",
            description: "แอปพลิเคชันอ้างอิงที่ออกแบบเสร็จสมบูรณ์เจ็ดแอป ที่คุณโคลนและปรับแต่งได้",
        },
        styles: {
            heading: "สไตล์",
            description: "หลักการ สี การจัดพิมพ์ ไอคอน เลย์เอาต์ และเทมเพลตหน้า",
        },
        compare: {
            heading: "การเปรียบเทียบ",
            description: "Lily เกี่ยวข้องกับระบบออกแบบอื่นอย่างไร อธิบายอย่างเป็นธรรม",
        },
        accessibility: {
            heading: "การเข้าถึง",
            description: "สิ่งที่ตรวจสอบแล้ว สิ่งที่ยังไม่ได้ตรวจสอบ และวิธีรายงานปัญหา",
        },
    },
};

const et: UiStrings = {
    skipLink: "Liigu põhisisu juurde",
    nav: {
        label: "Põhinavigatsioon",
        home: "Avaleht",
        components: "Komponendid",
        tutorials: "Õpetused",
        examples: "Näited",
        skills: "Oskused",
        help: "Abi",
        about: "Teave",
        github: "GitHub",
    },
    footer: {
        license:
            "Tasuta avatud lähtekoodiga tarkvara — BSD, MIT, Apache-2.0, OGL-UK-3.0, CC-BY-SA-4.0, GPL-2.0 või GPL-3.0.",
        trademark: "Lily™ ja Lily Design System™ on kaubamärgid.",
        why: "Miks Lily",
    },
    pickerLabels: {
        theme: "Teema",
        locale: "Keel",
        textSize: "Teksti suurus",
        share: "Jaga",
        link: "Kohad",
        search: "Otsi",
        searchInput: "Otsingusõnad",
        searchSubmit: "Otsi",
    },
    home: {
        heroTitle: "Kujunda veebi paremini.",
        heroTagline:
            "Lily on tasuta ja avatud lähtekoodiga kasutajakeskne disainisüsteem sadade komponentide, kümnete teemade ja kõigi peamiste raamistikega.",
        frameworks: "Toetatud raamistikud",
        tutorials: {
            heading: "Õpetused",
            description: "Õpi Lilyt samm-sammult selles raamistikus, mida kasutad.",
        },
        components: {
            heading: "Komponendid",
            description:
                "Sadu taaskasutatavaid ja juurdepääsetavaid komponente, igaühel dokumentatsioon ja demo.",
        },
        examples: {
            heading: "Näited",
            description:
                "Seitse täielikku, kujundatud näiterakendust, mida saad kloonida ja kohandada.",
        },
        styles: {
            heading: "Stiilid",
            description: "Põhimõtted, värvid, tüpograafia, ikoonid, paigutused ja lehemallid.",
        },
        compare: {
            heading: "Võrdlused",
            description: "Kuidas Lily suhestub teiste disainisüsteemidega, õiglaselt öeldes.",
        },
        accessibility: {
            heading: "Juurdepääsetavus",
            description: "Mis on kontrollitud, mis mitte, ja kuidas probleemist teatada.",
        },
    },
};

const fi: UiStrings = {
    skipLink: "Siirry pääsisältöön",
    nav: {
        label: "Päänavigaatio",
        home: "Etusivu",
        components: "Komponentit",
        tutorials: "Opetusohjelmat",
        examples: "Esimerkit",
        skills: "Taidot",
        help: "Ohje",
        about: "Tietoa",
        github: "GitHub",
    },
    footer: {
        license:
            "Ilmainen avoimen lähdekoodin ohjelmisto — BSD, MIT, Apache-2.0, OGL-UK-3.0, CC-BY-SA-4.0, GPL-2.0 tai GPL-3.0.",
        trademark: "Lily™ ja Lily Design System™ ovat tavaramerkkejä.",
        why: "Miksi Lily",
    },
    pickerLabels: {
        theme: "Teema",
        locale: "Kieli",
        textSize: "Tekstin koko",
        share: "Jaa",
        link: "Paikat",
        search: "Haku",
        searchInput: "Hakusanat",
        searchSubmit: "Hae",
    },
    home: {
        heroTitle: "Suunnittele verkkoa paremmin.",
        heroTagline:
            "Lily on ilmainen, avoimen lähdekoodin käyttäjäkeskeinen suunnittelujärjestelmä, jossa on satoja komponentteja, kymmeniä teemoja ja kaikki tärkeimmät kehykset.",
        frameworks: "Tuetut kehykset",
        tutorials: {
            heading: "Opetusohjelmat",
            description: "Opi Lily askel askeleelta käyttämässäsi kehyksessä.",
        },
        components: {
            heading: "Komponentit",
            description:
                "Satoja uudelleenkäytettäviä, saavutettavia komponentteja, jokainen dokumentoitu ja esitelty.",
        },
        examples: {
            heading: "Esimerkit",
            description:
                "Seitsemän täydellistä, tyylitettyä esimerkkisovellusta, jotka voit kloonata ja muokata.",
        },
        styles: {
            heading: "Tyylit",
            description: "Periaatteet, värit, typografia, kuvakkeet, asettelut ja sivupohjat.",
        },
        compare: {
            heading: "Vertailut",
            description:
                "Miten Lily suhtautuu muihin suunnittelujärjestelmiin, reilusti sanottuna.",
        },
        accessibility: {
            heading: "Saavutettavuus",
            description: "Mitä on todennettu, mitä ei, ja miten ongelmasta ilmoitetaan.",
        },
    },
};

const it: UiStrings = {
    skipLink: "Salta al contenuto principale",
    nav: {
        label: "Principale",
        home: "Home",
        components: "Componenti",
        tutorials: "Tutorial",
        examples: "Esempi",
        skills: "Competenze",
        help: "Aiuto",
        about: "Informazioni",
        github: "GitHub",
    },
    footer: {
        license:
            "Software libero e open source — BSD, MIT, Apache-2.0, OGL-UK-3.0, CC-BY-SA-4.0, GPL-2.0 o GPL-3.0.",
        trademark: "Lily™ e Lily Design System™ sono marchi.",
        why: "Perché Lily",
    },
    pickerLabels: {
        theme: "Tema",
        locale: "Lingua",
        textSize: "Dimensione del testo",
        share: "Condividi",
        link: "Luoghi",
        search: "Cerca",
        searchInput: "Termini di ricerca",
        searchSubmit: "Cerca",
    },
    home: {
        heroTitle: "Progetta meglio per il web.",
        heroTagline:
            "Lily è un design system gratuito, open source e incentrato sull’utente, con centinaia di componenti, decine di temi e tutti i principali framework.",
        frameworks: "Framework supportati",
        tutorials: {
            heading: "Tutorial",
            description: "Impara Lily passo dopo passo, nel framework che usi.",
        },
        components: {
            heading: "Componenti",
            description:
                "Centinaia di componenti riutilizzabili e accessibili, ciascuno documentato e dimostrato.",
        },
        examples: {
            heading: "Esempi",
            description:
                "Sette applicazioni di riferimento complete e con stile, che puoi clonare e adattare.",
        },
        styles: {
            heading: "Stili",
            description: "Principi, colori, tipografie, icone, layout e modelli di pagina.",
        },
        compare: {
            heading: "Confronti",
            description: "Come Lily si rapporta ad altri sistemi di design, detto con equità.",
        },
        accessibility: {
            heading: "Accessibilità",
            description: "Cosa è verificato, cosa no, e come segnalare un problema.",
        },
    },
};

const tr: UiStrings = {
    skipLink: "Ana içeriğe geç",
    nav: {
        label: "Ana",
        home: "Ana sayfa",
        components: "Bileşenler",
        tutorials: "Eğitimler",
        examples: "Örnekler",
        skills: "Beceriler",
        help: "Yardım",
        about: "Hakkında",
        github: "GitHub",
    },
    footer: {
        license:
            "Ücretsiz açık kaynak — BSD, MIT, Apache-2.0, OGL-UK-3.0, CC-BY-SA-4.0, GPL-2.0 veya GPL-3.0.",
        trademark: "Lily™ ve Lily Design System™ ticari markalardır.",
        why: "Neden Lily",
    },
    pickerLabels: {
        theme: "Tema",
        locale: "Dil",
        textSize: "Metin boyutu",
        share: "Paylaş",
        link: "Yerler",
        search: "Ara",
        searchInput: "Arama terimleri",
        searchSubmit: "Ara",
    },
    home: {
        heroTitle: "Web tasarımını daha iyi yapın.",
        heroTagline:
            "Lily, yüzlerce bileşen, onlarca tema ve tüm büyük çerçeveleri sunan ücretsiz, açık kaynaklı ve kullanıcı odaklı bir tasarım sistemidir.",
        frameworks: "Desteklenen çerçeveler",
        tutorials: {
            heading: "Eğitimler",
            description: "Lily'yi kullandığınız çerçevede adım adım öğrenin.",
        },
        components: {
            heading: "Bileşenler",
            description:
                "Yüzlerce yeniden kullanılabilir, erişilebilir bileşen; her biri belgelenmiş ve gösterilmiştir.",
        },
        examples: {
            heading: "Örnekler",
            description:
                "Klonlayıp uyarlayabileceğiniz, yedi eksiksiz ve biçimlendirilmiş referans uygulama.",
        },
        styles: {
            heading: "Stiller",
            description:
                "İlkeler, renkler, tipografiler, simgeler, yerleşimler ve sayfa şablonları.",
        },
        compare: {
            heading: "Karşılaştırmalar",
            description: "Lily'nin diğer tasarım sistemleriyle ilişkisi, adil biçimde anlatıldı.",
        },
        accessibility: {
            heading: "Erişilebilirlik",
            description:
                "Nelerin doğrulandığı, nelerin doğrulanmadığı ve bir sorunun nasıl bildirileceği.",
        },
    },
};

const vi: UiStrings = {
    skipLink: "Chuyển đến nội dung chính",
    nav: {
        label: "Chính",
        home: "Trang chủ",
        components: "Thành phần",
        tutorials: "Hướng dẫn",
        examples: "Ví dụ",
        skills: "Kỹ năng",
        help: "Trợ giúp",
        about: "Giới thiệu",
        github: "GitHub",
    },
    footer: {
        license:
            "Phần mềm mã nguồn mở miễn phí — BSD, MIT, Apache-2.0, OGL-UK-3.0, CC-BY-SA-4.0, GPL-2.0 hoặc GPL-3.0.",
        trademark: "Lily™ và Lily Design System™ là các nhãn hiệu.",
        why: "Vì sao chọn Lily",
    },
    pickerLabels: {
        theme: "Giao diện",
        locale: "Ngôn ngữ",
        textSize: "Cỡ chữ",
        share: "Chia sẻ",
        link: "Địa điểm",
        search: "Tìm kiếm",
        searchInput: "Từ khóa tìm kiếm",
        searchSubmit: "Tìm kiếm",
    },
    home: {
        heroTitle: "Thiết kế web tốt hơn.",
        heroTagline:
            "Lily là hệ thống thiết kế miễn phí, mã nguồn mở và lấy người dùng làm trung tâm, với hàng trăm thành phần, hàng chục giao diện và mọi framework chính.",
        frameworks: "Các framework được hỗ trợ",
        tutorials: {
            heading: "Hướng dẫn",
            description: "Học Lily từng bước, trong framework bạn đang dùng.",
        },
        components: {
            heading: "Thành phần",
            description:
                "Hàng trăm thành phần có thể tái sử dụng và dễ tiếp cận, mỗi thành phần đều có tài liệu và bản trình diễn.",
        },
        examples: {
            heading: "Ví dụ",
            description:
                "Bảy ứng dụng tham chiếu hoàn chỉnh, có định dạng, để bạn sao chép và điều chỉnh.",
        },
        styles: {
            heading: "Kiểu",
            description: "Nguyên tắc, màu sắc, kiểu chữ, biểu tượng, bố cục và mẫu trang.",
        },
        compare: {
            heading: "So sánh",
            description:
                "Lily liên hệ với các hệ thống thiết kế khác như thế nào, nói một cách công bằng.",
        },
        accessibility: {
            heading: "Khả năng tiếp cận",
            description: "Điều gì đã được xác minh, điều gì chưa, và cách báo cáo vấn đề.",
        },
    },
};

const pl: UiStrings = {
    skipLink: "Przejdź do głównej treści",
    nav: {
        label: "Główna",
        home: "Start",
        components: "Komponenty",
        tutorials: "Samouczki",
        examples: "Przykłady",
        skills: "Umiejętności",
        help: "Pomoc",
        about: "O projekcie",
        github: "GitHub",
    },
    footer: {
        license:
            "Darmowe oprogramowanie open source — BSD, MIT, Apache-2.0, OGL-UK-3.0, CC-BY-SA-4.0, GPL-2.0 lub GPL-3.0.",
        trademark: "Lily™ i Lily Design System™ są znakami towarowymi.",
        why: "Dlaczego Lily",
    },
    pickerLabels: {
        theme: "Motyw",
        locale: "Język",
        textSize: "Rozmiar tekstu",
        share: "Udostępnij",
        link: "Miejsca",
        search: "Szukaj",
        searchInput: "Wyszukiwane hasła",
        searchSubmit: "Szukaj",
    },
    home: {
        heroTitle: "Projektuj lepsze strony internetowe.",
        heroTagline:
            "Lily to darmowy, zorientowany na użytkownika system projektowy open source z setkami komponentów, dziesiątkami motywów i wszystkimi głównymi frameworkami.",
        frameworks: "Obsługiwane frameworki",
        tutorials: {
            heading: "Samouczki",
            description: "Poznawaj Lily krok po kroku, w używanym przez siebie frameworku.",
        },
        components: {
            heading: "Komponenty",
            description:
                "Setki wielokrotnego użytku, dostępnych komponentów, każdy z dokumentacją i demonstracją.",
        },
        examples: {
            heading: "Przykłady",
            description:
                "Siedem kompletnych, ostylowanych aplikacji referencyjnych, które możesz sklonować i dostosować.",
        },
        styles: {
            heading: "Style",
            description: "Zasady, kolory, typografia, ikony, układy i szablony stron.",
        },
        compare: {
            heading: "Porównania",
            description: "Jak Lily ma się do innych systemów projektowania, uczciwie opisane.",
        },
        accessibility: {
            heading: "Dostępność",
            description: "Co jest zweryfikowane, co nie, i jak zgłosić problem.",
        },
    },
};

const ro: UiStrings = {
    skipLink: "Salt la conținutul principal",
    nav: {
        label: "Principală",
        home: "Acasă",
        components: "Componente",
        tutorials: "Tutoriale",
        examples: "Exemple",
        skills: "Abilități",
        help: "Ajutor",
        about: "Despre",
        github: "GitHub",
    },
    footer: {
        license:
            "Software gratuit și open source — BSD, MIT, Apache-2.0, OGL-UK-3.0, CC-BY-SA-4.0, GPL-2.0 sau GPL-3.0.",
        trademark: "Lily™ și Lily Design System™ sunt mărci comerciale.",
        why: "De ce Lily",
    },
    pickerLabels: {
        theme: "Temă",
        locale: "Limbă",
        textSize: "Dimensiunea textului",
        share: "Distribuie",
        link: "Locuri",
        search: "Căutare",
        searchInput: "Termeni de căutare",
        searchSubmit: "Caută",
    },
    home: {
        heroTitle: "Proiectează mai bine pentru web.",
        heroTagline:
            "Lily este un sistem de design gratuit, open source și centrat pe utilizator, cu sute de componente, zeci de teme și toate framework-urile importante.",
        frameworks: "Framework-uri acceptate",
        tutorials: {
            heading: "Tutoriale",
            description: "Învață Lily pas cu pas, în framework-ul pe care îl folosești.",
        },
        components: {
            heading: "Componente",
            description:
                "Sute de componente reutilizabile și accesibile, fiecare documentată și demonstrată.",
        },
        examples: {
            heading: "Exemple",
            description:
                "Șapte aplicații de referință complete și stilizate, pe care le poți clona și adapta.",
        },
        styles: {
            heading: "Stiluri",
            description:
                "Principii, culori, tipografie, pictograme, machete și șabloane de pagină.",
        },
        compare: {
            heading: "Comparații",
            description: "Cum se raportează Lily la alte sisteme de design, spus corect.",
        },
        accessibility: {
            heading: "Accesibilitate",
            description: "Ce este verificat, ce nu, și cum raportezi o problemă.",
        },
    },
};

const cs: UiStrings = {
    skipLink: "Přejít na hlavní obsah",
    nav: {
        label: "Hlavní",
        home: "Domů",
        components: "Komponenty",
        tutorials: "Návody",
        examples: "Příklady",
        skills: "Dovednosti",
        help: "Nápověda",
        about: "O projektu",
        github: "GitHub",
    },
    footer: {
        license:
            "Svobodný software s otevřeným zdrojovým kódem — BSD, MIT, Apache-2.0, OGL-UK-3.0, CC-BY-SA-4.0, GPL-2.0 nebo GPL-3.0.",
        trademark: "Lily™ a Lily Design System™ jsou ochranné známky.",
        why: "Proč Lily",
    },
    pickerLabels: {
        theme: "Motiv",
        locale: "Jazyk",
        textSize: "Velikost textu",
        share: "Sdílet",
        link: "Místa",
        search: "Hledat",
        searchInput: "Hledané výrazy",
        searchSubmit: "Hledat",
    },
    home: {
        heroTitle: "Navrhujte weby lépe.",
        heroTagline:
            "Lily je bezplatný, na uživatele zaměřený designový systém s otevřeným zdrojovým kódem, se stovkami komponent, desítkami motivů a všemi hlavními frameworky.",
        frameworks: "Podporované frameworky",
        tutorials: {
            heading: "Návody",
            description: "Naučte se Lily krok za krokem v frameworku, který používáte.",
        },
        components: {
            heading: "Komponenty",
            description:
                "Stovky opakovaně použitelných, přístupných komponent, každá s dokumentací a ukázkou.",
        },
        examples: {
            heading: "Příklady",
            description:
                "Sedm kompletních, nastylovaných referenčních aplikací, které můžete naklonovat a upravit.",
        },
        styles: {
            heading: "Styly",
            description: "Zásady, barvy, typografie, ikony, rozvržení a šablony stránek.",
        },
        compare: {
            heading: "Porovnání",
            description: "Jak se Lily vztahuje k jiným designovým systémům, řečeno férově.",
        },
        accessibility: {
            heading: "Přístupnost",
            description: "Co je ověřeno, co ne a jak nahlásit problém.",
        },
    },
};

const hu: UiStrings = {
    skipLink: "Ugrás a fő tartalomra",
    nav: {
        label: "Fő",
        home: "Kezdőlap",
        components: "Komponensek",
        tutorials: "Oktatóanyagok",
        examples: "Példák",
        skills: "Készségek",
        help: "Súgó",
        about: "Névjegy",
        github: "GitHub",
    },
    footer: {
        license:
            "Ingyenes, nyílt forráskódú szoftver — BSD, MIT, Apache-2.0, OGL-UK-3.0, CC-BY-SA-4.0, GPL-2.0 vagy GPL-3.0.",
        trademark: "A Lily™ és a Lily Design System™ védjegyek.",
        why: "Miért a Lily",
    },
    pickerLabels: {
        theme: "Téma",
        locale: "Nyelv",
        textSize: "Szövegméret",
        share: "Megosztás",
        link: "Helyek",
        search: "Keresés",
        searchInput: "Keresési kifejezések",
        searchSubmit: "Keresés",
    },
    home: {
        heroTitle: "Tervezz jobb weboldalakat.",
        heroTagline:
            "A Lily ingyenes, nyílt forráskódú, felhasználóközpontú tervezőrendszer több száz komponenssel, több tucat témával és az összes fő keretrendszerrel.",
        frameworks: "Támogatott keretrendszerek",
        tutorials: {
            heading: "Oktatóanyagok",
            description: "Tanuld meg a Lilyt lépésről lépésre, a használt keretrendszerben.",
        },
        components: {
            heading: "Komponensek",
            description:
                "Több száz újrafelhasználható, akadálymentes komponens, mindegyik dokumentált és bemutatott.",
        },
        examples: {
            heading: "Példák",
            description:
                "Hét teljes, stílusos referenciaalkalmazás, amelyeket klónozhatsz és módosíthatsz.",
        },
        styles: {
            heading: "Stílusok",
            description: "Alapelvek, színek, tipográfia, ikonok, elrendezések és oldalsablonok.",
        },
        compare: {
            heading: "Összehasonlítások",
            description:
                "Hogyan viszonyul a Lily más tervezési rendszerekhez, tisztességesen elmondva.",
        },
        accessibility: {
            heading: "Hozzáférhetőség",
            description: "Mi van ellenőrizve, mi nincs, és hogyan lehet hibát jelenteni.",
        },
    },
};

const el: UiStrings = {
    skipLink: "Μετάβαση στο κύριο περιεχόμενο",
    nav: {
        label: "Κύρια",
        home: "Αρχική",
        components: "Στοιχεία",
        tutorials: "Οδηγοί",
        examples: "Παραδείγματα",
        skills: "Δεξιότητες",
        help: "Βοήθεια",
        about: "Σχετικά",
        github: "GitHub",
    },
    footer: {
        license:
            "Δωρεάν λογισμικό ανοιχτού κώδικα — BSD, MIT, Apache-2.0, OGL-UK-3.0, CC-BY-SA-4.0, GPL-2.0 ή GPL-3.0.",
        trademark: "Τα Lily™ και Lily Design System™ είναι εμπορικά σήματα.",
        why: "Γιατί Lily",
    },
    pickerLabels: {
        theme: "Θέμα",
        locale: "Γλώσσα",
        textSize: "Μέγεθος κειμένου",
        share: "Κοινοποίηση",
        link: "Τοποθεσίες",
        search: "Αναζήτηση",
        searchInput: "Όροι αναζήτησης",
        searchSubmit: "Αναζήτηση",
    },
    home: {
        heroTitle: "Σχεδιάστε καλύτερα για το διαδίκτυο.",
        heroTagline:
            "Το Lily είναι ένα δωρεάν, χρηστοκεντρικό σύστημα σχεδίασης ανοιχτού κώδικα με εκατοντάδες στοιχεία, δεκάδες θέματα και όλα τα κύρια πλαίσια.",
        frameworks: "Υποστηριζόμενα πλαίσια",
        tutorials: {
            heading: "Οδηγοί",
            description: "Μάθετε το Lily βήμα προς βήμα, στο πλαίσιο που χρησιμοποιείτε.",
        },
        components: {
            heading: "Στοιχεία",
            description:
                "Εκατοντάδες επαναχρησιμοποιήσιμα, προσβάσιμα στοιχεία, καθένα τεκμηριωμένο και με επίδειξη.",
        },
        examples: {
            heading: "Παραδείγματα",
            description:
                "Επτά πλήρεις εφαρμογές αναφοράς με στυλ, που μπορείτε να κλωνοποιήσετε και να προσαρμόσετε.",
        },
        styles: {
            heading: "Στυλ",
            description: "Αρχές, χρώματα, τυπογραφία, εικονίδια, διατάξεις και πρότυπα σελίδων.",
        },
        compare: {
            heading: "Συγκρίσεις",
            description: "Πώς σχετίζεται το Lily με άλλα συστήματα σχεδίασης, με δικαιοσύνη.",
        },
        accessibility: {
            heading: "Προσβασιμότητα",
            description: "Τι επαληθεύεται, τι όχι, και πώς να αναφέρετε ένα πρόβλημα.",
        },
    },
};

const bg: UiStrings = {
    skipLink: "Към основното съдържание",
    nav: {
        label: "Основна",
        home: "Начало",
        components: "Компоненти",
        tutorials: "Уроци",
        examples: "Примери",
        skills: "Умения",
        help: "Помощ",
        about: "За проекта",
        github: "GitHub",
    },
    footer: {
        license:
            "Безплатен софтуер с отворен код — BSD, MIT, Apache-2.0, OGL-UK-3.0, CC-BY-SA-4.0, GPL-2.0 или GPL-3.0.",
        trademark: "Lily™ и Lily Design System™ са търговски марки.",
        why: "Защо Lily",
    },
    pickerLabels: {
        theme: "Тема",
        locale: "Език",
        textSize: "Размер на текста",
        share: "Споделяне",
        link: "Места",
        search: "Търсене",
        searchInput: "Думи за търсене",
        searchSubmit: "Търси",
    },
    home: {
        heroTitle: "Проектирайте по-добре за уеб.",
        heroTagline:
            "Lily е безплатна, ориентирана към потребителя дизайн система с отворен код със стотици компоненти, десетки теми и всички основни фреймуърци.",
        frameworks: "Поддържани фреймуърци",
        tutorials: {
            heading: "Уроци",
            description: "Научете Lily стъпка по стъпка във фреймуърка, който използвате.",
        },
        components: {
            heading: "Компоненти",
            description:
                "Стотици многократно използваеми, достъпни компоненти, всеки с документация и демонстрация.",
        },
        examples: {
            heading: "Примери",
            description:
                "Седем пълни, стилизирани примерни приложения, които можете да клонирате и адаптирате.",
        },
        styles: {
            heading: "Стилове",
            description: "Принципи, цветове, типография, икони, оформления и шаблони на страници.",
        },
        compare: {
            heading: "Сравнения",
            description: "Как Lily се отнася към другите дизайн системи, казано честно.",
        },
        accessibility: {
            heading: "Достъпност",
            description: "Какво е проверено, какво не, и как да съобщите за проблем.",
        },
    },
};

const sk: UiStrings = {
    skipLink: "Prejsť na hlavný obsah",
    nav: {
        label: "Hlavná",
        home: "Domov",
        components: "Komponenty",
        tutorials: "Návody",
        examples: "Príklady",
        skills: "Zručnosti",
        help: "Pomoc",
        about: "O projekte",
        github: "GitHub",
    },
    footer: {
        license:
            "Slobodný softvér s otvoreným zdrojovým kódom — BSD, MIT, Apache-2.0, OGL-UK-3.0, CC-BY-SA-4.0, GPL-2.0 alebo GPL-3.0.",
        trademark: "Lily™ a Lily Design System™ sú ochranné známky.",
        why: "Prečo Lily",
    },
    pickerLabels: {
        theme: "Motív",
        locale: "Jazyk",
        textSize: "Veľkosť textu",
        share: "Zdieľať",
        link: "Miesta",
        search: "Hľadať",
        searchInput: "Hľadané výrazy",
        searchSubmit: "Hľadať",
    },
    home: {
        heroTitle: "Navrhujte weby lepšie.",
        heroTagline:
            "Lily je bezplatný, na používateľa zameraný dizajnový systém s otvoreným zdrojovým kódom, so stovkami komponentov, desiatkami motívov a všetkými hlavnými frameworkmi.",
        frameworks: "Podporované frameworky",
        tutorials: {
            heading: "Návody",
            description: "Naučte sa Lily krok za krokom vo frameworku, ktorý používate.",
        },
        components: {
            heading: "Komponenty",
            description:
                "Stovky opakovane použiteľných, prístupných komponentov, každý s dokumentáciou a ukážkou.",
        },
        examples: {
            heading: "Príklady",
            description:
                "Sedem kompletných, ostylovaných referenčných aplikácií, ktoré môžete naklonovať a upraviť.",
        },
        styles: {
            heading: "Štýly",
            description: "Zásady, farby, typografia, ikony, rozloženia a šablóny stránok.",
        },
        compare: {
            heading: "Porovnania",
            description: "Ako sa Lily vzťahuje k iným dizajnovým systémom, povedané férovo.",
        },
        accessibility: {
            heading: "Prístupnosť",
            description: "Čo je overené, čo nie a ako nahlásiť problém.",
        },
    },
};

const hr: UiStrings = {
    skipLink: "Preskoči na glavni sadržaj",
    nav: {
        label: "Glavna",
        home: "Početna",
        components: "Komponente",
        tutorials: "Vodiči",
        examples: "Primjeri",
        skills: "Vještine",
        help: "Pomoć",
        about: "O projektu",
        github: "GitHub",
    },
    footer: {
        license:
            "Besplatan softver otvorenog koda — BSD, MIT, Apache-2.0, OGL-UK-3.0, CC-BY-SA-4.0, GPL-2.0 ili GPL-3.0.",
        trademark: "Lily™ i Lily Design System™ su zaštitni znakovi.",
        why: "Zašto Lily",
    },
    pickerLabels: {
        theme: "Tema",
        locale: "Jezik",
        textSize: "Veličina teksta",
        share: "Podijeli",
        link: "Mjesta",
        search: "Traži",
        searchInput: "Pojmovi za pretraživanje",
        searchSubmit: "Traži",
    },
    home: {
        heroTitle: "Dizajnirajte bolje za web.",
        heroTagline:
            "Lily je besplatan, korisnički usmjeren dizajnerski sustav otvorenog koda sa stotinama komponenti, desecima tema i svim glavnim okvirima.",
        frameworks: "Podržani okviri",
        tutorials: {
            heading: "Vodiči",
            description: "Naučite Lily korak po korak, u okviru koji koristite.",
        },
        components: {
            heading: "Komponente",
            description:
                "Stotine višekratno upotrebljivih, pristupačnih komponenti, svaka dokumentirana i prikazana.",
        },
        examples: {
            heading: "Primjeri",
            description:
                "Sedam potpunih, stiliziranih referentnih aplikacija koje možete klonirati i prilagoditi.",
        },
        styles: {
            heading: "Stilovi",
            description: "Načela, boje, tipografija, ikone, rasporedi i predlošci stranica.",
        },
        compare: {
            heading: "Usporedbe",
            description: "Kako se Lily odnosi prema drugim dizajnerskim sustavima, pošteno rečeno.",
        },
        accessibility: {
            heading: "Pristupačnost",
            description: "Što je provjereno, što nije i kako prijaviti problem.",
        },
    },
};

const lt: UiStrings = {
    skipLink: "Pereiti prie pagrindinio turinio",
    nav: {
        label: "Pagrindinė",
        home: "Pradžia",
        components: "Komponentai",
        tutorials: "Vadovėliai",
        examples: "Pavyzdžiai",
        skills: "Įgūdžiai",
        help: "Pagalba",
        about: "Apie",
        github: "GitHub",
    },
    footer: {
        license:
            "Nemokama atvirojo kodo programinė įranga — BSD, MIT, Apache-2.0, OGL-UK-3.0, CC-BY-SA-4.0, GPL-2.0 arba GPL-3.0.",
        trademark: "Lily™ ir Lily Design System™ yra prekių ženklai.",
        why: "Kodėl Lily",
    },
    pickerLabels: {
        theme: "Tema",
        locale: "Kalba",
        textSize: "Teksto dydis",
        share: "Bendrinti",
        link: "Vietos",
        search: "Ieškoti",
        searchInput: "Paieškos žodžiai",
        searchSubmit: "Ieškoti",
    },
    home: {
        heroTitle: "Kurkite geresnį žiniatinklį.",
        heroTagline:
            "Lily yra nemokama, į naudotoją orientuota atvirojo kodo dizaino sistema su šimtais komponentų, dešimtimis temų ir visais pagrindiniais karkasais.",
        frameworks: "Palaikomi karkasai",
        tutorials: {
            heading: "Vadovėliai",
            description: "Mokykitės Lily žingsnis po žingsnio savo naudojamame karkase.",
        },
        components: {
            heading: "Komponentai",
            description:
                "Šimtai pakartotinai naudojamų, prieinamų komponentų, kiekvienas dokumentuotas ir parodytas.",
        },
        examples: {
            heading: "Pavyzdžiai",
            description:
                "Septynios išsamios, apipavidalintos pavyzdinės programos, kurias galite klonuoti ir pritaikyti.",
        },
        styles: {
            heading: "Stiliai",
            description:
                "Principai, spalvos, tipografija, piktogramos, maketai ir puslapių šablonai.",
        },
        compare: {
            heading: "Palyginimai",
            description: "Kaip Lily siejasi su kitomis dizaino sistemomis, sąžiningai pasakyta.",
        },
        accessibility: {
            heading: "Prieinamumas",
            description: "Kas patikrinta, kas ne, ir kaip pranešti apie problemą.",
        },
    },
};

const sl: UiStrings = {
    skipLink: "Preskoči na glavno vsebino",
    nav: {
        label: "Glavna",
        home: "Domov",
        components: "Komponente",
        tutorials: "Vodniki",
        examples: "Primeri",
        skills: "Veščine",
        help: "Pomoč",
        about: "O projektu",
        github: "GitHub",
    },
    footer: {
        license:
            "Brezplačna odprtokodna programska oprema — BSD, MIT, Apache-2.0, OGL-UK-3.0, CC-BY-SA-4.0, GPL-2.0 ali GPL-3.0.",
        trademark: "Lily™ in Lily Design System™ sta blagovni znamki.",
        why: "Zakaj Lily",
    },
    pickerLabels: {
        theme: "Tema",
        locale: "Jezik",
        textSize: "Velikost besedila",
        share: "Deli",
        link: "Mesta",
        search: "Išči",
        searchInput: "Iskalni izrazi",
        searchSubmit: "Išči",
    },
    home: {
        heroTitle: "Oblikujte boljša spletna mesta.",
        heroTagline:
            "Lily je brezplačen, na uporabnika osredotočen odprtokodni oblikovalski sistem s stotinami komponent, desetinami tem in vsemi glavnimi ogrodji.",
        frameworks: "Podprta ogrodja",
        tutorials: {
            heading: "Vodniki",
            description: "Spoznajte Lily korak za korakom v ogrodju, ki ga uporabljate.",
        },
        components: {
            heading: "Komponente",
            description:
                "Na stotine večkrat uporabnih, dostopnih komponent, vsaka dokumentirana in prikazana.",
        },
        examples: {
            heading: "Primeri",
            description:
                "Sedem popolnih, oblikovanih referenčnih aplikacij, ki jih lahko klonirate in prilagodite.",
        },
        styles: {
            heading: "Slogi",
            description: "Načela, barve, tipografija, ikone, postavitve in predloge strani.",
        },
        compare: {
            heading: "Primerjave",
            description:
                "Kako se Lily povezuje z drugimi oblikovalskimi sistemi, pošteno povedano.",
        },
        accessibility: {
            heading: "Dostopnost",
            description: "Kaj je preverjeno, kaj ne in kako prijaviti težavo.",
        },
    },
};

const lv: UiStrings = {
    skipLink: "Pāriet uz galveno saturu",
    nav: {
        label: "Galvenā",
        home: "Sākums",
        components: "Komponenti",
        tutorials: "Pamācības",
        examples: "Piemēri",
        skills: "Prasmes",
        help: "Palīdzība",
        about: "Par",
        github: "GitHub",
    },
    footer: {
        license:
            "Bezmaksas atvērtā koda programmatūra — BSD, MIT, Apache-2.0, OGL-UK-3.0, CC-BY-SA-4.0, GPL-2.0 vai GPL-3.0.",
        trademark: "Lily™ un Lily Design System™ ir preču zīmes.",
        why: "Kāpēc Lily",
    },
    pickerLabels: {
        theme: "Motīvs",
        locale: "Valoda",
        textSize: "Teksta izmērs",
        share: "Kopīgot",
        link: "Vietas",
        search: "Meklēt",
        searchInput: "Meklēšanas vārdi",
        searchSubmit: "Meklēt",
    },
    home: {
        heroTitle: "Veidojiet labāku tīmekli.",
        heroTagline:
            "Lily ir bezmaksas, uz lietotāju orientēta atvērtā koda dizaina sistēma ar simtiem komponentu, desmitiem motīvu un visiem galvenajiem ietvariem.",
        frameworks: "Atbalstītie ietvari",
        tutorials: {
            heading: "Pamācības",
            description: "Apgūstiet Lily soli pa solim savā izmantotajā ietvarā.",
        },
        components: {
            heading: "Komponenti",
            description:
                "Simtiem atkārtoti izmantojamu, pieejamu komponentu, katrs dokumentēts un demonstrēts.",
        },
        examples: {
            heading: "Piemēri",
            description:
                "Septiņas pilnīgas, noformētas atsauces lietotnes, ko varat klonēt un pielāgot.",
        },
        styles: {
            heading: "Stili",
            description: "Principi, krāsas, tipogrāfija, ikonas, izkārtojumi un lapu veidnes.",
        },
        compare: {
            heading: "Salīdzinājumi",
            description: "Kā Lily attiecas pret citām dizaina sistēmām, godīgi sakot.",
        },
        accessibility: {
            heading: "Pieejamība",
            description: "Kas ir pārbaudīts, kas nav, un kā ziņot par problēmu.",
        },
    },
};

const mt: UiStrings = {
    skipLink: "Aqbeż għall-kontenut ewlieni",
    nav: {
        label: "Ewlenija",
        home: "Dar",
        components: "Komponenti",
        tutorials: "Tutorjals",
        examples: "Eżempji",
        skills: "Ħiliet",
        help: "Għajnuna",
        about: "Dwar",
        github: "GitHub",
    },
    footer: {
        license:
            "Softwer ħieles b’sors miftuħ — BSD, MIT, Apache-2.0, OGL-UK-3.0, CC-BY-SA-4.0, GPL-2.0 jew GPL-3.0.",
        trademark: "Lily™ u Lily Design System™ huma trademarks.",
        why: "Għaliex Lily",
    },
    pickerLabels: {
        theme: "Tema",
        locale: "Lingwa",
        textSize: "Daqs tat-test",
        share: "Aqsam",
        link: "Postijiet",
        search: "Fittex",
        searchInput: "Termini tat-tfittxija",
        searchSubmit: "Fittex",
    },
    home: {
        heroTitle: "Iddisinja aħjar għall-web.",
        heroTagline:
            "Lily hija sistema tad-disinn b’xejn, iċċentrata fuq l-utent u b’sors miftuħ, b’mijiet ta’ komponenti, għexieren ta’ temi u l-frameworks ewlenin kollha.",
        frameworks: "Frameworks appoġġjati",
        tutorials: {
            heading: "Tutorjals",
            description: "Tgħallem Lily pass pass, fil-framework li tuża.",
        },
        components: {
            heading: "Komponenti",
            description:
                "Mijiet ta’ komponenti riutilizzabbli u aċċessibbli, kull wieħed iddokumentat u murija.",
        },
        examples: {
            heading: "Eżempji",
            description:
                "Seba’ applikazzjonijiet ta’ referenza sħaħ u stilizzati li tista’ tikkloni u taġġusta.",
        },
    },
};

const ga: UiStrings = {
    skipLink: "Léim chuig an bpríomhábhar",
    nav: {
        label: "Príomhnascleanúint",
        home: "Baile",
        components: "Comhpháirteanna",
        tutorials: "Teagasc",
        examples: "Samplaí",
        skills: "Scileanna",
        help: "Cabhair",
        about: "Maidir leis",
        github: "GitHub",
    },
    footer: {
        license:
            "Bogearraí foinse oscailte saor in aisce — BSD, MIT, Apache-2.0, OGL-UK-3.0, CC-BY-SA-4.0, GPL-2.0 nó GPL-3.0.",
        trademark: "Is trádmharcanna iad Lily™ agus Lily Design System™.",
        why: "Cén fáth Lily",
    },
    pickerLabels: {
        theme: "Téama",
        locale: "Teanga",
        textSize: "Méid an téacs",
        share: "Roinn",
        link: "Áiteanna",
        search: "Cuardaigh",
        searchInput: "Téarmaí cuardaigh",
        searchSubmit: "Cuardaigh",
    },
    home: {
        heroTitle: "Dear don ghréasán níos fearr.",
        heroTagline:
            "Is córas dearaidh saor in aisce, dírithe ar an úsáideoir, foinse oscailte é Lily, le céadta comhpháirteanna, scórtha téamaí agus gach príomhchreat.",
        frameworks: "Creataí tacaithe",
        tutorials: {
            heading: "Teagasc",
            description: "Foghlaim Lily céim ar chéim, sa chreat a úsáideann tú.",
        },
        components: {
            heading: "Comhpháirteanna",
            description:
                "Céadta comhpháirteanna inúsáidte arís agus inrochtana, gach ceann doiciméadaithe agus léirithe.",
        },
        examples: {
            heading: "Samplaí",
            description:
                "Seacht n-iarratas tagartha iomlán, stíleáilte, ar féidir leat a chlónáil agus a choigeartú.",
        },
        styles: {
            heading: "Stíleanna",
            description:
                "Prionsabail, dathanna, clóghrafaíocht, deilbhíní, leagan amach agus teimpléid leathanaigh.",
        },
        compare: {
            heading: "Comparáidí",
            description: "Cén gaol atá ag Lily le córais dearaidh eile, á rá go cothrom.",
        },
        accessibility: {
            heading: "Inrochtaineacht",
            description: "Cad atá fíoraithe, cad nach bhfuil, agus conas fadhb a thuairisciú.",
        },
    },
};

const lb: UiStrings = {
    skipLink: "Direkt zum Haaptinhalt",
    nav: {
        label: "Haaptnavigatioun",
        home: "Start",
        components: "Komponenten",
        tutorials: "Tutorialen",
        examples: "Beispiller",
        skills: "Fäegkeeten",
        help: "Hëllef",
        about: "Iwwer",
        github: "GitHub",
    },
    footer: {
        license:
            "Gratis Open-Source-Software — BSD, MIT, Apache-2.0, OGL-UK-3.0, CC-BY-SA-4.0, GPL-2.0 oder GPL-3.0.",
        trademark: "Lily™ a Lily Design System™ si Mark.",
        why: "Firwat Lily",
    },
    pickerLabels: {
        theme: "Thema",
        locale: "Sprooch",
        textSize: "Textgréisst",
        share: "Deelen",
        link: "Plazen",
        search: "Sichen",
        searchInput: "Sichbegrëffer",
        searchSubmit: "Sichen",
    },
    home: {
        heroTitle: "Besser Webdesign maachen.",
        heroTagline:
            "Lily ass en gratis, benotzerzentréiert Open-Source-Designsystem mat Honnerte vu Komponenten, Dosende vun Themen an alle wichtege Frameworks.",
        frameworks: "Ënnerstëtzte Frameworks",
        tutorials: {
            heading: "Tutorialen",
            description: "Léiert Lily Schrëtt fir Schrëtt, am Framework dat Dir benotzt.",
        },
        components: {
            heading: "Komponenten",
            description:
                "Honnerte vu wiederverwendbare, zougängleche Komponenten, jidderee dokumentéiert a gewisen.",
        },
        examples: {
            heading: "Beispiller",
            description:
                "Siwen komplett, gestalte Referenzapplikatiounen, déi Dir klonen an upasse kënnt.",
        },
    },
};

const pa: UiStrings = {
    skipLink: "ਮੁੱਖ ਸਮੱਗਰੀ ਤੇ ਜਾਓ",
    nav: {
        label: "ਮੁੱਖ",
        home: "ਮੁੱਖ ਪੰਨਾ",
        components: "ਕੰਪੋਨੈਂਟ",
        tutorials: "ਟਿਊਟੋਰਿਅਲ",
        examples: "ਉਦਾਹਰਨਾਂ",
        skills: "ਹੁਨਰ",
        help: "ਮਦਦ",
        about: "ਬਾਰੇ",
        github: "GitHub",
    },
    footer: {
        license:
            "ਮੁਫ਼ਤ ਓਪਨ ਸੋਰਸ — BSD, MIT, Apache-2.0, OGL-UK-3.0, CC-BY-SA-4.0, GPL-2.0, ਜਾਂ GPL-3.0।",
        trademark: "Lily™ ਅਤੇ Lily Design System™ ਟ੍ਰੇਡਮਾਰਕ ਹਨ।",
        why: "Lily ਕਿਉਂ",
    },
    pickerLabels: {
        theme: "ਥੀਮ",
        locale: "ਭਾਸ਼ਾ",
        textSize: "ਲਿਖਤ ਦਾ ਆਕਾਰ",
        share: "ਸਾਂਝਾ ਕਰੋ",
        link: "ਥਾਵਾਂ",
        search: "ਖੋਜੋ",
        searchInput: "ਖੋਜ ਸ਼ਬਦ",
        searchSubmit: "ਖੋਜੋ",
    },
    home: {
        heroTitle: "ਵੈੱਬ ਲਈ ਬਿਹਤਰ ਡਿਜ਼ਾਈਨ ਕਰੋ।",
        heroTagline:
            "Lily ਇੱਕ ਮੁਫ਼ਤ, ਓਪਨ-ਸੋਰਸ, ਵਰਤੋਂਕਾਰ-ਕੇਂਦਰਿਤ ਡਿਜ਼ਾਈਨ ਸਿਸਟਮ ਹੈ, ਜਿਸ ਵਿੱਚ ਸੈਂਕੜੇ ਕੰਪੋਨੈਂਟ, ਦਰਜਨਾਂ ਥੀਮ ਅਤੇ ਸਾਰੇ ਪ੍ਰਮੁੱਖ ਫ੍ਰੇਮਵਰਕ ਹਨ।",
        frameworks: "ਸਮਰਥਿਤ ਫ੍ਰੇਮਵਰਕ",
        tutorials: {
            heading: "ਟਿਊਟੋਰਿਅਲ",
            description: "ਜਿਹੜਾ ਫ੍ਰੇਮਵਰਕ ਤੁਸੀਂ ਵਰਤਦੇ ਹੋ, ਉਸ ਵਿੱਚ Lily ਨੂੰ ਕਦਮ-ਦਰ-ਕਦਮ ਸਿੱਖੋ।",
        },
        components: {
            heading: "ਕੰਪੋਨੈਂਟ",
            description: "ਸੈਂਕੜੇ ਮੁੜ-ਵਰਤੋਂ ਯੋਗ, ਪਹੁੰਚਯੋਗ ਕੰਪੋਨੈਂਟ, ਹਰੇਕ ਦੇ ਦਸਤਾਵੇਜ਼ ਅਤੇ ਡੈਮੋ ਸਮੇਤ।",
        },
        examples: {
            heading: "ਉਦਾਹਰਨਾਂ",
            description:
                "ਸੱਤ ਪੂਰੀਆਂ, ਸਟਾਈਲ ਕੀਤੀਆਂ ਹਵਾਲਾ ਐਪਲੀਕੇਸ਼ਨਾਂ ਜਿਨ੍ਹਾਂ ਨੂੰ ਤੁਸੀਂ ਕਲੋਨ ਕਰਕੇ ਬਦਲ ਸਕਦੇ ਹੋ।",
        },
        styles: {
            heading: "ਸ਼ੈਲੀਆਂ",
            description: "ਸਿਧਾਂਤ, ਰੰਗ, ਟਾਈਪੋਗ੍ਰਾਫ਼ੀ, ਆਈਕਨ, ਲੇਆਉਟ ਅਤੇ ਪੰਨਾ ਟੈਂਪਲੇਟ।",
        },
        compare: {
            heading: "ਤੁਲਨਾਵਾਂ",
            description: "Lily ਹੋਰ ਡਿਜ਼ਾਈਨ ਸਿਸਟਮਾਂ ਨਾਲ ਕਿਵੇਂ ਸੰਬੰਧਿਤ ਹੈ, ਨਿਰਪੱਖ ਤੌਰ 'ਤੇ ਦੱਸਿਆ ਗਿਆ।",
        },
        accessibility: {
            heading: "ਪਹੁੰਚਯੋਗਤਾ",
            description: "ਕੀ ਪੜਤਾਲਿਆ ਗਿਆ ਹੈ, ਕੀ ਨਹੀਂ, ਅਤੇ ਸਮੱਸਿਆ ਦੀ ਰਿਪੋਰਟ ਕਿਵੇਂ ਕਰਨੀ ਹੈ।",
        },
    },
};

const mr: UiStrings = {
    skipLink: "मुख्य मजकुराकडे जा",
    nav: {
        label: "मुख्य",
        home: "मुख्यपृष्ठ",
        components: "घटक",
        tutorials: "ट्यूटोरियल",
        examples: "उदाहरणे",
        skills: "कौशल्ये",
        help: "मदत",
        about: "माहिती",
        github: "GitHub",
    },
    footer: {
        license:
            "मोफत ओपन-सोर्स — BSD, MIT, Apache-2.0, OGL-UK-3.0, CC-BY-SA-4.0, GPL-2.0, किंवा GPL-3.0.",
        trademark: "Lily™ आणि Lily Design System™ ही ट्रेडमार्क आहेत.",
        why: "Lily का",
    },
    pickerLabels: {
        theme: "थीम",
        locale: "भाषा",
        textSize: "मजकुराचा आकार",
        share: "शेअर करा",
        link: "ठिकाणे",
        search: "शोधा",
        searchInput: "शोध शब्द",
        searchSubmit: "शोधा",
    },
    home: {
        heroTitle: "वेबसाठी अधिक चांगले डिझाइन करा.",
        heroTagline:
            "Lily ही मोफत, ओपन-सोर्स, वापरकर्ता-केंद्रित डिझाइन प्रणाली आहे, ज्यात शेकडो घटक, डझनभर थीम आणि सर्व प्रमुख फ्रेमवर्क आहेत.",
        frameworks: "समर्थित फ्रेमवर्क",
        tutorials: {
            heading: "ट्यूटोरियल",
            description: "तुम्ही वापरत असलेल्या फ्रेमवर्कमध्ये Lily टप्प्याटप्प्याने शिका.",
        },
        components: {
            heading: "घटक",
            description:
                "शेकडो पुन्हा वापरता येणारे, सुलभ घटक, प्रत्येकाचे दस्तऐवजीकरण आणि प्रात्यक्षिक.",
        },
        examples: {
            heading: "उदाहरणे",
            description: "सात पूर्ण, शैलीबद्ध संदर्भ अनुप्रयोग जे तुम्ही क्लोन करून बदलू शकता.",
        },
        styles: {
            heading: "शैली",
            description: "तत्त्वे, रंग, टायपोग्राफी, चिन्हे, मांडणी आणि पृष्ठ साचे.",
        },
        compare: {
            heading: "तुलना",
            description: "Lily इतर डिझाइन प्रणालींशी कसे संबंधित आहे, निष्पक्षपणे सांगितले.",
        },
        accessibility: {
            heading: "सुलभता",
            description: "काय सत्यापित आहे, काय नाही, आणि समस्येची तक्रार कशी करावी.",
        },
    },
};

const te: UiStrings = {
    skipLink: "ప్రధాన కంటెంట్‌కు వెళ్లండి",
    nav: {
        label: "ప్రధాన",
        home: "హోమ్",
        components: "భాగాలు",
        tutorials: "ట్యుటోరియల్స్",
        examples: "ఉదాహరణలు",
        skills: "నైపుణ్యాలు",
        help: "సహాయం",
        about: "గురించి",
        github: "GitHub",
    },
    footer: {
        license:
            "ఉచిత ఓపెన్ సోర్స్ — BSD, MIT, Apache-2.0, OGL-UK-3.0, CC-BY-SA-4.0, GPL-2.0, లేదా GPL-3.0.",
        trademark: "Lily™ మరియు Lily Design System™ ట్రేడ్‌మార్క్‌లు.",
        why: "Lily ఎందుకు",
    },
    pickerLabels: {
        theme: "థీమ్",
        locale: "భాష",
        textSize: "టెక్స్ట్ పరిమాణం",
        share: "షేర్ చేయండి",
        link: "స్థలాలు",
        search: "వెతకండి",
        searchInput: "వెతుకు పదాలు",
        searchSubmit: "వెతకండి",
    },
    home: {
        heroTitle: "వెబ్ కోసం మెరుగ్గా డిజైన్ చేయండి.",
        heroTagline:
            "Lily అనేది వందలాది భాగాలు, డజన్ల కొద్దీ థీమ్‌లు మరియు అన్ని ప్రధాన ఫ్రేమ్‌వర్క్‌లతో కూడిన ఉచిత, ఓపెన్ సోర్స్, వినియోగదారు-కేంద్రిత డిజైన్ సిస్టమ్.",
        frameworks: "మద్దతు ఉన్న ఫ్రేమ్‌వర్క్‌లు",
        tutorials: {
            heading: "ట్యుటోరియల్స్",
            description: "మీరు ఉపయోగించే ఫ్రేమ్‌వర్క్‌లో Lily ని దశలవారీగా నేర్చుకోండి.",
        },
        components: {
            heading: "భాగాలు",
            description:
                "వందలాది పునర్వినియోగ, అందుబాటులో ఉండే భాగాలు, ప్రతిదానికీ డాక్యుమెంటేషన్ మరియు డెమో ఉన్నాయి.",
        },
        examples: {
            heading: "ఉదాహరణలు",
            description:
                "మీరు క్లోన్ చేసి మార్చుకోగల ఏడు పూర్తి, స్టైల్ చేసిన రిఫరెన్స్ అప్లికేషన్‌లు.",
        },
        styles: {
            heading: "శైలులు",
            description: "సూత్రాలు, రంగులు, టైపోగ్రఫీ, చిహ్నాలు, లేఅవుట్లు మరియు పేజీ టెంప్లేట్లు.",
        },
        compare: {
            heading: "పోలికలు",
            description: "Lily ఇతర డిజైన్ వ్యవస్థలతో ఎలా సంబంధం కలిగి ఉందో, న్యాయంగా చెప్పబడింది.",
        },
        accessibility: {
            heading: "అందుబాటు",
            description: "ఏది ధృవీకరించబడింది, ఏది కాదు, మరియు సమస్యను ఎలా నివేదించాలి.",
        },
    },
};

const ha: UiStrings = {
    skipLink: "Tsallaka zuwa babban abun ciki",
    nav: {
        label: "Babba",
        home: "Gida",
        components: "Abubuwan haɗawa",
        tutorials: "Darussa",
        examples: "Misalai",
        skills: "Ƙwarewa",
        help: "Taimako",
        about: "Game da",
        github: "GitHub",
    },
    footer: {
        license:
            "Manhaja ta kyauta mai buɗaɗɗen tushe — BSD, MIT, Apache-2.0, OGL-UK-3.0, CC-BY-SA-4.0, GPL-2.0 ko GPL-3.0.",
        trademark: "Lily™ da Lily Design System™ alamomin kasuwanci ne.",
        why: "Me ya sa Lily",
    },
    pickerLabels: {
        theme: "Jigo",
        locale: "Harshe",
        textSize: "Girman rubutu",
        share: "Raba",
        link: "Wurare",
        search: "Bincika",
        searchInput: "Kalmomin bincike",
        searchSubmit: "Bincika",
    },
    home: {
        heroTitle: "Ƙera ƙirar yanar gizo da kyau.",
        heroTagline:
            "Lily tsarin ƙira ne na kyauta, mai buɗaɗɗen tushe, kuma mai mayar da hankali kan mai amfani, mai ɗauke da ɗaruruwan abubuwan haɗawa, jigogi da dama, da dukkan manyan tsare-tsare.",
        frameworks: "Tsare-tsaren da ake tallafawa",
        tutorials: {
            heading: "Darussa",
            description: "Koyi Lily mataki-mataki, a tsarin da kake amfani da shi.",
        },
        components: {
            heading: "Abubuwan haɗawa",
            description:
                "Ɗaruruwan abubuwan haɗawa masu sake amfani da su kuma masu sauƙin isa, kowanne yana da bayani da nuni.",
        },
        examples: {
            heading: "Misalai",
            description:
                "Aikace-aikacen misali bakwai cikakku, masu ado, waɗanda za ka iya kwafa ka gyara.",
        },
    },
};

const ta: UiStrings = {
    skipLink: "முதன்மை உள்ளடக்கத்திற்குச் செல்",
    nav: {
        label: "முதன்மை",
        home: "முகப்பு",
        components: "கூறுகள்",
        tutorials: "பயிற்சிகள்",
        examples: "எடுத்துக்காட்டுகள்",
        skills: "திறன்கள்",
        help: "உதவி",
        about: "பற்றி",
        github: "GitHub",
    },
    footer: {
        license:
            "இலவச திறந்த மூல மென்பொருள் — BSD, MIT, Apache-2.0, OGL-UK-3.0, CC-BY-SA-4.0, GPL-2.0 அல்லது GPL-3.0.",
        trademark: "Lily™ மற்றும் Lily Design System™ வர்த்தக முத்திரைகள்.",
        why: "ஏன் Lily",
    },
    pickerLabels: {
        theme: "தீம்",
        locale: "மொழி",
        textSize: "உரை அளவு",
        share: "பகிர்",
        link: "இடங்கள்",
        search: "தேடு",
        searchInput: "தேடல் சொற்கள்",
        searchSubmit: "தேடு",
    },
    home: {
        heroTitle: "இணையத்திற்கு சிறப்பாக வடிவமைக்கவும்.",
        heroTagline:
            "Lily என்பது நூற்றுக்கணக்கான கூறுகள், டஜன் கணக்கான தீம்கள் மற்றும் அனைத்து முக்கிய கட்டமைப்புகளுடன் கூடிய இலவச, திறந்த மூல, பயனர் மையமான வடிவமைப்பு அமைப்பு.",
        frameworks: "ஆதரிக்கப்படும் கட்டமைப்புகள்",
        tutorials: {
            heading: "பயிற்சிகள்",
            description:
                "நீங்கள் பயன்படுத்தும் கட்டமைப்பில் Lily ஐ படிப்படியாகக் கற்றுக்கொள்ளுங்கள்.",
        },
        components: {
            heading: "கூறுகள்",
            description:
                "நூற்றுக்கணக்கான மறுபயன்பாட்டு, அணுகக்கூடிய கூறுகள், ஒவ்வொன்றுக்கும் ஆவணமும் செயல்விளக்கமும் உண்டு.",
        },
        examples: {
            heading: "எடுத்துக்காட்டுகள்",
            description:
                "நீங்கள் நகலெடுத்து மாற்றியமைக்கக்கூடிய ஏழு முழுமையான, பாணியிடப்பட்ட மேற்கோள் பயன்பாடுகள்.",
        },
        styles: {
            heading: "பாணிகள்",
            description:
                "கொள்கைகள், வண்ணங்கள், அச்செழுத்து, படவுருக்கள், அமைப்புகள் மற்றும் பக்க வார்ப்புருக்கள்.",
        },
        compare: {
            heading: "ஒப்பீடுகள்",
            description:
                "Lily மற்ற வடிவமைப்பு அமைப்புகளுடன் எவ்வாறு தொடர்புடையது, நேர்மையாகக் கூறப்பட்டது.",
        },
        accessibility: {
            heading: "அணுகல்",
            description: "எது சரிபார்க்கப்பட்டது, எது இல்லை, மற்றும் சிக்கலை எவ்வாறு தெரிவிப்பது.",
        },
    },
};

const fa: UiStrings = {
    skipLink: "پرش به محتوای اصلی",
    nav: {
        label: "اصلی",
        home: "خانه",
        components: "مؤلفه‌ها",
        tutorials: "آموزش‌ها",
        examples: "نمونه‌ها",
        skills: "مهارت‌ها",
        help: "راهنما",
        about: "درباره",
        github: "GitHub",
    },
    footer: {
        license:
            "نرم‌افزار آزاد و متن‌باز — BSD، MIT، Apache-2.0، OGL-UK-3.0، CC-BY-SA-4.0، GPL-2.0 یا GPL-3.0.",
        trademark: "Lily™ و Lily Design System™ علائم تجاری هستند.",
        why: "چرا Lily",
    },
    pickerLabels: {
        theme: "زمینه",
        locale: "زبان",
        textSize: "اندازهٔ متن",
        share: "هم‌رسانی",
        link: "مکان‌ها",
        search: "جستجو",
        searchInput: "عبارت‌های جستجو",
        searchSubmit: "جستجو",
    },
    home: {
        heroTitle: "وب را بهتر طراحی کنید.",
        heroTagline:
            "Lily یک سیستم طراحی رایگان، متن‌باز و کاربرمحور است با صدها مؤلفه، ده‌ها زمینه و همهٔ چارچوب‌های اصلی.",
        frameworks: "چارچوب‌های پشتیبانی‌شده",
        tutorials: {
            heading: "آموزش‌ها",
            description: "Lily را گام‌به‌گام و در چارچوبی که استفاده می‌کنید یاد بگیرید.",
        },
        components: {
            heading: "مؤلفه‌ها",
            description:
                "صدها مؤلفهٔ قابل‌استفادهٔ مجدد و در دسترس، هر یک با مستندات و نمونهٔ نمایشی.",
        },
        examples: {
            heading: "نمونه‌ها",
            description: "هفت برنامهٔ مرجع کامل و سبک‌دار که می‌توانید همسان‌سازی و تنظیم کنید.",
        },
        styles: {
            heading: "سبک‌ها",
            description: "اصول، رنگ‌ها، تایپوگرافی، نمادها، چیدمان‌ها و قالب‌های صفحه.",
        },
        compare: {
            heading: "مقایسه‌ها",
            description: "Lily چه نسبتی با دیگر سامانه‌های طراحی دارد، منصفانه بیان‌شده.",
        },
        accessibility: {
            heading: "دسترس‌پذیری",
            description: "چه چیزی راستی‌آزمایی شده، چه چیزی نه، و چگونه مشکلی را گزارش کنیم.",
        },
    },
};

const jv: UiStrings = {
    skipLink: "Langsung menyang isi utama",
    nav: {
        label: "Utama",
        home: "Ngarep",
        components: "Komponen",
        tutorials: "Tutorial",
        examples: "Conto",
        skills: "Katrampilan",
        help: "Pitulung",
        about: "Babagan",
        github: "GitHub",
    },
    footer: {
        license:
            "Piranti lunak sumber terbuka gratis — BSD, MIT, Apache-2.0, OGL-UK-3.0, CC-BY-SA-4.0, GPL-2.0, utawa GPL-3.0.",
        trademark: "Lily™ lan Lily Design System™ iku merek dagang.",
        why: "Kenging punapa Lily",
    },
    pickerLabels: {
        theme: "Tema",
        locale: "Basa",
        textSize: "Ukuran teks",
        share: "Bagekake",
        link: "Panggonan",
        search: "Golek",
        searchInput: "Tembung panggolekan",
        searchSubmit: "Golek",
    },
    home: {
        heroTitle: "Rancang web luwih becik.",
        heroTagline:
            "Lily iku sistem desain gratis, sumber terbuka, lan fokus marang pangguna, kanthi atusan komponen, puluhan tema, lan kabeh framework utama.",
        frameworks: "Framework sing didhukung",
        tutorials: {
            heading: "Tutorial",
            description: "Sinau Lily sithik-sithik, ing framework sing sampeyan tumindakake.",
        },
        components: {
            heading: "Komponen",
            description:
                "Atusan komponen sing bisa dienggo maneh lan gampang diakses, saben siji ana dokumentasi lan demone.",
        },
        examples: {
            heading: "Conto",
            description:
                "Pitung aplikasi referensi lengkap sing wis ditata, sing bisa sampeyan klona lan sesuaikan.",
        },
    },
};

const gu: UiStrings = {
    skipLink: "મુખ્ય સામગ્રી પર જાઓ",
    nav: {
        label: "મુખ્ય",
        home: "હોમ",
        components: "ઘટકો",
        tutorials: "ટ્યુટોરિયલ",
        examples: "ઉદાહરણો",
        skills: "કૌશલ્યો",
        help: "મદદ",
        about: "વિશે",
        github: "GitHub",
    },
    footer: {
        license:
            "મફત ઓપન-સોર્સ — BSD, MIT, Apache-2.0, OGL-UK-3.0, CC-BY-SA-4.0, GPL-2.0, અથવા GPL-3.0.",
        trademark: "Lily™ અને Lily Design System™ ટ્રેડમાર્ક છે.",
        why: "Lily શા માટે",
    },
    pickerLabels: {
        theme: "થીમ",
        locale: "ભાષા",
        textSize: "લખાણનું કદ",
        share: "શેર કરો",
        link: "સ્થળો",
        search: "શોધો",
        searchInput: "શોધ શબ્દો",
        searchSubmit: "શોધો",
    },
    home: {
        heroTitle: "વેબ માટે વધુ સારી ડિઝાઇન કરો.",
        heroTagline:
            "Lily એ સેંકડો ઘટકો, ડઝનબંધ થીમ્સ અને તમામ મુખ્ય ફ્રેમવર્ક ધરાવતી મફત, ઓપન-સોર્સ, વપરાશકર્તા-કેન્દ્રિત ડિઝાઇન સિસ્ટમ છે.",
        frameworks: "સમર્થિત ફ્રેમવર્ક",
        tutorials: {
            heading: "ટ્યુટોરિયલ",
            description: "તમે વાપરો છો તે ફ્રેમવર્કમાં Lily ને પગલે પગલે શીખો.",
        },
        components: {
            heading: "ઘટકો",
            description: "સેંકડો ફરી વાપરી શકાય તેવા, સુલભ ઘટકો, દરેકના દસ્તાવેજ અને ડેમો સાથે.",
        },
        examples: {
            heading: "ઉદાહરણો",
            description:
                "સાત સંપૂર્ણ, શૈલીયુક્ત સંદર્ભ એપ્લિકેશનો જેને તમે ક્લોન કરીને ગોઠવી શકો છો.",
        },
        styles: {
            heading: "શૈલીઓ",
            description: "સિદ્ધાંતો, રંગો, ટાઇપોગ્રાફી, ચિહ્નો, લેઆઉટ અને પૃષ્ઠ ટેમ્પ્લેટ.",
        },
        compare: {
            heading: "સરખામણીઓ",
            description:
                "Lily અન્ય ડિઝાઇન સિસ્ટમ સાથે કેવી રીતે સંબંધિત છે, નિષ્પક્ષ રીતે કહેવાયું.",
        },
        accessibility: {
            heading: "સુલભતા",
            description: "શું ચકાસાયેલ છે, શું નથી, અને સમસ્યાની જાણ કેવી રીતે કરવી.",
        },
    },
};

const bh: UiStrings = {
    skipLink: "मुख्य सामग्री पर जाईं",
    nav: {
        label: "मुख्य",
        home: "होम",
        components: "घटक",
        tutorials: "ट्यूटोरियल",
        examples: "उदाहरण",
        skills: "हुनर",
        help: "मदद",
        about: "बारे में",
        github: "GitHub",
    },
    footer: {
        license:
            "मुफ्त ओपन-सोर्स — BSD, MIT, Apache-2.0, OGL-UK-3.0, CC-BY-SA-4.0, GPL-2.0, भा GPL-3.0।",
        trademark: "Lily™ आ Lily Design System™ ट्रेडमार्क हवें।",
        why: "Lily काहें",
    },
    pickerLabels: {
        theme: "थीम",
        locale: "भाषा",
        textSize: "पाठ के आकार",
        share: "साझा करीं",
        link: "जगह",
        search: "खोजीं",
        searchInput: "खोज के शब्द",
        searchSubmit: "खोजीं",
    },
    home: {
        heroTitle: "वेब खातिर बढ़िया डिजाइन करीं।",
        heroTagline:
            "Lily एगो मुफ्त, ओपन-सोर्स, उपयोगकर्ता-केंद्रित डिजाइन सिस्टम हs, जेमें सैकड़न घटक, दर्जनन थीम आ सगरी प्रमुख फ्रेमवर्क बाड़ें।",
        frameworks: "समर्थित फ्रेमवर्क",
        tutorials: {
            heading: "ट्यूटोरियल",
            description: "जवन फ्रेमवर्क रउआ इस्तेमाल करीले, ओमें Lily के कदम-कदम से सीखीं।",
        },
        components: {
            heading: "घटक",
            description:
                "सैकड़न फेर से इस्तेमाल होखे वाला, सुलभ घटक, हर एक के दस्तावेज आ डेमो के साथे।",
        },
        examples: {
            heading: "उदाहरण",
            description: "सात पूरा, शैलीदार संदर्भ एप्लिकेशन जेकरा के रउआ क्लोन करके बदल सकीले।",
        },
    },
};

const gd: UiStrings = {
    skipLink: "Leum chun na prìomh shusbaint",
    nav: {
        label: "Prìomh sheòladh",
        home: "Dhachaigh",
        components: "Co-phàirtean",
        tutorials: "Oideachaidhean",
        examples: "Eisimpleirean",
        skills: "Sgilean",
        help: "Cuideachadh",
        about: "Mu dheidhinn",
        github: "GitHub",
    },
    footer: {
        license:
            "Bathar-bog fosgailte an-asgaidh — BSD, MIT, Apache-2.0, OGL-UK-3.0, CC-BY-SA-4.0, GPL-2.0 no GPL-3.0.",
        trademark: "Tha Lily™ agus Lily Design System™ nan comharran-malairt.",
        why: "Carson Lily",
    },
    pickerLabels: {
        theme: "Ùrlar",
        locale: "Cànan",
        textSize: "Meud an teacsa",
        share: "Co-roinn",
        link: "Àiteachan",
        search: "Lorg",
        searchInput: "Briathran-luirg",
        searchSubmit: "Lorg",
    },
    home: {
        heroTitle: "Dèan dealbhadh-lìn nas fheàrr.",
        heroTagline:
            "’S e siostam dealbhaidh an-asgaidh, le tùs fosgailte agus stèidhichte air a’ chleachdaiche a th’ ann an Lily le ceudan de cho-phàirtean, dusanan de dh’ùrlaran agus a h-uile prìomh fhrèam.",
        frameworks: "Frèamaichean le taic",
        tutorials: {
            heading: "Oideachaidhean",
            description: "Ionnsaich Lily ceum air cheum, ge bith dè am frèam a chleachdas tu.",
        },
        components: {
            heading: "Co-phàirtean",
            description:
                "Ceudan de cho-phàirtean so-ruigsinneach ath-chleachdadh, gach fear air a sgrìobhadh agus a shealltainn.",
        },
        examples: {
            heading: "Eisimpleirean",
            description:
                "Seachd tagraidhean iomlan le stoidhle ris an urrainn dhut lethbhreac a dhèanamh agus atharrachadh.",
        },
    },
};

const is: UiStrings = {
    skipLink: "Fara beint í aðalefni",
    nav: {
        label: "Aðalvalmynd",
        home: "Heim",
        components: "Íhlutir",
        tutorials: "Kennsluefni",
        examples: "Dæmi",
        skills: "Færni",
        help: "Hjálp",
        about: "Um",
        github: "GitHub",
    },
    footer: {
        license:
            "Ókeypis opinn hugbúnaður — BSD, MIT, Apache-2.0, OGL-UK-3.0, CC-BY-SA-4.0, GPL-2.0 eða GPL-3.0.",
        trademark: "Lily™ og Lily Design System™ eru vörumerki.",
        why: "Af hverju Lily",
    },
    pickerLabels: {
        theme: "Þema",
        locale: "Tungumál",
        textSize: "Textastærð",
        share: "Deila",
        link: "Staðir",
        search: "Leita",
        searchInput: "Leitarorð",
        searchSubmit: "Leita",
    },
    home: {
        heroTitle: "Hannaðu vefinn betur.",
        heroTagline:
            "Lily er ókeypis, opið og notendamiðað hönnunarkerfi með hundruðum íhluta, tugum þema og öllum helstu rammaforritum.",
        frameworks: "Rammar sem eru studdir",
        tutorials: {
            heading: "Kennsluefni",
            description: "Lærðu Lily skref fyrir skref, í hvaða ramma sem þú notar.",
        },
        components: {
            heading: "Íhlutir",
            description:
                "Hundruð endurnýtanlegra og aðgengilegra íhluta, hver með skjölun og sýnidæmi.",
        },
        examples: {
            heading: "Dæmi",
            description: "Sjö heil, stíluð viðmiðunarforrit sem þú getur afritað og aðlagað.",
        },
        styles: {
            heading: "Stílar",
            description: "Grunnreglur, litir, leturgerð, tákn, útlit og síðusniðmát.",
        },
        compare: {
            heading: "Samanburður",
            description: "Hvernig Lily tengist öðrum hönnunarkerfum, sagt af sanngirni.",
        },
        accessibility: {
            heading: "Aðgengi",
            description: "Hvað er staðfest, hvað ekki, og hvernig tilkynna á vandamál.",
        },
    },
};

const eu: UiStrings = {
    skipLink: "Joan eduki nagusira",
    nav: {
        label: "Nagusia",
        home: "Hasiera",
        components: "Osagaiak",
        tutorials: "Tutorialak",
        examples: "Adibideak",
        skills: "Trebetasunak",
        help: "Laguntza",
        about: "Honi buruz",
        github: "GitHub",
    },
    footer: {
        license:
            "Kode irekiko software librea — BSD, MIT, Apache-2.0, OGL-UK-3.0, CC-BY-SA-4.0, GPL-2.0 edo GPL-3.0.",
        trademark: "Lily™ eta Lily Design System™ marka erregistratuak dira.",
        why: "Zergatik Lily",
    },
    pickerLabels: {
        theme: "Gaia",
        locale: "Hizkuntza",
        textSize: "Testuaren tamaina",
        share: "Partekatu",
        link: "Lekuak",
        search: "Bilatu",
        searchInput: "Bilaketa-terminoak",
        searchSubmit: "Bilatu",
    },
    home: {
        heroTitle: "Diseinatu weba hobeto.",
        heroTagline:
            "Lily diseinu-sistema librea, irekia eta erabiltzailean zentratua da, ehunka osagai, dozenaka gai eta framework nagusi guztiak dituena.",
        frameworks: "Onartutako framework-ak",
        tutorials: {
            heading: "Tutorialak",
            description: "Ikasi Lily pausoz pauso, erabiltzen duzun framework-ean.",
        },
        components: {
            heading: "Osagaiak",
            description:
                "Ehunka osagai berrerabilgarri eta irisgarri, bakoitza dokumentatuta eta erakusketarekin.",
        },
        examples: {
            heading: "Adibideak",
            description:
                "Zazpi erreferentziazko aplikazio oso eta estilatu, klonatu eta egokitu ditzakezunak.",
        },
        styles: {
            heading: "Estiloak",
            description:
                "Printzipioak, koloreak, tipografiak, ikonoak, diseinuak eta orri-txantiloiak.",
        },
        compare: {
            heading: "Konparazioak",
            description:
                "Lily beste diseinu-sistemekin nola erlazionatzen den, zuzentasunez esanda.",
        },
        accessibility: {
            heading: "Irisgarritasuna",
            description: "Zer egiaztatzen den, zer ez, eta nola jakinarazi arazo bat.",
        },
    },
};

const uk: UiStrings = {
    skipLink: "Перейти до основного вмісту",
    nav: {
        label: "Основна",
        home: "Головна",
        components: "Компоненти",
        tutorials: "Посібники",
        examples: "Приклади",
        skills: "Навички",
        help: "Допомога",
        about: "Про проєкт",
        github: "GitHub",
    },
    footer: {
        license:
            "Безкоштовне програмне забезпечення з відкритим кодом — BSD, MIT, Apache-2.0, OGL-UK-3.0, CC-BY-SA-4.0, GPL-2.0 або GPL-3.0.",
        trademark: "Lily™ та Lily Design System™ є торговельними марками.",
        why: "Чому Lily",
    },
    pickerLabels: {
        theme: "Тема",
        locale: "Мова",
        textSize: "Розмір тексту",
        share: "Поділитися",
        link: "Розділи",
        search: "Пошук",
        searchInput: "Пошуковий запит",
        searchSubmit: "Шукати",
    },
    home: {
        heroTitle: "Створюйте вебдизайн краще.",
        heroTagline:
            "Lily — безкоштовна, відкрита та орієнтована на користувача дизайн-система із сотнями компонентів, десятками тем і всіма основними фреймворками.",
        frameworks: "Підтримувані фреймворки",
        tutorials: {
            heading: "Посібники",
            description:
                "Вивчайте Lily крок за кроком у будь-якому фреймворку, яким ви користуєтеся.",
        },
        components: {
            heading: "Компоненти",
            description:
                "Сотні багаторазових доступних компонентів, кожен із документацією та демонстрацією.",
        },
        examples: {
            heading: "Приклади",
            description:
                "Сім повних стилізованих еталонних застосунків, які можна клонувати та змінювати.",
        },
        styles: {
            heading: "Стилі",
            description: "Принципи, кольори, типографіка, піктограми, макети та шаблони сторінок.",
        },
        compare: {
            heading: "Порівняння",
            description: "Як Lily співвідноситься з іншими дизайн-системами, чесно кажучи.",
        },
        accessibility: {
            heading: "Доступність",
            description: "Що перевірено, що ні, і як повідомити про проблему.",
        },
    },
};

const ms: UiStrings = {
    skipLink: "Langkau ke kandungan utama",
    nav: {
        label: "Utama",
        home: "Utama",
        components: "Komponen",
        tutorials: "Tutorial",
        examples: "Contoh",
        skills: "Kemahiran",
        help: "Bantuan",
        about: "Perihal",
        github: "GitHub",
    },
    footer: {
        license:
            "Perisian sumber terbuka percuma — BSD, MIT, Apache-2.0, OGL-UK-3.0, CC-BY-SA-4.0, GPL-2.0 atau GPL-3.0.",
        trademark: "Lily™ dan Lily Design System™ ialah tanda dagangan.",
        why: "Mengapa Lily",
    },
    pickerLabels: {
        theme: "Tema",
        locale: "Bahasa",
        textSize: "Saiz teks",
        share: "Kongsi",
        link: "Tempat",
        search: "Cari",
        searchInput: "Kata carian",
        searchSubmit: "Cari",
    },
    home: {
        heroTitle: "Bina reka bentuk web dengan lebih baik.",
        heroTagline:
            "Lily ialah sistem reka bentuk percuma, sumber terbuka dan berpusatkan pengguna dengan beratus-ratus komponen, berpuluh-puluh tema dan semua rangka kerja utama.",
        frameworks: "Rangka kerja yang disokong",
        tutorials: {
            heading: "Tutorial",
            description:
                "Pelajari Lily langkah demi langkah, dalam rangka kerja apa pun yang anda gunakan.",
        },
        components: {
            heading: "Komponen",
            description:
                "Beratus-ratus komponen yang boleh digunakan semula dan mudah diakses, masing-masing didokumenkan dan didemonstrasikan.",
        },
        examples: {
            heading: "Contoh",
            description:
                "Tujuh aplikasi rujukan lengkap yang digayakan, boleh anda klon dan ubah suai.",
        },
        styles: {
            heading: "Gaya",
            description: "Prinsip, warna, tipografi, ikon, reka letak dan templat halaman.",
        },
        compare: {
            heading: "Perbandingan",
            description:
                "Bagaimana Lily berkait dengan sistem reka bentuk lain, dikatakan dengan adil.",
        },
        accessibility: {
            heading: "Kebolehcapaian",
            description: "Apa yang disahkan, apa yang tidak, dan cara melaporkan masalah.",
        },
    },
};

const he: UiStrings = {
    skipLink: "דלג לתוכן הראשי",
    nav: {
        label: "ראשי",
        home: "בית",
        components: "רכיבים",
        tutorials: "מדריכים",
        examples: "דוגמאות",
        skills: "מיומנויות",
        help: "עזרה",
        about: "אודות",
        github: "GitHub",
    },
    footer: {
        license:
            "תוכנה חופשית בקוד פתוח — BSD, MIT, Apache-2.0, OGL-UK-3.0, CC-BY-SA-4.0, GPL-2.0 או GPL-3.0.",
        trademark: "Lily™ ו-Lily Design System™ הם סימנים מסחריים.",
        why: "למה Lily",
    },
    pickerLabels: {
        theme: "ערכת נושא",
        locale: "שפה",
        textSize: "גודל טקסט",
        share: "שיתוף",
        link: "מקומות",
        search: "חיפוש",
        searchInput: "מילות חיפוש",
        searchSubmit: "חפש",
    },
    home: {
        heroTitle: "בנו עיצובי אינטרנט טוב יותר.",
        heroTagline:
            "Lily היא מערכת עיצוב חופשית, בקוד פתוח וממוקדת משתמש, עם מאות רכיבים, עשרות ערכות נושא וכל מסגרות העבודה המרכזיות.",
        frameworks: "מסגרות נתמכות",
        tutorials: {
            heading: "מדריכים",
            description: "למדו את Lily צעד אחר צעד, בכל מסגרת שבה אתם משתמשים.",
        },
        components: {
            heading: "רכיבים",
            description: "מאות רכיבים לשימוש חוזר ונגישים, כל אחד מתועד ומודגם.",
        },
        examples: {
            heading: "דוגמאות",
            description: "שבע אפליקציות ייחוס מלאות ומעוצבות שאפשר לשכפל ולהתאים.",
        },
        styles: {
            heading: "סגנונות",
            description: "עקרונות, צבעים, טיפוגרפיה, סמלים, פריסות ותבניות עמוד.",
        },
        compare: {
            heading: "השוואות",
            description: "איך Lily מתייחסת למערכות עיצוב אחרות, בהגינות.",
        },
        accessibility: { heading: "נגישות", description: "מה מאומת, מה לא, ואיך מדווחים על בעיה." },
    },
};

const pcm: UiStrings = {
    skipLink: "Skip go di main content",
    nav: {
        label: "Main",
        home: "Home",
        components: "Components",
        tutorials: "Tutorials",
        examples: "Examples",
        skills: "Skills",
        help: "Help",
        about: "About",
        github: "GitHub",
    },
    footer: {
        license:
            "Free open source software — BSD, MIT, Apache-2.0, OGL-UK-3.0, CC-BY-SA-4.0, GPL-2.0 or GPL-3.0.",
        trademark: "Lily™ and Lily Design System™ na trademarks.",
        why: "Why Lily",
    },
    pickerLabels: {
        theme: "Theme",
        locale: "Language",
        textSize: "Text size",
        share: "Share",
        link: "Places",
        search: "Search",
        searchInput: "Wetin you dey find",
        searchSubmit: "Search",
    },
    home: {
        heroTitle: "Build web design well well.",
        heroTagline:
            "Lily na free open-source design system wey put users for centre, wey get hundreds of components, plenty themes, and all di major frameworks.",
        frameworks: "Frameworks wey we support",
        tutorials: {
            heading: "Tutorials",
            description: "Learn Lily step by step, for any framework wey you dey use.",
        },
        components: {
            heading: "Components",
            description:
                "Hundreds of components wey you fit use again and again, wey everybody fit use, each one get documentation and demo.",
        },
        examples: {
            heading: "Examples",
            description: "Seven complete, styled reference apps wey you fit clone and change.",
        },
    },
};

const yue: UiStrings = {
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
};

const tl: UiStrings = {
    skipLink: "Lumaktaw sa pangunahing nilalaman",
    nav: {
        label: "Pangunahin",
        home: "Home",
        components: "Mga Component",
        tutorials: "Mga Tutorial",
        examples: "Mga Halimbawa",
        skills: "Mga Kasanayan",
        help: "Tulong",
        about: "Tungkol",
        github: "GitHub",
    },
    footer: {
        license:
            "Libreng open source na software — BSD, MIT, Apache-2.0, OGL-UK-3.0, CC-BY-SA-4.0, GPL-2.0 o GPL-3.0.",
        trademark: "Ang Lily™ at Lily Design System™ ay mga trademark.",
        why: "Bakit Lily",
    },
    pickerLabels: {
        theme: "Tema",
        locale: "Wika",
        textSize: "Laki ng teksto",
        share: "Ibahagi",
        link: "Mga lugar",
        search: "Maghanap",
        searchInput: "Mga salitang hahanapin",
        searchSubmit: "Maghanap",
    },
    home: {
        heroTitle: "Gawing mas mahusay ang disenyo ng web.",
        heroTagline:
            "Ang Lily ay libre, open-source, at user-centered na design system na may daan-daang component, dose-dosenang tema, at lahat ng pangunahing framework.",
        frameworks: "Mga sinusuportahang framework",
        tutorials: {
            heading: "Mga Tutorial",
            description:
                "Matutunan ang Lily nang paunti-unti, sa anumang framework na ginagamit mo.",
        },
        components: {
            heading: "Mga Component",
            description:
                "Daan-daang magagamit muli at naa-access na component, bawat isa ay may dokumentasyon at demo.",
        },
        examples: {
            heading: "Mga Halimbawa",
            description:
                "Pitong kumpleto at may istilong reference na application na maaari mong i-clone at baguhin.",
        },
        styles: {
            heading: "Mga Estilo",
            description: "Mga prinsipyo, kulay, tipograpiya, icon, layout, at template ng pahina.",
        },
        compare: {
            heading: "Mga Paghahambing",
            description: "Paano nauugnay ang Lily sa iba pang design system, sinabi nang patas.",
        },
        accessibility: {
            heading: "Pagiging Accessible",
            description: "Ano ang na-verify, ano ang hindi, at paano mag-ulat ng problema.",
        },
    },
};

const kn: UiStrings = {
    skipLink: "ಮುಖ್ಯ ವಿಷಯಕ್ಕೆ ಹೋಗಿ",
    nav: {
        label: "ಮುಖ್ಯ",
        home: "ಮುಖಪುಟ",
        components: "ಘಟಕಗಳು",
        tutorials: "ಟ್ಯುಟೋರಿಯಲ್‌ಗಳು",
        examples: "ಉದಾಹರಣೆಗಳು",
        skills: "ಕೌಶಲ್ಯಗಳು",
        help: "ಸಹಾಯ",
        about: "ಕುರಿತು",
        github: "GitHub",
    },
    footer: {
        license:
            "ಉಚಿತ ಮುಕ್ತ ಮೂಲ ತಂತ್ರಾಂಶ — BSD, MIT, Apache-2.0, OGL-UK-3.0, CC-BY-SA-4.0, GPL-2.0 ಅಥವಾ GPL-3.0.",
        trademark: "Lily™ ಮತ್ತು Lily Design System™ ಟ್ರೇಡ್‌ಮಾರ್ಕ್‌ಗಳು.",
        why: "ಏಕೆ Lily",
    },
    pickerLabels: {
        theme: "ಥೀಮ್",
        locale: "ಭಾಷೆ",
        textSize: "ಪಠ್ಯದ ಗಾತ್ರ",
        share: "ಹಂಚಿಕೊಳ್ಳಿ",
        link: "ಸ್ಥಳಗಳು",
        search: "ಹುಡುಕಿ",
        searchInput: "ಹುಡುಕಾಟ ಪದಗಳು",
        searchSubmit: "ಹುಡುಕಿ",
    },
    home: {
        heroTitle: "ವೆಬ್ ವಿನ್ಯಾಸವನ್ನು ಉತ್ತಮವಾಗಿ ರೂಪಿಸಿ.",
        heroTagline:
            "Lily ನೂರಾರು ಘಟಕಗಳು, ಡಜನ್‌ಗಟ್ಟಲೆ ಥೀಮ್‌ಗಳು ಮತ್ತು ಎಲ್ಲಾ ಪ್ರಮುಖ ಫ್ರೇಮ್‌ವರ್ಕ್‌ಗಳನ್ನು ಹೊಂದಿರುವ ಉಚಿತ, ಮುಕ್ತ ಮೂಲ, ಬಳಕೆದಾರ-ಕೇಂದ್ರಿತ ವಿನ್ಯಾಸ ವ್ಯವಸ್ಥೆ.",
        frameworks: "ಬೆಂಬಲಿತ ಫ್ರೇಮ್‌ವರ್ಕ್‌ಗಳು",
        tutorials: {
            heading: "ಟ್ಯುಟೋರಿಯಲ್‌ಗಳು",
            description: "ನೀವು ಬಳಸುವ ಯಾವುದೇ ಫ್ರೇಮ್‌ವರ್ಕ್‌ನಲ್ಲಿ Lily ಅನ್ನು ಹಂತ ಹಂತವಾಗಿ ಕಲಿಯಿರಿ.",
        },
        components: {
            heading: "ಘಟಕಗಳು",
            description:
                "ನೂರಾರು ಮರುಬಳಕೆ ಮಾಡಬಹುದಾದ, ಪ್ರವೇಶಿಸಬಹುದಾದ ಘಟಕಗಳು, ಪ್ರತಿಯೊಂದೂ ದಾಖಲೆ ಮತ್ತು ಪ್ರದರ್ಶನದೊಂದಿಗೆ.",
        },
        examples: {
            heading: "ಉದಾಹರಣೆಗಳು",
            description:
                "ನೀವು ಕ್ಲೋನ್ ಮಾಡಿ ಹೊಂದಿಸಬಹುದಾದ ಏಳು ಸಂಪೂರ್ಣ, ಶೈಲೀಕೃತ ಉಲ್ಲೇಖ ಅಪ್ಲಿಕೇಶನ್‌ಗಳು.",
        },
        styles: {
            heading: "ಶೈಲಿಗಳು",
            description:
                "ತತ್ವಗಳು, ಬಣ್ಣಗಳು, ಮುದ್ರಣಕಲೆ, ಐಕಾನ್‌ಗಳು, ವಿನ್ಯಾಸಗಳು ಮತ್ತು ಪುಟ ಟೆಂಪ್ಲೇಟ್‌ಗಳು.",
        },
        compare: {
            heading: "ಹೋಲಿಕೆಗಳು",
            description:
                "Lily ಇತರ ವಿನ್ಯಾಸ ವ್ಯವಸ್ಥೆಗಳೊಂದಿಗೆ ಹೇಗೆ ಸಂಬಂಧಿಸಿದೆ, ನ್ಯಾಯಯುತವಾಗಿ ಹೇಳಲಾಗಿದೆ.",
        },
        accessibility: {
            heading: "ಪ್ರವೇಶಿಸುವಿಕೆ",
            description: "ಏನು ಪರಿಶೀಲಿಸಲಾಗಿದೆ, ಏನು ಇಲ್ಲ, ಮತ್ತು ಸಮಸ್ಯೆಯನ್ನು ಹೇಗೆ ವರದಿ ಮಾಡುವುದು.",
        },
    },
};

const nb: UiStrings = {
    skipLink: "Hopp til hovedinnholdet",
    nav: {
        label: "Hovednavigasjon",
        home: "Hjem",
        components: "Komponenter",
        tutorials: "Veiledninger",
        examples: "Eksempler",
        skills: "Ferdigheter",
        help: "Hjelp",
        about: "Om",
        github: "GitHub",
    },
    footer: {
        license:
            "Gratis åpen kildekode — BSD, MIT, Apache-2.0, OGL-UK-3.0, CC-BY-SA-4.0, GPL-2.0 eller GPL-3.0.",
        trademark: "Lily™ og Lily Design System™ er varemerker.",
        why: "Hvorfor Lily",
    },
    pickerLabels: {
        theme: "Tema",
        locale: "Språk",
        textSize: "Tekststørrelse",
        share: "Del",
        link: "Steder",
        search: "Søk",
        searchInput: "Søkeord",
        searchSubmit: "Søk",
    },
    home: {
        heroTitle: "Bygg nettdesign bedre.",
        heroTagline:
            "Lily er et gratis, åpen kildekode og brukersentrert designsystem med hundrevis av komponenter, dusinvis av temaer og alle de store rammeverkene.",
        frameworks: "Støttede rammeverk",
        tutorials: {
            heading: "Veiledninger",
            description: "Lær Lily steg for steg, i det rammeverket du bruker.",
        },
        components: {
            heading: "Komponenter",
            description:
                "Hundrevis av gjenbrukbare, tilgjengelige komponenter, hver med dokumentasjon og demo.",
        },
        examples: {
            heading: "Eksempler",
            description: "Syv komplette, stilede referanseapplikasjoner du kan klone og tilpasse.",
        },
        styles: {
            heading: "Stiler",
            description: "Prinsipper, farger, typografi, ikoner, oppsett og sidemaler.",
        },
        compare: {
            heading: "Sammenligninger",
            description: "Hvordan Lily forholder seg til andre designsystemer, rettferdig fortalt.",
        },
        accessibility: {
            heading: "Tilgjengelighet",
            description:
                "Hva som er verifisert, hva som ikke er det, og hvordan du melder et problem.",
        },
    },
};

const km: UiStrings = {
    skipLink: "រំលងទៅខ្លឹមសារចម្បង",
    nav: {
        label: "ចម្បង",
        home: "ទំព័រដើម",
        components: "សមាសភាគ",
        tutorials: "មេរៀន",
        examples: "ឧទាហរណ៍",
        skills: "ជំនាញ",
        help: "ជំនួយ",
        about: "អំពី",
        github: "GitHub",
    },
    footer: {
        license:
            "កម្មវិធីប្រភពបើកចំហឥតគិតថ្លៃ — BSD, MIT, Apache-2.0, OGL-UK-3.0, CC-BY-SA-4.0, GPL-2.0 ឬ GPL-3.0។",
        trademark: "Lily™ និង Lily Design System™ ជាពាណិជ្ជសញ្ញា។",
        why: "ហេតុអ្វីជ្រើសរើស Lily",
    },
    pickerLabels: {
        theme: "ស្បែក",
        locale: "ភាសា",
        textSize: "ទំហំអក្សរ",
        share: "ចែករំលែក",
        link: "កន្លែង",
        search: "ស្វែងរក",
        searchInput: "ពាក្យស្វែងរក",
        searchSubmit: "ស្វែងរក",
    },
    home: {
        heroTitle: "បង្កើតការរចនាគេហទំព័រឱ្យកាន់តែប្រសើរ។",
        heroTagline:
            "Lily ជាប្រព័ន្ធរចនាឥតគិតថ្លៃ ប្រភពបើកចំហ និងផ្តោតលើអ្នកប្រើ ដែលមានសមាសភាគរាប់រយ ស្បែករាប់សិប និងក្របខណ្ឌសំខាន់ៗទាំងអស់។",
        frameworks: "ក្របខណ្ឌដែលគាំទ្រ",
        tutorials: {
            heading: "មេរៀន",
            description: "រៀន Lily មួយជំហានម្តងៗ ក្នុងក្របខណ្ឌណាមួយដែលអ្នកប្រើ។",
        },
        components: {
            heading: "សមាសភាគ",
            description:
                "សមាសភាគរាប់រយដែលអាចប្រើឡើងវិញ និងអាចចូលប្រើបាន ដែលនីមួយៗមានឯកសារ និងការបង្ហាញ។",
        },
        examples: {
            heading: "ឧទាហរណ៍",
            description: "កម្មវិធីយោងពេញលេញប្រាំពីរដែលមានរចនាប័ទ្ម ដែលអ្នកអាចចម្លង និងកែសម្រួល។",
        },
    },
};

const lo: UiStrings = {
    skipLink: "ຂ້າມໄປຫາເນື້ອໃນຫຼັກ",
    nav: {
        label: "ຫຼັກ",
        home: "ໜ້າຫຼັກ",
        components: "ອົງປະກອບ",
        tutorials: "ບົດສອນ",
        examples: "ຕົວຢ່າງ",
        skills: "ທັກສະ",
        help: "ຊ່ວຍເຫຼືອ",
        about: "ກ່ຽວກັບ",
        github: "GitHub",
    },
    footer: {
        license:
            "ຊອບແວໂອເພນຊອດຟຣີ — BSD, MIT, Apache-2.0, OGL-UK-3.0, CC-BY-SA-4.0, GPL-2.0 ຫຼື GPL-3.0.",
        trademark: "Lily™ ແລະ Lily Design System™ ແມ່ນເຄື່ອງໝາຍການຄ້າ.",
        why: "ເປັນຫຍັງຕ້ອງ Lily",
    },
    pickerLabels: {
        theme: "ຮູບແບບສີສັນ",
        locale: "ພາສາ",
        textSize: "ຂະໜາດຕົວອັກສອນ",
        share: "ແບ່ງປັນ",
        link: "ສະຖານທີ່",
        search: "ຄົ້ນຫາ",
        searchInput: "ຄຳຄົ້ນຫາ",
        searchSubmit: "ຄົ້ນຫາ",
    },
    home: {
        heroTitle: "ສ້າງການອອກແບບເວັບໃຫ້ດີຂຶ້ນ.",
        heroTagline:
            "Lily ແມ່ນລະບົບການອອກແບບຟຣີ, ໂອເພນຊອດ ແລະເນັ້ນຜູ້ໃຊ້ເປັນສູນກາງ ທີ່ມີອົງປະກອບຫຼາຍຮ້ອຍອັນ, ຮູບແບບສີສັນຫຼາຍສິບແບບ ແລະເຟຣມເວີກຫຼັກທັງໝົດ.",
        frameworks: "ເຟຣມເວີກທີ່ຮອງຮັບ",
        tutorials: {
            heading: "ບົດສອນ",
            description: "ຮຽນຮູ້ Lily ເທື່ອລະຂັ້ນຕອນ ໃນເຟຣມເວີກໃດກໍໄດ້ທີ່ທ່ານໃຊ້.",
        },
        components: {
            heading: "ອົງປະກອບ",
            description:
                "ອົງປະກອບຫຼາຍຮ້ອຍອັນທີ່ນຳກັບມາໃຊ້ໃໝ່ໄດ້ ແລະເຂົ້າເຖິງໄດ້ງ່າຍ, ແຕ່ລະອັນມີເອກະສານ ແລະການສາທິດ.",
        },
        examples: {
            heading: "ຕົວຢ່າງ",
            description:
                "ແອັບອ້າງອີງທີ່ສົມບູນ ແລະມີຮູບແບບເຈັດອັນ ທີ່ທ່ານສາມາດ clone ແລະປັບແຕ່ງໄດ້.",
        },
    },
};

const wuu: UiStrings = {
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
};

const sco: UiStrings = {
    skipLink: "Skip tae the main content",
    nav: {
        label: "Main",
        home: "Hame",
        components: "Components",
        tutorials: "Tutorials",
        examples: "Examples",
        skills: "Skills",
        help: "Help",
        about: "Aboot",
        github: "GitHub",
    },
    footer: {
        license:
            "Free open source saftware — BSD, MIT, Apache-2.0, OGL-UK-3.0, CC-BY-SA-4.0, GPL-2.0 or GPL-3.0.",
        trademark: "Lily™ an Lily Design System™ are tredemairks.",
        why: "Why Lily",
    },
    pickerLabels: {
        theme: "Theme",
        locale: "Leid",
        textSize: "Text size",
        share: "Share",
        link: "Places",
        search: "Seek",
        searchInput: "Seek wirds",
        searchSubmit: "Seek",
    },
    home: {
        heroTitle: "Big wab design better.",
        heroTagline:
            "Lily is a free open-source uiser-centred design system wi hunders o components, dizzens o themes, an aw the major frameworks.",
        frameworks: "Supportit frameworks",
        tutorials: {
            heading: "Tutorials",
            description: "Lear Lily stap bi stap, in whitever framework ye uise.",
        },
        components: {
            heading: "Components",
            description:
                "Hunders o reuisable, accessible components, ilkane documentit an demonstratit.",
        },
        examples: {
            heading: "Examples",
            description: "Seiven complete, styled reference applications ye can clone an adjust.",
        },
    },
};

const kw: UiStrings = {
    skipLink: "Lemmel dhe'n dhrehevyans pennfenten",
    nav: {
        label: "Penn",
        home: "Tre",
        components: "Darnow",
        tutorials: "Dyskansow",
        examples: "Ensamplow",
        skills: "Skians",
        help: "Skoodhya",
        about: "A-dro dhe",
        github: "GitHub",
    },
    footer: {
        license:
            "Medhelweyth ygor-fenten rydh — BSD, MIT, Apache-2.0, OGL-UK-3.0, CC-BY-SA-4.0, GPL-2.0 po GPL-3.0.",
        trademark: "Lily™ ha Lily Design System™ yw nodhow-marghas.",
        why: "Prag Lily",
    },
    pickerLabels: {
        theme: "Tebel",
        locale: "Yeth",
        textSize: "Myns an skrif",
        share: "Rannans",
        link: "Plasow",
        search: "Whelas",
        searchInput: "Geryow whelas",
        searchSubmit: "Whelas",
    },
    home: {
        heroTitle: "Gwruwgh dyllans an gwiasva yn wella.",
        heroTagline:
            "Lily yw system dyllans rydh, ygor-fenten ha kresennys war an devnydhyer gans cans darnow, lies tebel ha pub framwyth meur.",
        frameworks: "Framwyth skoodhys",
        tutorials: {
            heading: "Dyskansow",
            description: "Dyskwgh Lily gradh ha gradh, y'n framwyth a wrewgh devnydh anodho.",
        },
        components: {
            heading: "Darnow",
            description:
                "Cansow a darnow a yll bos devnydhys arta ha hedhesys, pub onan gans dhogynnans ha displetyans.",
        },
        examples: {
            heading: "Ensamplow",
            description: "Seyth appys kompletys ha stylys a yll bos klonys ha chanjys.",
        },
    },
};

const UI: Record<string, UiStrings> = {
    "ar-001": ar,
    "bg-001": bg,
    "bg-bg": bg,
    "bh-001": bh,
    "bn-001": bn,
    "cs-001": cs,
    "cs-cz": cs,
    "cy-001": cy,
    "cy-gb": cy,
    "da-001": da,
    "da-dk": da,
    "de-001": de,
    "de-at": de,
    "de-de": de,
    "el-001": el,
    "el-cy": el,
    "el-gr": el,
    "en-001": en,
    "en-gb": enGb,
    "en-gb-oxendict": enGbOxendict,
    "en-us": enUs,
    "es-001": es,
    "es-es": es,
    "et-001": et,
    "et-ee": et,
    "eu-001": eu,
    "eu-es": eu,
    "fa-001": fa,
    "fi-001": fi,
    "fi-fi": fi,
    "fr-001": fr,
    "fr-be": fr,
    "fr-fr": fr,
    "ga-001": ga,
    "ga-ie": ga,
    "gd-001": gd,
    "gd-gb": gd,
    "gu-001": gu,
    "ha-001": ha,
    "he-001": he,
    "hi-001": hi,
    "hi-in": hi,
    "hr-001": hr,
    "hr-hr": hr,
    "hu-001": hu,
    "hu-hu": hu,
    "id-001": id,
    "id-id": id,
    "is-001": is,
    "is-is": is,
    "it-001": it,
    "it-it": it,
    "ja-001": ja,
    "ja-jp": ja,
    "jv-001": jv,
    "km-001": km,
    "km-kh": km,
    "kn-001": kn,
    "ko-001": ko,
    "ko-kr": ko,
    "kw-001": kw,
    "kw-gb": kw,
    "lb-001": lb,
    "lb-lu": lb,
    "lo-001": lo,
    "lo-la": lo,
    "lt-001": lt,
    "lt-lt": lt,
    "lv-001": lv,
    "lv-lv": lv,
    "mr-001": mr,
    "ms-001": ms,
    "mt-001": mt,
    "mt-mt": mt,
    "nb-001": nb,
    "nb-no": nb,
    "nl-001": nl,
    "nl-nl": nl,
    "pa-001": pa,
    "pcm-001": pcm,
    "pl-001": pl,
    "pl-pl": pl,
    "pt-001": pt,
    "pt-pt": pt,
    "ro-001": ro,
    "ro-ro": ro,
    "ru-001": ru,
    "sco-gb": sco,
    "sk-001": sk,
    "sk-sk": sk,
    "sl-001": sl,
    "sl-si": sl,
    "sv-001": sv,
    "sv-se": sv,
    "sw-001": sw,
    "sw-tz": sw,
    "ta-001": ta,
    "te-001": te,
    "th-001": th,
    "th-th": th,
    "tl-001": tl,
    "tr-001": tr,
    "tr-tr": tr,
    "uk-001": uk,
    "ur-001": ur,
    "vi-001": vi,
    "vi-vn": vi,
    "wuu-001": wuu,
    "yue-001": yue,
    "zh-001": zh,
    "zh-cn": zh,
    "zh-th": zh,
    "hi-np": hi,
    "cy-ar": cy,
    "ar-eg": ar,
    "ar-dz": ar,
    "es-mx": es,
    "fr-ca": fr,
    "ru-ru": ru,
    "ru-by": ru,
    "bn-bd": bn,
    "bn-in": bn,
    "id-my": id,
    "pt-br": pt,
};

/** Resolve a locale's UI chrome strings, falling back to the default locale. */
export function ui(locale: string): UiStrings {
    return UI[locale] ?? UI[DEFAULT_LOCALE];
}

/** The six tiles after the home page hero, in order (spec/homepage). */
export const HOME_TILES = [
    "tutorials",
    "components",
    "examples",
    "styles",
    "compare",
    "accessibility",
] as const;
export type HomeTile = (typeof HOME_TILES)[number];

/**
 * A tile's words in a language, or the English words when that language has none for it: never blank, never a key.
 */
export function homeTile(locale: string, tile: HomeTile): { heading: string; description: string } {
    return ui(locale).home[tile] ?? UI[DEFAULT_LOCALE].home[tile]!;
}
