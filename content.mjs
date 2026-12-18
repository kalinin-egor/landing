import { journey, interview } from './journey.mjs';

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
    description: t('Egor Kalinin, founder and CEO of GPUniq. From Telegram bots and app-free power bank rentals to cloud GPUs. My projects, Forbes Young interview and videos.','Егор Калинин, основатель и CEO GPUniq. От первых Telegram-ботов и аренды пауэрбанков без приложения до облачных GPU. Проекты, интервью Forbes Young и видео.'),
    about: t('I wrote my first scripts at 13. At 19, I started GPUniq.','В 13 лет я писал первые скрипты. В 19 основал GPUniq.'),
    story: t('I’m Egor Kalinin, a software engineer and entrepreneur. At Beri Zaryad! I led the team that made it possible to rent a power bank without downloading an app. I founded Generext, served as CTO of Personiqo and worked as a Foundational Engineer at Stormy (YC S25). Today I build cloud infrastructure for AI developers at GPUniq.','Я Егор Калинин, инженер и предприниматель. В «Бери заряд!» я вёл направление аренды пауэрбанков без скачивания приложения. Я основал студию Generext, был техническим директором Personiqo и работал в Stormy (YC S25) в роли Foundational Engineer. Сейчас в GPUniq мы строим облачную инфраструктуру для разработчиков ИИ.'),
    roadmap: journey(ru),
    feature: { ...interview, title: t('At 18, balancing university and my own software studio', 'Как в 18 лет я совмещал учёбу и управление студией'), summary: t('I spoke to Forbes Young about learning to code, leading Generext and the week we launched projects for seven clients.', 'В рубрике «Как прошла эта неделя» я рассказал, с чего началось моё увлечение кодом и как в Generext мы запустили проекты для семи клиентов за неделю.') },
    projects: [
      ['GPUniq',t('How I built a GPU marketplace and a unified AI API. The story, tools and links.','Как я строю облако GPU и единый API для ИИ. История, инструменты и ссылки.'),t('/gpuniq/','/ru/gpuniq/')],
      ['GPUniq SDK',t('Python tools and a command line interface for GPUniq.','Библиотека для Python и командная строка GPUniq.'),'https://github.com/GPUniq/GPUniq'],
      ['Statgram',t('Analytics for Telegram bots and mini apps.','Аналитика для ботов и мини-приложений Telegram.'),'https://github.com/generext/statgram'],
      [t('FastNetwork','Фаст нетворк'),t('A networking service that matches people by professional skills and helps them schedule a meeting.','Сервис для деловых знакомств. Подбирает собеседника по профессиональным навыкам и помогает назначить встречу.'),'https://pt.2035.university/project/fastnetwork?active=1']
    ],
    media: [
      ['vc.ru',t('How to rent a GPU in minutes','Как арендовать GPU за минуты'),'https://vc.ru/services/2681287-gpuniq-arenda-gpu-uskorenie-proektov','2026-01-08'],
      ['YouTube',t('Building a company at 19, from YC to my first videos','Строю компанию в 19. Y Combinator, продукт и первые видео'),'https://www.youtube.com/watch?v=UI2O59Lk1j8','2025-11-23','UI2O59Lk1j8','7:32'],
      ['YouTube',t('A day in my life building GPUniq','День из жизни основателя GPUniq'),'https://www.youtube.com/watch?v=yPlG6jLfzfc','2025-11-05','yPlG6jLfzfc','6:51'],
    ]
  };
}
