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
        'I grew up drawing, playing chess and making pottery. At 13, I discovered programming and could spend a whole day writing code. I started with small scripts, then built Telegram bots and websites.',
        'В детстве я ходил в художественную школу, занимался гончарным делом и играл в шахматы. В 13 лет я открыл для себя программирование и мог весь день просидеть за кодом. Начал с простых скриптов, потом перешёл к Telegram-ботам и сайтам.'
      ),
      link: [t('Currency bot on GitHub','Бот для курсов валют на GitHub'), 'https://github.com/kalinin-egor/Take_currency_bot']
    },
    {
      id: 'python', date: t('Aug 2021','Авг 2021'), title: 'Python',
      note: t('From a course to a currency bot','От курса Google до собственного бота'),
      text: t(
        'I finished Google’s introductory Python course in August. In October I put my currency bot on GitHub. The whole interaction fit into a chat. Send a currency, get the exchange rate back. It was a small way to turn a script into something another person could use.',
        'В августе я закончил вводный курс Google по Python. В октябре выложил на GitHub бота для проверки курсов валют. Пользователь отправлял название валюты и получал курс прямо в чате. Так у одного из моих первых скриптов появился интерфейс, понятный без знания Python.'
      ),
      link: [t('My Google certificate','Мой сертификат Google'), 'https://www.coursera.org/account/accomplishments/verify/WTZHBYJR3UCY']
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
      id: 'fastnetwork', date: '2022', title: t('FastNetwork','Фаст нетворк'),
      note: t('Matching people for one-on-one conversations','Знакомства по профессиональным навыкам'),
      text: t(
        'Who would you like to meet for coffee? At FastNetwork, we used professional skills to match people and helped them find a time to talk. We tested the idea with people working in product. More than 100 people signed up and we arranged 25 meetings.',
        'С кем было бы интересно выпить кофе? В «Фаст нетворк» мы подбирали собеседников по профессиональным навыкам и помогали им договориться о времени встречи. Идею проверили в продуктовом сообществе. К нам присоединились больше 100 человек, и мы организовали 25 встреч.'
      ),
      link: [t('Project at University 2035','Проект на платформе Университета 2035'), 'https://pt.2035.university/project/fastnetwork?active=1']
    },
    {
      id: 'lukky', date: '2022–23', title: 'Lukky.io', note: backend,
      text: t(
        'At Lukky I wrote Python programs for automated market making. The same service had to keep running around the clock and handle several markets at once. I used Docker to run the services and pytest to check their behavior.',
        'В Lukky я с нуля писал на Python алгоритмы для маркетмейкинга. Программы должны были круглосуточно обрабатывать данные сразу по нескольким рынкам. Для запуска сервисов я использовал Docker, для проверки логики — pytest.'
      )
    },
    {
      id: 'ml-course', date: t('Sep 2022','Сен 2022'), title: t('Machine learning','Машинное обучение'),
      note: t('Stanford Online and DeepLearning.AI','Stanford Online и DeepLearning.AI'),
      text: t(
        'I studied regression and classification on a course from Stanford Online and DeepLearning.AI. Both start with examples. In one case the model predicts a number, in the other it picks a class. Three years later I was working on where developers could run that training code.',
        'На курсе Stanford Online и DeepLearning.AI я изучал регрессию и классификацию. В одной задаче модель учится предсказывать число, в другой — выбирать класс. Через три года я уже занимался тем, где разработчику запустить код для обучения такой модели.'
      ),
      link: [t('Course certificate','Сертификат курса'), 'https://www.coursera.org/account/accomplishments/verify/N9YMS2ERDVGX']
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
        'When your phone is down to 2%, you need a power bank right away. At Beri Zaryad! I led the team that made it possible to rent one in a chat without downloading a separate app. I oversaw development of our web apps and chatbots and wrote code for both the interface and the backend.\n\nI left the team in 2024. That December, Yandex acquired Beri Zaryad!',
        'Когда на телефоне остаётся два процента заряда, пауэрбанк нужен сразу. В «Бери заряд!» я вёл направление аренды пауэрбанков без скачивания приложения. Взять пауэрбанк можно было прямо в мессенджере. Я отвечал за разработку веб-приложений и чат-ботов и сам писал код для интерфейса и серверной части.\n\nЯ ушёл из команды в 2024 году. В декабре того же года «Яндекс» купил сервис.'
      ),
      link: [t('Forbes on the acquisition (in Russian)', 'Forbes о покупке «Бери заряд!»'), 'https://www.forbes.ru/svoi-biznes/528222-startap-subbota-pokupka-beri-zarad-i-vyhod-osnovatelej-iz-kuhni-na-rajone'],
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
      id: 'web-course', date: t('Summer 2024','Лето 2024'), title: 'JavaScript',
      note: t('Building the interface too','От кнопки до серверного кода'),
      text: t(
        'At Generext, a single client request could involve a Python service, a Telegram bot and a website. That summer I finished two Meta courses on front-end development and JavaScript. I could follow the same request from the button a person pressed to the code that handled it on the server.',
        'В Generext один клиентский проект мог включать сервис на Python, Telegram-бота и сайт. За лето я закончил два курса Meta по фронтенду и JavaScript. Теперь я мог проследить весь путь запроса от нажатия кнопки на сайте до обработки данных на сервере.'
      ),
      link: [t('JavaScript certificate','Сертификат по JavaScript'), 'https://www.coursera.org/account/accomplishments/verify/GGRTJOOWLQYF']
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
        'At 19 I founded GPUniq. The first thing I wanted to make easier was running a training script. A developer could compare GPUs, rent a machine and connect over SSH. In July we opened the marketplace. A month later we added Docker templates for common setups like PyTorch and Jupyter.',
        'В 19 лет я основал GPUniq. Сначала хотелось упростить запуск скрипта обучения. Разработчик мог сравнить видеокарты, арендовать машину и подключиться по SSH. В июле мы открыли маркетплейс, а в августе добавили готовые шаблоны Docker с PyTorch и Jupyter.'
      ),
      link: [t('Early platform releases','Первые релизы платформы'), 'https://gpuniq.com/updates']
    },
    {
      id: 'python-sdk', date: t('Oct 2025','Окт 2025'), title: 'GPUniq SDK',
      note: t('A Python package for the cloud','Управление облаком из Python'),
      text: t(
        'On October 6 I published GPUniq 0.1.0 on PyPI. Repeating the same steps in a dashboard for every experiment was tedious. With the SDK, a developer could make renting a machine part of the Python program that ran the experiment.',
        '6 октября я опубликовал GPUniq 0.1.0 на PyPI. Для каждого эксперимента приходилось повторять одни и те же действия в личном кабинете. С библиотекой можно было арендовать машину прямо из Python-скрипта, который запускает эксперимент.'
      ),
      link: [t('The first release on PyPI','Первый релиз на PyPI'), 'https://pypi.org/project/GPUniq/0.1.0/']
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
      id: 'pre-seed', date: t('Dec 2025','Дек 2025'), title: t('First funding','Первые инвестиции'),
      note: t('$25,000 pre-seed round','Раунд pre-seed на $25 000'),
      text: t(
        'In November I filmed my day building the company before we had outside funding. In December we raised our first $25,000. That same month we added persistent storage, so a developer could keep a dataset or model weights between rentals.',
        'В ноябре я снимал свой рабочий день, когда мы ещё строили компанию без инвесторов. В декабре привлекли первые 25 тысяч долларов. В том же месяце мы добавили постоянные диски. Теперь между сеансами аренды можно было сохранить датасет и веса модели.'
      ),
      link: [t('Funding history on Wellfound','История раунда на Wellfound'), 'https://wellfound.com/company/gpuniq/funding']
    },
    {
      id: 'providers', date: t('Jan 2026','Янв 2026'), title: t('One marketplace','Общий маркетплейс'),
      note: t('Comparing offers across providers','Сравнение разных поставщиков'),
      text: t(
        'In January I wrote a walkthrough of GPUniq for vc.ru. Behind the scenes, we were bringing providers into one catalog. The same GPU might be available in different regions with different disk prices. Our job was to make those offers comparable before a rental started.',
        'В январе я написал на vc.ru, как устроена аренда в GPUniq. В это время мы собирали предложения разных поставщиков в единый каталог. Одна и та же видеокарта могла быть доступна в разных регионах и с разной стоимостью диска. Нужно было показать эти различия до начала аренды.'
      ),
      link: [t('My article on vc.ru (RU)','Моя статья на vc.ru'), 'https://vc.ru/services/2681287-gpuniq-arenda-gpu-uskorenie-proektov']
    },
    {
      id: 'cli', date: t('Mar 2026','Мар 2026'), title: 'GPUniq CLI',
      note: t('From a terminal to a notebook','Из терминала в Jupyter'),
      text: t(
        'We added a way to open Jupyter right from a rented machine’s page. For people who spend the day in a terminal, our command line tool lists active rentals with gg orders and connects to one over SSH with gg open.',
        'Мы добавили запуск Jupyter прямо из карточки арендованной машины. Для тех, кто работает в терминале, сделали утилиту gg. Команда gg orders показывает аренды, а gg open подключает к выбранной машине по SSH.'
      ),
      link: [t('Command line guide','Руководство по CLI'), 'https://docs.gpuniq.com/cli-client']
    },
    {
      id: 'gpuniq-api', date: t('Apr 2026','Апр 2026'), title: 'GPUniq API',
      note: t('One API for text, images and video', 'Один API для текста, изображений и видео'),
      text: t(
        'A team writing a chatbot might want to compare several models using the same conversation. In April we introduced an OpenAI-compatible interface and image generation. A developer could change the model and reuse the rest of the integration.',
        'Команде, которая делает чат-бота, часто нужно сравнить ответы нескольких моделей на одну и ту же переписку. В апреле мы добавили совместимый с OpenAI интерфейс и генерацию изображений. Разработчик мог сменить модель и сохранить остальной код интеграции.'
      ),
      link: [t('Model API guide','Документация API'), 'https://docs.gpuniq.com/llm']
    },
    {
      id: 'media-api', date: t('May 2026','Май 2026'), title: t('Video generation','Генерация видео'),
      note: t('Long jobs and fallback routes','Долгие задачи и запасные маршруты'),
      text: t(
        'A video can take longer to generate than a network connection stays open. We give the application a job ID so it can check progress later. For Kling, we also added a second provider to handle requests if the first route fails.',
        'Видео может генерироваться дольше, чем живёт сетевое соединение. Поэтому приложение получает номер задачи и позже проверяет готовность ролика. Для Kling мы также добавили второго поставщика на случай сбоя у первого.'
      ),
      link: [t('Video jobs','Как устроены видеозадачи'), 'https://docs.gpuniq.com/llm/video']
    },
    {
      id: 'ide', date: t('Aug 2026','Авг 2026'), title: 'VS Code & Cursor',
      note: t('An extension for existing projects','Расширение для готовых проектов'),
      text: t(
        'A team with an existing codebase needs to know which API calls will change. Our editor extension finds those calls, estimates costs and shows a preview. A developer can inspect each change before applying it.',
        'Если в проекте уже работают десятки вызовов моделей, перед переходом на GPUniq хочется увидеть объём правок. Наше расширение находит такие места в коде, оценивает расходы и показывает изменения до того, как разработчик их применит.'
      ),
      link: [t('The extension on GitHub','Расширение на GitHub'), 'https://github.com/GPUniq/IDE-extension']
    },
    {
      id: 'model-search', date: t('Oct 2026','Окт 2026'), title: t('Search and ranking','Поиск и ранжирование'),
      note: t('Finding the right passage for an answer','Как найти фрагмент для ответа модели'),
      text: t(
        'Think of an assistant answering a question from a library of manuals. Embeddings help retrieve a handful of passages with a similar meaning. A reranker then decides which ones best answer that particular question. In October we made both steps available through GPUniq.',
        'Представь помощника, который отвечает по библиотеке инструкций. Сначала с помощью эмбеддингов он отбирает близкие по смыслу фрагменты. Затем вторая модель определяет, какие из них лучше отвечают на конкретный вопрос. В октябре мы добавили обе операции в GPUniq.'
      ),
      link: [t('Embeddings and reranking','Эмбеддинги и ранжирование'), 'https://docs.gpuniq.com/llm/embeddings']
    },
    {
      id: 'next', date: t('Next','В планах'),
      title: t('Resuming interrupted training','Восстановление обучения'),
      note: t('A problem I want to solve','Задача, которую я хочу решить'),
      text: t(
        'What happens if a machine goes offline halfway through a long training run? I want the job to pick up on another GPU from its last checkpoint, keeping the work the model has already done. My test for this is simple. Stop a run on purpose, restore it on another machine, and check that the next training step uses the saved weights and optimizer state.',
        'Что произойдёт, если сервер отключится на середине долгого обучения модели? Я хочу, чтобы задачу можно было продолжить на другой видеокарте с последней контрольной точки и сохранить уже проделанную работу. Проверка простая. Прервать обучение, восстановить его на другой машине и убедиться, что следующий шаг использует сохранённые веса и состояние оптимизатора.'
      ),
      link: [t('Full GPUniq roadmap','Подробный план GPUniq'),t('/gpuniq/#roadmap','/ru/gpuniq/#roadmap')]
    }
  ];
}
