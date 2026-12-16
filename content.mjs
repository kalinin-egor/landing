export const social = {
  Telegram: 'https://t.me/kalinin_ceo',
  GitHub: 'https://github.com/kalinin-egor',
  YouTube: 'https://www.youtube.com/@kalinin_egor',
  X: 'https://x.com/kalinin_ceo',
  Instagram: 'https://www.instagram.com/kalinin_ceo/',
  TikTok: 'https://www.tiktok.com/@kalinin_ceo',
  'vc.ru': 'https://vc.ru/id5635631',
  Foundersbase: 'https://foundersbase.com/me/EgorK',
  Wellfound: 'https://wellfound.com/u/kalinin-egor'
};
export const company = 'https://gpuniq.com/';
export const call = 'https://cal.com/kalininegor';

export function content(ru) {
  const t = (en, localized) => ru ? localized : en;
  return {
    name: t('Egor Kalinin','Егор Калинин'),
    role: t('Founder & CEO of GPUniq','Основатель и CEO GPUniq'),
    intro: t('I build tools for developers to rent GPUs and run AI models through a single API.','Создаю платформу для аренды GPU и запуска моделей ИИ через единый API.'),
    description: t('Egor Kalinin, founder and CEO of GPUniq. My work in cloud GPUs and AI infrastructure, open-source projects, writing and videos.','Егор Калинин, основатель и CEO GPUniq. Работаю над облачными GPU и единым API для моделей ИИ. Мои проекты, статьи, видео и контакты.'),
    about: t('I started GPUniq so developers could run their first experiment without buying a GPU.','Я основал GPUniq, чтобы разработчики могли запустить первый эксперимент без покупки видеокарты.'),
    story: t('I’m Egor Kalinin, a software engineer and entrepreneur. I founded Generext and worked as a Foundational Engineer at Stormy (YC S25). Today I lead GPUniq and build the infrastructure behind our GPU cloud and model API.','Меня зовут Егор Калинин. Я инженер и предприниматель. До GPUniq я основал Generext и работал в Stormy (YC S25) в роли Foundational Engineer. Сейчас руковожу GPUniq и разрабатываю инфраструктуру для облачных GPU и API моделей.'),
    roadmap: [
      ['2025', 'Generext', t('At Generext, I built Statgram, a Python library for Telegram analytics. It helps developers see how people use their bots and mini apps.','В Generext я разработал Statgram, библиотеку для Python. Она помогает разработчикам понять, как люди пользуются их ботами и мини-приложениями в Telegram.'), t('Statgram on PyPI','Statgram на PyPI'), 'https://pypi.org/project/statgram/'],
      ['YC S25','Stormy', t('I joined Stormy as a Foundational Engineer. The team built an AI agent that helps brands find creators, reach out and manage collaborations.','Я присоединился к Stormy как Foundational Engineer. Команда создала ИИ-агента, который помогает брендам искать авторов, связываться с ними и вести совместные проекты.'), t('Stormy at Y Combinator','Stormy в Y Combinator'), 'https://www.ycombinator.com/companies/stormy'],
      ['2025', t('GPUniq Cloud','Облако GPUniq'), t('I started GPUniq to make it easier to rent GPUs. Developers can choose a machine and launch a container with their own code. In October, I published the first version of our Python package.','Я основал GPUniq, чтобы упростить аренду GPU. Разработчик выбирает машину и запускает на ней контейнер со своим кодом. В октябре я опубликовал первую версию нашего пакета для Python.'), t('First Python release','Первый релиз для Python'), 'https://pypi.org/project/GPUniq/0.1.0/'],
      [t('Today','Сейчас'), 'GPUniq API', t('For teams that want to use a model directly, we built one API for text, image and video generation. My focus now is making each request easier to trace, from the first call to the final result.','Для команд, которым нужна готовая модель, мы собрали генерацию текста, изображений и видео в одном API. Сейчас работаю над тем, чтобы разработчик мог проследить весь путь запроса от вызова до результата.'), t('Explore GPUniq','Перейти на GPUniq'), company],
      [t('Next','Далее'), t('Resilient workloads','Восстановление задач'), t('One problem I want to solve is what happens when a GPU goes offline halfway through training. The goal is to resume from the last checkpoint on another machine.','Хочу решить проблему, с которой сталкиваются при долгом обучении моделей. Если сервер отключится на середине задачи, её можно будет продолжить на другой машине с последней контрольной точки.'),null,null]
    ],
    projects: [
      ['GPUniq',t('Cloud GPUs and a single API for AI models.','Облачные GPU и единый API для моделей ИИ.'),company],
      ['GPUniq SDK',t('Python tools and a command line interface for GPUniq.','Библиотека для Python и командная строка GPUniq.'),'https://github.com/GPUniq/GPUniq'],
      ['Statgram',t('Analytics for Telegram bots and mini apps.','Аналитика для ботов и мини-приложений Telegram.'),'https://github.com/generext/statgram']
    ],
    media: [
      ['vc.ru',t('How to rent a GPU in minutes','Как арендовать GPU за минуты'),'https://vc.ru/services/2681287-gpuniq-arenda-gpu-uskorenie-proektov','2026-01-08'],
      ['YouTube',t('Building a company at 19, from YC to my first videos','Строю компанию в 19. Y Combinator, продукт и первые видео'),'https://www.youtube.com/watch?v=UI2O59Lk1j8','2025-11-23','UI2O59Lk1j8','7:32'],
      ['YouTube',t('A day in my life building GPUniq','День из жизни основателя GPUniq'),'https://www.youtube.com/watch?v=yPlG6jLfzfc','2025-11-05','yPlG6jLfzfc','6:51'],
    ]
  };
}
