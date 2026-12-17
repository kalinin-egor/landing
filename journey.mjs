export const interview = {
  publisher: 'Forbes Young',
  href: 'https://www.instagram.com/p/DDSHSjsCTXe/',
  date: '2024-12-07',
  language: 'ru'
};

export function journey(ru) {
  const t = (en, localized) => ru ? localized : en;
  const backend = t('Backend engineer', 'Бэкенд-разработчик');
  return [
    {
      id: 'first-code', date: t('Age 13', '13 лет'),
      title: t('My first lines of code', 'Первые строки кода'),
      note: t('Scripts, Telegram bots and websites', 'Скрипты, Telegram-боты и сайты'),
      text: t(
        'I grew up drawing, playing chess and making pottery. At 13, I discovered programming and could spend a whole day writing code. I started with small scripts, then built Telegram bots and websites. One of the projects I put on GitHub in 2021 was a bot that looked up exchange rates.',
        'В детстве я ходил в художественную школу, занимался гончарным делом и играл в шахматы. В 13 лет я открыл для себя программирование и мог весь день просидеть за кодом. Начал с простых скриптов, потом перешёл к Telegram-ботам и сайтам. Один из моих первых проектов на GitHub — бот для проверки курсов валют. Я выложил его в 2021 году.'
      ),
      link: [t('Currency bot on GitHub','Бот для курсов валют на GitHub'), 'https://github.com/kalinin-egor/Take_currency_bot']
    },
    {
      id: 'bottec', date: '2021–22', title: 'Bottec',
      note: t('Junior backend engineer', 'Младший бэкенд-разработчик'),
      text: t(
        'At Bottec I started writing bots for businesses. I’d work out which steps in a routine task a bot could handle, write the conversation in Python with aiogram, and take the code through review. I learned to explain my decisions to the other engineers reviewing my work.',
        'В Bottec я начал писать чат-ботов для бизнеса. Разбирался, какие действия сотрудников можно автоматизировать, продумывал сценарий диалога и писал бота на Python с aiogram. Здесь я привык к код-ревью. Теперь мне нужно было ещё и объяснить другим разработчикам, почему я выбрал такое решение.'
      )
    },
    {
      id: 'lukky', date: '2022–23', title: 'Lukky.io', note: backend,
      text: t(
        'At Lukky I wrote Python programs for automated market making. The same service had to keep running around the clock and handle several markets at once. I used Docker to run the services and pytest to check their behavior.',
        'В Lukky я с нуля писал на Python алгоритмы для маркетмейкинга. Программы должны были круглосуточно обрабатывать данные сразу по нескольким рынкам. Для запуска сервисов я использовал Docker, для проверки логики — pytest.'
      )
    },
    {
      id: 'ispmanager', date: '2022–23', title: 'ispmanager', note: backend,
      text: t(
        'In December 2022 I joined ispmanager to work on the backend of existing products. One of my projects involved automating how the team processed incoming leads so they could see the context behind an enquiry sooner.',
        'В декабре 2022 года я присоединился к ispmanager. Работал с бэкендом уже запущенных продуктов. Одна из моих задач заключалась в автоматизации обработки заявок, чтобы команда быстрее получала информацию о потенциальном клиенте и его запросе.'
      )
    },
    {
      id: 'berizaryad', date: '2023–24', title: t('Beri Zaryad!', 'Бери заряд!'),
      note: t('Lead for app-free power bank rentals', 'Руководитель направления аренды без приложения'),
      text: t(
        'When your phone is down to its last few percent, the last thing you want to do is download an app. At Beri Zaryad! I led the effort to let people rent a power bank without installing one. I worked on both the backend and the interface for our web apps and chatbots, so people could start a rental right inside a messenger.',
        'Когда на телефоне осталось два процента заряда, меньше всего хочется скачивать приложение. В «Бери заряд!» я руководил направлением аренды пауэрбанков без установки приложения. Мы сделали так, чтобы взять пауэрбанк можно было прямо в мессенджере. Я отвечал за разработку веб-приложений и чат-ботов и сам писал код для интерфейса и серверной части.'
      ),
      image: {
        src: '/beri-zaryad-egor-kalinin-kirill-kulakov.webp', width: 1080, height: 1920,
        alt: t('Egor Kalinin and Kirill Kulakov next to a life-size cutout of Kirill', 'Егор Калинин и Кирилл Кулаков рядом с картонной фигурой Кирилла в полный рост'),
        caption: t('Egor Kalinin with Kirill Kulakov, founder of Beri Zaryad!', 'Егор Калинин с Кириллом Кулаковым, основателем «Бери заряд!»'),
        event: t('Telegram story', 'История в Telegram'), date: '2024-03-21'
      }
    },
    {
      id: 'generext', date: '2024', title: 'Generext',
      note: t('Founder and engineering lead', 'Основатель и руководитель разработки'),
      text: t(
        'I founded Generext, a studio that built websites and Telegram bots for clients. I was still writing backend code, but I also had to coordinate frontend and backend releases. I set up automated deployment for both and started handing off some of the day-to-day decisions to the team.',
        'Я основал студию Generext. Мы делали сайты и Telegram-ботов для клиентов. Я продолжал писать бэкенд и одновременно руководил разработкой. Настроил автоматическую сборку и выпуск обновлений для фронтенда и бэкенда, а часть повседневных решений начал передавать команде.'
      ),
      link: [t('Generext on GitHub','Generext на GitHub'),'https://github.com/generext']
    },
    {
      id: 'forbes-young', date: t('Dec 2024', 'Дек 2024'), title: interview.publisher,
      note: t('An interview about a week in my life at 18', 'Интервью о моей неделе в 18 лет'),
      text: t(
        'I was in my first year at Moscow Polytechnic University when Forbes Young asked me to describe a week in my life. That week, our team launched websites and Telegram bots for seven clients. We also released a service that let clients track their business metrics. I spoke about juggling classes, coding and running the studio.',
        'На первом курсе Московского Политеха я дал интервью Forbes Young для рубрики «Как прошла эта неделя». За семь дней мы запустили сайты и Telegram-ботов для семи клиентов и выпустили сервис, в котором заказчики могли следить за показателями своего бизнеса. А между релизами я ходил на пары и учился делегировать работу в студии.'
      ),
      link: [t('Read the interview on Instagram (RU)', 'Читать интервью в Instagram'), interview.href]
    },
    {
      id: 'statgram', date: t('Jan 2025', 'Янв 2025'), title: 'Statgram',
      note: t('Open-source Telegram analytics', 'Библиотека аналитики для Telegram'),
      text: t(
        'Once a bot was live, we needed to know how people used it. At Generext I built Statgram, a Python library for tracking events in Telegram bots and mini apps. On January 28, I published the first release on PyPI so other developers could install it in their own projects.',
        'После запуска бота хотелось понять, какими функциями люди пользуются чаще всего. В Generext я разработал Statgram, библиотеку на Python для сбора событий в Telegram-ботах и мини-приложениях. 28 января я выпустил первую версию на PyPI, чтобы другие разработчики могли подключить её к своим проектам.'
      ),
      link: [t('The first Statgram release', 'Первый релиз Statgram'), 'https://pypi.org/project/statgram/0.1.0/']
    },
    {
      id: 'personiqo', date: t('Jul 2025', 'Июл 2025'), title: 'Personiqo',
      note: t('CTO · Investor research for startups', 'CTO · Поиск инвесторов для стартапов'),
      text: t(
        'A list of venture funds only gets you so far. You still have to go through each fund’s website to figure out which partner invests in your field and who to contact. I built Personiqo to simplify that search for founders. I was the CTO and worked alongside Kostya Shatokha, the former CTO of Beri Zaryad!',
        'Когда ищешь инвестиции, мало собрать список венчурных фондов. Приходится заходить на сайт каждого фонда и разбираться, кто из партнёров инвестирует в твою отрасль и кому написать. Мы с Костей Шатохой, бывшим CTO «Бери заряд!», создали Personiqo, чтобы упростить этот поиск. Я был техническим директором и руководил разработкой.'
      ),
      image: {
        src: '/personiqo-egor-kalinin-kostya-shatokha.webp', width: 1080, height: 1920,
        alt: t('Egor Kalinin with Kostya Shatokha from the Personiqo team', 'Егор Калинин с Костей Шатохой из команды Personiqo'),
        caption: t('Egor Kalinin and Kostya Shatokha', 'Егор Калинин и Костя Шатоха'),
        event: t('Personiqo announcement', 'Анонс Personiqo'), date: '2025-07-01'
      }
    },
    {
      id: 'stormy', date: '2025', title: 'Stormy',
      note: 'Foundational Engineer · Y Combinator S25',
      text: t(
        'I joined Stormy as a Foundational Engineer. We were building an AI agent for people who run creator campaigns. A brand could describe the audience it wanted to reach, find creators who matched and start a conversation with them. Stormy was part of Y Combinator’s Summer 2025 batch.',
        'Я присоединился к Stormy в роли Foundational Engineer. Мы работали над ИИ-агентом для команд, которые запускают рекламу у блогеров. Бренд мог описать нужную аудиторию, подобрать подходящих авторов и начать с ними переписку. Stormy прошла летнюю программу Y Combinator в 2025 году.'
      ),
      link: [t('Stormy at Y Combinator','Stormy в Y Combinator'), 'https://www.ycombinator.com/companies/stormy']
    },
    {
      id: 'gpuniq-cloud', date: t('Jul 2025','Июл 2025'), title: 'GPUniq Cloud',
      note: t('Founder and CEO', 'Основатель и CEO'),
      text: t(
        'I was 19 when we launched GPUniq on July 19, 2025. I wanted a developer with a training script to be able to pick a GPU, start a container and run that script without buying a machine. On October 6 I published our first Python package, giving developers a way to work with GPUniq from their own code.',
        '19 июля 2025 года мы запустили GPUniq. Мне было 19 лет. Мне хотелось, чтобы разработчик мог взять свой скрипт обучения, выбрать видеокарту и запустить контейнер без покупки сервера. 6 октября я опубликовал первый пакет GPUniq для Python. Теперь с облаком можно было работать прямо из своего кода.'
      ),
      link: [t('GPUniq 0.1.0 on PyPI','GPUniq 0.1.0 на PyPI'), 'https://pypi.org/project/GPUniq/0.1.0/']
    },
    {
      id: 'video-journal', date: t('Nov 2025','Ноя 2025'),
      title: t('Building GPUniq in public','Видеодневник GPUniq'),
      note: t('My first founder videos', 'Первые выпуски на YouTube'),
      text: t(
        'I picked up a camera to show what a day building GPUniq actually looked like. In my next video, I talked about my experience at a YC startup, the product I was working on and what happened when I posted that first video.',
        'Я решил показать, как выглядит обычный рабочий день основателя GPUniq, и снял об этом видео. Во втором выпуске рассказал про опыт работы в стартапе из Y Combinator, развитие продукта и первые результаты канала.'
      ),
      link: [t('Watch a day in my life (RU)','Посмотреть мой рабочий день'), 'https://www.youtube.com/watch?v=yPlG6jLfzfc']
    },
    {
      id: 'gpuniq-api', date: t('Today','Сейчас'), title: 'GPUniq API',
      note: t('One API for text, images and video', 'Один API для текста, изображений и видео'),
      text: t(
        'Sometimes a developer just needs a model to generate a few seconds of video. We added an API to GPUniq so teams could send a request directly to a model and try another one through the same integration. I work on how we route those requests and how a developer can trace a failed job.',
        'Иногда разработчику нужно просто сгенерировать несколько секунд видео. Для таких задач мы добавили в GPUniq единый API. Через него можно отправить запрос готовой модели и попробовать другую, сохранив ту же интеграцию. Я работаю над маршрутизацией запросов и тем, чтобы разработчик мог разобраться, почему конкретная задача завершилась с ошибкой.'
      ),
      link: [t('Product, releases and links','Продукт, релизы и ссылки'), t('/gpuniq/','/ru/gpuniq/')]
    },
    {
      id: 'next', date: t('Next','В планах'),
      title: t('Resuming interrupted training','Восстановление обучения'),
      note: t('A problem I want to solve','Задача, которую я хочу решить'),
      text: t(
        'What happens if a machine goes offline halfway through a long training run? I want the job to pick up on another GPU from its last checkpoint, keeping the work the model has already done.',
        'Что произойдёт, если сервер отключится на середине долгого обучения модели? Я хочу, чтобы задачу можно было продолжить на другой видеокарте с последней контрольной точки и сохранить уже проделанную работу.'
      )
    }
  ];
}
