import type { Source } from '@/lib/types'

/**
 * База научных и справочных источников.
 *
 * Правило проекта: в поле `note` честно указано, что именно было проверено.
 * Если полный текст был недоступен, это сказано прямо — утверждения курса
 * опираются только на то, что удалось подтвердить (аннотации, оглавления,
 * выходные данные, цитируемые в других работах примеры).
 */
export const sources: Source[] = [
  {
    id: 'grenoble-kantarovich-2022',
    title:
      'Reconstructing Non-Standard Languages: A socially-anchored approach',
    authors: 'Lenore A. Grenoble, Jessica Kantarovich',
    year: '2022',
    kind: 'monograph',
    reliability: 'academic',
    publication:
      'Amsterdam: John Benjamins (IMPACT: Studies in Language, Culture and Society, 52), xv + 354 p.',
    url: 'https://benjamins.com/catalog/impact.52',
    confirms: [
      'Одесский русский — самый известный и часто цитируемый нестандартный вариант русского языка',
      'Как живая повседневная речь он в основном исчез к ~1970 году; сохраняется прежде всего в текстах одесских авторов начала XX века',
      'Глава 4 «Language contact and Odessan Russian» (с. 105–178), раздел 4.6.8 «Syntax and the Yiddish substrate effect»',
      'Метод «социально заякоренной» реконструкции: опора на социальную историю, тексты и полевую работу (в т. ч. с одесситами на Брайтон-Бич)',
    ],
    note: 'Проверены выходные данные, оглавление, предисловие и аннотация главы 4. Полный текст главы в ходе подготовки курса был недоступен, поэтому конкретные примеры из неё мы не цитируем.',
  },
  {
    id: 'kantarovich-grenoble-2017',
    title: 'Reconstructing sociolinguistic variation',
    authors: 'Jessica Kantarovich, Lenore A. Grenoble',
    year: '2017',
    kind: 'proceedings',
    reliability: 'academic',
    publication: 'Proceedings of the Linguistic Society of America, vol. 2',
    url: 'https://journals.linguisticsociety.org/proceedings/index.php/PLSA/article/view/4080',
    confirms: [
      'Одесский русский описан как исчезающий (moribund) вариант',
      'Субстратное влияние идиша, украинского и польского',
    ],
    note: 'Проверена аннотация.',
  },
  {
    id: 'jhsl-review-2023',
    title:
      'Рецензия на: Grenoble & Kantarovich, Reconstructing Non-Standard Languages',
    authors: 'Journal of Historical Sociolinguistics (рецензия)',
    year: '2023',
    kind: 'review',
    reliability: 'academic',
    url: 'https://www.degruyterbrill.com/document/doi/10.1515/jhsl-2023-0029/html',
    confirms: [
      'Одесский русский возник как еврейский этнолект; особенно важен идишский субстрат',
    ],
    note: 'Проверен фрагмент рецензии, доступный в поисковой выдаче.',
  },
  {
    id: 'verschik-2007',
    title: 'Jewish Russian and the field of ethnolect study',
    authors: 'Anna Verschik',
    year: '2007',
    kind: 'article',
    reliability: 'academic',
    publication: 'Language in Society, 36(2), 213–232',
    url: 'https://www.cambridge.org/core/journals/language-in-society/article/abs/jewish-russian-and-the-field-of-ethnolect-study/0FBBC73AAD3B0C7045F11A57C1BF2420',
    confirms: [
      'Еврейский русский — кластер «постидишских» вариантов русского языка, внутригрупповой регистр ашкеназских евреев',
      'Возник во второй половине XIX века в результате языкового сдвига с идиша на русский',
      'Различия между вариантами объясняются разной степенью копирования из идиша',
      'Частица «таки»: дистрибуция в идише и русском различается; усиленное «таки да» связывается с идишским take jo',
    ],
    note: 'Проверены аннотация и фрагменты статьи; полный текст в ходе подготовки был недоступен.',
  },
  {
    id: 'verschik-jlp',
    title: 'Jewish Russian (статья в справочнике еврейских языков)',
    authors: 'Anna Verschik',
    year: 'б. г.',
    kind: 'encyclopedia',
    reliability: 'academic',
    publication: 'Jewish Language Project',
    url: 'https://www.jewishlanguages.org/jewish-russian',
    confirms: [
      'Варианты еврейского русского — от почти стандартного до форм с большим числом идишских черт, прежде всего в морфосинтаксисе, но также в лексике, прагматике и просодии',
      'Высказывание без единого идишского слова может нести идишское влияние в порядке слов и значении',
      'Частица «таки» (< идиш take < укр. таки) — лучший пример идишского влияния; значение «всё же; действительно; да»',
      'Некоторые кальки из идиша вошли в общую разговорную русскую речь; носители часто не знают их происхождения',
    ],
    note: 'Содержание проверено по фрагментам, приведённым в поисковой выдаче.',
  },
  {
    id: 'madariaga-romanova-2022',
    title:
      'Simplifying grammatical gender in inflectional languages: Odessa Russian and beyond',
    authors: 'Nerea Madariaga Pisano, Olga Romanova',
    year: '2022',
    kind: 'article',
    reliability: 'academic',
    publication: 'Zeitschrift für Slawistik, 67(2), 244–277',
    url: 'https://addi.ehu.es/handle/10810/66467',
    confirms: [
      'В одесском русском наблюдается вариативность в назначении и согласовании грамматического рода',
      'Изменения выходят за рамки субстратного влияния: часть одесских форм показывает частичную утрату родовых признаков, сходную с пиджинами и «эритажными» языками',
      'Одесский русский описан как «слегка упрощённый» в результате неродного усвоения',
    ],
    note: 'Проверены аннотация и метаданные (открытый репозиторий Университета Страны Басков). Конкретные примеры из статьи в курсе не приводятся.',
  },
  {
    id: 'csp-2025',
    title:
      'The Russian language of Odesa: simplification and reduction of grammatical complexity',
    authors: 'авторы указаны на странице публикации',
    year: '2025',
    kind: 'article',
    reliability: 'academic',
    publication: 'Canadian Slavonic Papers, 67(3), 322–348',
    url: 'https://www.tandfonline.com/doi/full/10.1080/00085006.2025.2544378',
    confirms: [
      'Морфосинтаксические черты одесского русского не случайны и не объясняются «плохим знанием» русского: они отражают общее упрощение грамматической сложности',
      'Предложные инфинитивные обороты — продуктивный способ подчинения',
    ],
    note: 'Проверены аннотация и выходные данные; авторов в доступных фрагментах подтвердить не удалось, поэтому мы их не называем.',
  },
  {
    id: 'scibior-2019',
    title:
      '«Я имею вам сказать пару слов». Об идишизмах в «Одесских рассказах» Исаака Бабеля и польском переводе',
    authors: 'Agnieszka Ścibior',
    year: '2019',
    kind: 'article',
    reliability: 'academic',
    publication:
      'Studia Litteraria Universitatis Iagellonicae Cracoviensis, 14(2), 111–121. DOI 10.4467/20843933ST.19.011.10315',
    url: 'https://ceeol.com/search/article-detail?id=790439',
    confirms: [
      'Отклонения от нормы литературного русского в синтаксисе и словоизменении в речи еврейских персонажей Бабеля объясняются интерференцией идиша',
      'Разобраны «Король», «Как это делалось в Одессе», «Отец», «Любка Казак»',
      'В польском переводе «ошибки» сохранены, но не вызывают ассоциаций с еврейской культурой',
    ],
    note: 'Проверены аннотация и выходные данные.',
  },
  {
    id: 'bressan-2025',
    title:
      'Translating a Non-Standard Variety of Russian Into Italian: The Case of the Odesan Language',
    authors: 'Francesco Bressan',
    year: '2025',
    kind: 'article',
    reliability: 'academic',
    publication: 'Translation Studies: Theory and Practice, 5(1(9)), 27–43',
    url: 'https://journals.ysu.am/index.php/transl-stud/article/view/11350',
    confirms: [
      'Вместо «о/об» + предложный падеж часто употребляется «за» + винительный: «Беня знает за облаву»; параллель — украинское «знає за тебе»',
      'Конструкции с «иметь» могут восходить к идишу при поддержке украинского; в идише конструкция «иметь + инфинитив» грамматична',
      'Кальки из идиша особенно заметны на синтаксическом уровне',
      'Трудно установить, идиш или украинский вызывает ту или иную одесскую черту',
      'Основные отклонения — в управлении и употреблении предлогов',
    ],
    note: 'Проверены аннотация и фрагменты текста, приведённые в поисковой выдаче.',
  },
  {
    id: 'stepanov-2019',
    title:
      'Some remarks on lingual and extra-lingual peculiarities of Odessa urban speech',
    authors: 'Е. Н. Степанов',
    year: '2019',
    kind: 'article',
    reliability: 'academic',
    publication:
      'Мова (Одесский национальный университет им. И. И. Мечникова), № 31',
    url: 'https://dspace.onu.edu.ua/bitstreams/632e78b7-f3f0-42e8-a2ef-8d1ca77722f8/download',
    confirms: [
      'Одесские «шибболеты» из украинского, идиша и других языков',
      'Лексические, фразеологические и грамматические заимствования особенно устойчивы в городском просторечии',
    ],
    note: 'Проверена аннотация.',
  },
  {
    id: 'slavica-helsingiensia-40',
    title:
      'Статья об одесском языке в сборнике «Slavica Helsingiensia 40: Instrumentarium of Linguistics»',
    authors: 'сборник Хельсинкского университета',
    year: '2010',
    kind: 'chapter',
    reliability: 'academic',
    url: 'https://blogs.helsinki.fi/slavica-helsingiensia/files/2019/11/19-sh40.pdf',
    confirms: [
      'Пример «Я имею кое-что сказать!» — конструкция с «иметь» трактуется как калька',
      'Пример «Шо вы кричите, мама»; одесское произношение описывается как более мягкое «шё», а «шо» — характерно прежде всего для украиноязычных',
    ],
    note: 'Проверены фрагменты, процитированные в поисковой выдаче; автора статьи в этих фрагментах подтвердить не удалось.',
  },
  {
    id: 'briker-1994',
    title: "The Underworld of Benia Krik and I. Babel's Odessa Stories",
    authors: 'Boris Briker',
    year: '1994',
    kind: 'article',
    reliability: 'academic',
    publication: 'Canadian Slavonic Papers, 36(1–2)',
    confirms: [
      'Литературоведческий анализ мира Бени Крика и его исторических прототипов',
    ],
    note: 'Указан как ориентир для литературного контекста; содержание статьи в курсе не пересказывается.',
  },
  {
    id: 'freidin-1990',
    title: 'Isaac Babel',
    authors: 'Gregory Freidin',
    year: '1990',
    kind: 'chapter',
    reliability: 'academic',
    publication:
      'European Writers: The Twentieth Century. New York: Scribner’s',
    url: 'https://web.stanford.edu/~gfreidin/Publications/babel/Babel_Scribners_Freidin1990.pdf',
    confirms: ['Биографический и литературный контекст творчества Бабеля'],
  },
  {
    id: 'babel-odessa-stories',
    title: 'Одесские рассказы',
    authors: 'Исаак Бабель',
    year: '1921–1924 (журнальные публикации), отдельное издание 1931',
    kind: 'literary',
    reliability: 'primary',
    url: 'https://en.wikipedia.org/wiki/Odessa_Stories',
    confirms: [
      'Первичный литературный материал: «Король», «Как это делалось в Одессе», «Отец», «Любка Казак» и др.',
    ],
    note: 'В курсе используются только короткие цитаты для анализа. Рекомендуемое издание: Бабель И. Собрание сочинений (любое академическое издание; сверяйте текст по нему).',
  },
  {
    id: 'zhvanetsky',
    title: 'Миниатюры и монологи',
    authors: 'Михаил Жванецкий',
    year: '1960-е — 2020',
    kind: 'literary',
    reliability: 'primary',
    confirms: [
      'Поздняя (советская и постсоветская) литературная традиция одесской интонации: ирония, риторический вопрос, диалогическая миниатюра',
    ],
    note: 'Произведения охраняются авторским правом. В курсе нет цитат — только описание приёмов и собственные учебные примеры. Читайте лицензионные издания.',
  },
  {
    id: 'sholem-aleichem-menakhem-mendl',
    title: 'Менахем-Мендл (письма)',
    authors: 'Шолом-Алейхем',
    year: '1892–1913',
    kind: 'literary',
    reliability: 'primary',
    confirms: [
      'Идишская литература об Одессе: биржевые спекуляции героя в Одессе, интонация еврейского рассказчика',
    ],
    note: 'Оригинал на идише; русские переводы могут охраняться авторским правом.',
  },
  {
    id: 'wiki-odesan',
    title: 'Odesan Russian',
    authors: 'Википедия (англоязычная)',
    year: 'актуальная версия',
    kind: 'encyclopedia',
    reliability: 'secondary',
    url: 'https://en.wikipedia.org/wiki/Odesan_Russian',
    confirms: [
      'Обзор: значительные субстраты украинского и идиша, а также польского',
      'Интонация восходяще-нисходящего типа, характерная для идишской речи',
      '«Таки да» может означать «да» или «нет» в зависимости от интонации',
      'Гипотеза о греческом происхождении «я имею вам сказать» (ср. греч. έχω να σας πω)',
    ],
    note: 'Вторичный источник: используется только как указатель на литературу, а не как доказательство.',
  },
  {
    id: 'wiktionary-take',
    title: 'טאַקע (take) — словарная статья',
    authors: 'Wiktionary',
    year: 'актуальная версия',
    kind: 'reference',
    reliability: 'secondary',
    url: 'https://en.wiktionary.org/wiki/%D7%98%D7%90%D6%B7%D7%A7%D7%A2',
    confirms: [
      'Идишское take «действительно, в самом деле» — из славянского источника (праслав. *tako / *takъ)',
    ],
  },
  {
    id: 'migdal-times',
    title: '«Я имею вам сказать пару слов...»',
    authors: 'журнал «Мигдаль Times»',
    year: 'б. г.',
    kind: 'popular',
    reliability: 'popular',
    url: 'https://www.migdal.org.ua/times/28/1691/',
    confirms: ['Популярное описание «я имею вам сказать» как кальки с идиша'],
    note: 'Научно-популярная публикация одесского еврейского центра.',
  },
  {
    id: 'kotov-pomeranchenko',
    title: 'Язык Одессы. Слова и фразы',
    authors: 'Василий Котов-Померанченко',
    year: 'б. г.',
    kind: 'dictionary',
    reliability: 'popular',
    confirms: [
      'Популярный словарь одесских слов и выражений: значения «чтоб я так жил», «две большие разницы» и др.',
    ],
    note: 'Не научный словарь: этимологии требуют проверки.',
  },
  {
    id: 'smirnov',
    title: 'Большой полутолковый словарь одесского языка',
    authors: 'Валерий Смирнов',
    year: '2002 и переизд.',
    kind: 'dictionary',
    reliability: 'popular',
    url: 'http://odesskiy.com/valerij-smirnov-odesskij-jazyk/page-6.html',
    confirms: [
      'Полемическая позиция: одесская речь не сводится к еврейской; автор подчёркивает многоязычие города (итальянский, греческий и др.)',
    ],
    note: 'Писатель-одессит, не лингвист. Полезен как свидетельство городского самоописания.',
  },
]

export const sourceById = Object.fromEntries(sources.map((s) => [s.id, s]))

export const reliabilityLabel: Record<Source['reliability'], string> = {
  academic: 'Научный источник',
  secondary: 'Вторичный справочный',
  primary: 'Первоисточник (литература)',
  popular: 'Популярный',
}

export const kindLabel: Record<Source['kind'], string> = {
  monograph: 'Монография',
  article: 'Статья',
  chapter: 'Глава / статья в сборнике',
  proceedings: 'Материалы конференции',
  review: 'Рецензия',
  encyclopedia: 'Энциклопедия / справочник',
  literary: 'Художественный текст',
  dictionary: 'Словарь',
  popular: 'Научно-популярная статья',
  reference: 'Справочный ресурс',
}
