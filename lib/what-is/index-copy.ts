import type { WhatIsLocale } from "@/lib/what-is/locales";

type IndexCopy = {
  button: string;
  paragraphs: readonly [string, string];
  faqHeading: string;
  faqs: readonly { question: string; answer: string }[];
};

export const WHAT_IS_INDEX_COPY: Record<WhatIsLocale, IndexCopy> = {
  ko: {
    button: "읽어보기",
    paragraphs: [
      "개발을 배우다 보면 오픈소스는 무엇인지, GitHub는 왜 필요한지처럼 익숙하지만 선뜻 설명하기 어려운 질문을 자주 만나게 됩니다. 검색 결과와 용어는 많지만, 개념이 등장한 이유와 실제로 어떻게 쓰이는지까지 한 번에 이해하기는 쉽지 않습니다.",
      "What Is는 사람들이 한 번쯤 궁금해했던 기술 주제를 읽기 쉽게 풀어낸 페이지입니다. 한 주제의 뜻부터 배경, 작동 방식, 활용 사례와 한계까지 차근차근 살펴보며, 다음 문서와 대화를 더 잘 이해할 수 있는 출발점을 만듭니다.",
    ],
    faqHeading: "자주 묻는 질문(FAQ)",
    faqs: [
      { question: "What Is는 어떤 페이지인가요?", answer: "What Is는 오픈소스, GitHub처럼 한 번쯤 궁금해했던 기술 주제를 처음부터 차근차근 설명하는 읽기 중심 페이지입니다. 개념의 뜻뿐 아니라 등장한 배경, 작동 방식, 활용 사례와 한계까지 함께 정리합니다." },
      { question: "개발을 처음 시작한 사람도 읽을 수 있나요?", answer: "네. 특정 기술을 이미 사용해 본 사람만을 전제로 하지 않습니다. 낯선 용어는 먼저 맥락과 함께 설명하고, 개념 사이의 관계를 따라갈 수 있도록 글의 흐름을 구성합니다." },
      { question: "What Is 글을 읽으면 무엇을 알 수 있나요?", answer: "하나의 기술이 무엇인지뿐 아니라 왜 등장했는지, 실제로 어디에 쓰이는지, 비슷한 개념과 무엇이 다른지, 사용할 때 무엇을 주의해야 하는지를 한 글 안에서 파악할 수 있습니다." },
      { question: "공식 문서나 원문을 대신하는 자료인가요?", answer: "아닙니다. What Is는 복잡한 주제를 이해하기 위한 출발점입니다. 실제 도입, 설정, 라이선스·보안 판단처럼 최신성과 정확한 조건이 중요한 일은 반드시 해당 기술의 공식 문서와 원문을 함께 확인해야 합니다." },
      { question: "새로운 주제는 계속 추가되나요?", answer: "네. 사람들이 자주 검색하거나 실무와 학습 과정에서 반복해서 궁금해하는 주제를 중심으로 새로운 설명 글을 추가합니다." },
    ],
  },
  en: {
    button: "Start reading",
    paragraphs: [
      "When learning development, familiar questions such as what open source is or why GitHub matters can be surprisingly hard to explain. Search results define the terms, but rarely connect why a concept emerged with how it is used in practice.",
      "What Is turns widely searched technology topics into approachable guides. Each article walks through meaning, background, operation, real uses, and limitations so you can understand the documentation and conversations that follow.",
    ],
    faqHeading: "Frequently asked questions (FAQ)",
    faqs: [
      { question: "What kind of page is What Is?", answer: "What Is is a reading-focused collection that explains technology topics from the beginning, including their background, operation, uses, and limitations." },
      { question: "Can beginners read these guides?", answer: "Yes. The guides assume no prior use of a technology. Unfamiliar terms are introduced in context and the ideas are connected in a clear sequence." },
      { question: "What will I learn from an article?", answer: "You can learn what a technology is, why it appeared, where it is used, how it differs from related ideas, and what to consider before using it." },
      { question: "Do these guides replace official documentation?", answer: "No. What Is is a starting point. Always consult current official documentation for implementation, configuration, licensing, security, and other decisions that depend on exact conditions." },
      { question: "Will new topics be added?", answer: "Yes. New explanations are added around topics people frequently search for or repeatedly encounter while learning and working." },
    ],
  },
  de: {
    button: "Jetzt lesen",
    paragraphs: [
      "Beim Einstieg in die Entwicklung begegnen uns vertraute, aber schwer erklärbare Fragen: Was ist Open Source und wozu braucht man GitHub? Viele Suchergebnisse nennen Begriffe, verbinden jedoch selten ihre Entstehung mit der praktischen Nutzung.",
      "What Is erklärt häufig gesuchte Technologiethemen verständlich. Jeder Beitrag führt von Bedeutung und Hintergrund über die Funktionsweise bis zu Anwendungen und Grenzen.",
    ],
    faqHeading: "Häufig gestellte Fragen (FAQ)",
    faqs: [
      { question: "Was ist What Is?", answer: "What Is ist eine lesefreundliche Sammlung, die Technologiethemen von Grund auf erklärt und dabei Hintergrund, Funktionsweise, Anwendungen und Grenzen einbezieht." },
      { question: "Sind die Beiträge für Einsteiger geeignet?", answer: "Ja. Vorkenntnisse werden nicht vorausgesetzt. Unbekannte Begriffe werden im Zusammenhang erklärt und nachvollziehbar miteinander verbunden." },
      { question: "Was lerne ich in einem Beitrag?", answer: "Sie erfahren, was eine Technologie ist, warum sie entstand, wo sie eingesetzt wird, wie sie sich von ähnlichen Konzepten unterscheidet und was zu beachten ist." },
      { question: "Ersetzen die Beiträge die offizielle Dokumentation?", answer: "Nein. What Is ist ein Einstieg. Für Implementierung, Konfiguration, Lizenzen und Sicherheit sollten Sie stets die aktuelle offizielle Dokumentation prüfen." },
      { question: "Kommen neue Themen hinzu?", answer: "Ja. Wir ergänzen regelmäßig Themen, nach denen häufig gesucht wird oder die in Lernen und Praxis wiederholt Fragen aufwerfen." },
    ],
  },
  ja: {
    button: "読んでみる",
    paragraphs: [
      "開発を学んでいると、オープンソースとは何か、なぜGitHubが必要なのかなど、身近でも説明しにくい疑問に出会います。検索結果に用語は多くても、誕生した理由と実際の使われ方を一度に理解するのは簡単ではありません。",
      "What Isは、よく検索される技術テーマを読みやすく解説するページです。意味や背景から仕組み、活用例、限界まで順にたどり、次に読む文書や会話を理解するための土台をつくります。",
    ],
    faqHeading: "よくある質問（FAQ）",
    faqs: [
      { question: "What Isはどのようなページですか？", answer: "オープンソースやGitHubなどの技術テーマを基礎から説明し、背景、仕組み、活用例、限界まで整理した読み物です。" },
      { question: "開発初心者でも読めますか？", answer: "はい。利用経験を前提にせず、初めて出会う用語を文脈とともに説明し、概念同士の関係を追える構成にしています。" },
      { question: "記事から何が分かりますか？", answer: "技術の定義だけでなく、登場した理由、実際の用途、似た概念との違い、利用時の注意点まで一つの記事で確認できます。" },
      { question: "公式ドキュメントの代わりになりますか？", answer: "いいえ。What Isは理解の出発点です。導入、設定、ライセンス、セキュリティなど正確な条件が重要な判断では、必ず最新の公式文書も確認してください。" },
      { question: "新しいテーマは追加されますか？", answer: "はい。よく検索されるテーマや、学習・実務で繰り返し疑問になるテーマを中心に追加します。" },
    ],
  },
  fr: {
    button: "Commencer la lecture",
    paragraphs: [
      "En apprenant le développement, on rencontre des questions familières mais difficiles à expliquer : qu’est-ce que l’open source et pourquoi GitHub est-il utile ? Les résultats de recherche donnent des définitions sans toujours relier l’origine du concept à son usage réel.",
      "What Is transforme les sujets technologiques souvent recherchés en guides accessibles. Chaque article présente le sens, le contexte, le fonctionnement, les usages et les limites pour faciliter la lecture des documents suivants.",
    ],
    faqHeading: "Questions fréquentes (FAQ)",
    faqs: [
      { question: "Quel type de page est What Is ?", answer: "What Is est une collection qui explique les sujets technologiques depuis leurs bases, avec leur contexte, leur fonctionnement, leurs usages et leurs limites." },
      { question: "Les débutants peuvent-ils lire ces guides ?", answer: "Oui. Aucune expérience préalable n’est supposée. Les termes nouveaux sont expliqués dans leur contexte et les idées sont reliées progressivement." },
      { question: "Que vais-je apprendre dans un article ?", answer: "Vous découvrirez ce qu’est une technologie, pourquoi elle est apparue, où elle est utilisée, ce qui la distingue de notions proches et les précautions à prendre." },
      { question: "Ces guides remplacent-ils la documentation officielle ?", answer: "Non. What Is est un point de départ. Consultez toujours la documentation officielle à jour pour l’implémentation, la configuration, les licences et la sécurité." },
      { question: "De nouveaux sujets seront-ils ajoutés ?", answer: "Oui. Nous ajoutons les sujets fréquemment recherchés ou rencontrés pendant l’apprentissage et le travail." },
    ],
  },
  es: {
    button: "Empezar a leer",
    paragraphs: [
      "Al aprender desarrollo aparecen preguntas conocidas pero difíciles de explicar: qué es el código abierto o por qué hace falta GitHub. Los resultados de búsqueda ofrecen términos, aunque no siempre conectan el origen de un concepto con su uso práctico.",
      "What Is convierte temas tecnológicos muy buscados en guías fáciles de seguir. Cada artículo recorre su significado, contexto, funcionamiento, usos reales y limitaciones para ayudarte a comprender lo que leas después.",
    ],
    faqHeading: "Preguntas frecuentes (FAQ)",
    faqs: [
      { question: "¿Qué tipo de página es What Is?", answer: "What Is es una colección que explica temas tecnológicos desde el principio e incluye su contexto, funcionamiento, usos y limitaciones." },
      { question: "¿Las guías son aptas para principiantes?", answer: "Sí. No presuponen experiencia previa. Los términos nuevos se explican en contexto y las ideas se conectan de forma progresiva." },
      { question: "¿Qué aprenderé en un artículo?", answer: "Aprenderás qué es una tecnología, por qué surgió, dónde se usa, cómo se diferencia de conceptos similares y qué debes tener en cuenta al utilizarla." },
      { question: "¿Sustituyen a la documentación oficial?", answer: "No. What Is es un punto de partida. Consulta siempre la documentación oficial actual para implementar, configurar o tomar decisiones sobre licencias y seguridad." },
      { question: "¿Se añadirán nuevos temas?", answer: "Sí. Añadimos explicaciones sobre temas muy buscados o que aparecen repetidamente durante el aprendizaje y el trabajo." },
    ],
  },
  nl: {
    button: "Begin met lezen",
    paragraphs: [
      "Tijdens het leren ontwikkelen kom je bekende maar lastig uit te leggen vragen tegen: wat is open source en waarom is GitHub nodig? Zoekresultaten geven definities, maar verbinden het ontstaan van een begrip niet altijd met het praktische gebruik.",
      "What Is maakt veelgezochte technologische onderwerpen begrijpelijk. Elk artikel behandelt betekenis, achtergrond, werking, toepassingen en beperkingen als basis voor verdere documentatie en gesprekken.",
    ],
    faqHeading: "Veelgestelde vragen (FAQ)",
    faqs: [
      { question: "Wat voor pagina is What Is?", answer: "What Is is een verzameling die technologische onderwerpen vanaf de basis uitlegt, inclusief achtergrond, werking, toepassingen en beperkingen." },
      { question: "Kunnen beginners deze artikelen lezen?", answer: "Ja. Ervaring met de technologie is niet vereist. Nieuwe termen worden in context uitgelegd en de verbanden worden stap voor stap opgebouwd." },
      { question: "Wat leer ik uit een artikel?", answer: "Je leert wat een technologie is, waarom ze ontstond, waar ze wordt gebruikt, hoe ze verschilt van verwante begrippen en waarop je moet letten." },
      { question: "Vervangen deze artikelen officiële documentatie?", answer: "Nee. What Is is een startpunt. Raadpleeg voor implementatie, configuratie, licenties en beveiliging altijd de actuele officiële documentatie." },
      { question: "Worden nieuwe onderwerpen toegevoegd?", answer: "Ja. We voegen onderwerpen toe waar vaak naar wordt gezocht of die tijdens leren en werken regelmatig vragen oproepen." },
    ],
  },
  "pt-br": {
    button: "Começar a ler",
    paragraphs: [
      "Ao aprender desenvolvimento, surgem perguntas familiares, mas difíceis de explicar: o que é código aberto e por que o GitHub é necessário? Os resultados de busca trazem termos, porém nem sempre ligam a origem de um conceito ao uso prático.",
      "What Is transforma temas de tecnologia muito pesquisados em guias acessíveis. Cada artigo percorre significado, contexto, funcionamento, aplicações e limitações para facilitar a compreensão do que vem depois.",
    ],
    faqHeading: "Perguntas frequentes (FAQ)",
    faqs: [
      { question: "Que tipo de página é What Is?", answer: "What Is é uma coleção que explica temas de tecnologia desde o início, incluindo contexto, funcionamento, aplicações e limitações." },
      { question: "Iniciantes podem ler os guias?", answer: "Sim. Não é necessário ter usado a tecnologia. Termos novos são apresentados em contexto e as ideias são conectadas passo a passo." },
      { question: "O que vou aprender em um artigo?", answer: "Você aprende o que é uma tecnologia, por que surgiu, onde é usada, como difere de conceitos parecidos e o que considerar antes de utilizá-la." },
      { question: "Os guias substituem a documentação oficial?", answer: "Não. What Is é um ponto de partida. Consulte sempre a documentação oficial atual para implementação, configuração, licenças e segurança." },
      { question: "Novos temas serão adicionados?", answer: "Sim. Adicionamos explicações sobre temas muito pesquisados ou recorrentes no aprendizado e no trabalho." },
    ],
  },
  it: {
    button: "Inizia a leggere",
    paragraphs: [
      "Imparando lo sviluppo si incontrano domande familiari ma difficili da spiegare: che cos’è l’open source e perché serve GitHub? I risultati di ricerca offrono termini, ma non sempre collegano l’origine di un concetto al suo uso pratico.",
      "What Is trasforma gli argomenti tecnologici più cercati in guide accessibili. Ogni articolo presenta significato, contesto, funzionamento, applicazioni e limiti per aiutarti a comprendere la documentazione successiva.",
    ],
    faqHeading: "Domande frequenti (FAQ)",
    faqs: [
      { question: "Che tipo di pagina è What Is?", answer: "What Is è una raccolta che spiega i temi tecnologici dalle basi, includendo contesto, funzionamento, applicazioni e limiti." },
      { question: "Le guide sono adatte ai principianti?", answer: "Sì. Non richiedono esperienza precedente. I termini nuovi vengono spiegati nel contesto e i concetti sono collegati in modo graduale." },
      { question: "Cosa imparerò da un articolo?", answer: "Scoprirai che cos’è una tecnologia, perché è nata, dove viene usata, come differisce da concetti simili e cosa valutare prima di adottarla." },
      { question: "Le guide sostituiscono la documentazione ufficiale?", answer: "No. What Is è un punto di partenza. Per implementazione, configurazione, licenze e sicurezza consulta sempre la documentazione ufficiale aggiornata." },
      { question: "Verranno aggiunti nuovi argomenti?", answer: "Sì. Aggiungiamo temi cercati di frequente o che generano domande ricorrenti durante lo studio e il lavoro." },
    ],
  },
  pl: {
    button: "Zacznij czytać",
    paragraphs: [
      "Podczas nauki programowania pojawiają się znane, lecz trudne do wyjaśnienia pytania: czym jest open source i po co używa się GitHuba? Wyniki wyszukiwania podają definicje, ale rzadko łączą genezę pojęcia z praktycznym zastosowaniem.",
      "What Is zmienia często wyszukiwane tematy technologiczne w przystępne przewodniki. Każdy artykuł omawia znaczenie, tło, działanie, zastosowania i ograniczenia, ułatwiając dalszą lekturę dokumentacji.",
    ],
    faqHeading: "Najczęściej zadawane pytania (FAQ)",
    faqs: [
      { question: "Czym jest strona What Is?", answer: "What Is to kolekcja artykułów wyjaśniających tematy technologiczne od podstaw, wraz z ich tłem, działaniem, zastosowaniami i ograniczeniami." },
      { question: "Czy artykuły są odpowiednie dla początkujących?", answer: "Tak. Nie wymagają wcześniejszego korzystania z danej technologii. Nowe terminy są objaśniane w kontekście, a zależności przedstawiane krok po kroku." },
      { question: "Czego dowiem się z artykułu?", answer: "Dowiesz się, czym jest technologia, dlaczego powstała, gdzie się jej używa, czym różni się od podobnych koncepcji i na co zwrócić uwagę." },
      { question: "Czy artykuły zastępują oficjalną dokumentację?", answer: "Nie. What Is jest punktem wyjścia. Przy wdrażaniu, konfiguracji oraz decyzjach dotyczących licencji i bezpieczeństwa zawsze sprawdzaj aktualną dokumentację oficjalną." },
      { question: "Czy pojawią się nowe tematy?", answer: "Tak. Dodajemy tematy często wyszukiwane lub regularnie pojawiające się podczas nauki i pracy." },
    ],
  },
  "zh-tw": {
    button: "開始閱讀",
    paragraphs: [
      "學習開發時，經常會遇到看似熟悉卻不容易說明的問題，例如什麼是開放原始碼、為什麼需要 GitHub。搜尋結果雖然提供許多術語，卻未必能一次連結概念的起源與實際用途。",
      "What Is 將常見的技術搜尋主題整理成容易閱讀的指南。每篇文章依序說明定義、背景、運作方式、應用與限制，讓你更容易理解後續文件與討論。",
    ],
    faqHeading: "常見問題（FAQ）",
    faqs: [
      { question: "What Is 是什麼樣的頁面？", answer: "What Is 是以閱讀為主的技術文章集合，從基礎開始說明主題，並整理其背景、運作方式、應用與限制。" },
      { question: "初學者也能閱讀嗎？", answer: "可以。文章不預設讀者曾使用相關技術，會先在脈絡中解釋陌生術語，再逐步連結各個概念。" },
      { question: "閱讀文章能了解什麼？", answer: "你可以了解技術的定義、出現原因、實際用途、與相似概念的差異，以及使用時應注意的事項。" },
      { question: "文章可以取代官方文件嗎？", answer: "不可以。What Is 是理解主題的起點。實作、設定、授權與安全等需要精確條件的決策，仍應查閱最新官方文件。" },
      { question: "會持續新增主題嗎？", answer: "會。我們會持續加入常被搜尋，以及在學習與工作中反覆出現的技術主題。" },
    ],
  },
};
