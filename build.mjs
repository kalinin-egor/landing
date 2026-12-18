import { cpSync, mkdirSync, rmSync, writeFileSync, readFileSync, renameSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { content, company, call, social } from './content.mjs';
import { arrow, brand, icons, machine, coil } from './art.mjs';
import { completedCourses } from './courses.mjs';

import { productPage, routes, alternates as caseAlternates, linkFile } from './gpuniq.mjs';
function privacyDialog(lang){
 const t=(en,r)=>lang==='ru'?r:en;
 return `<dialog id="privacy" aria-labelledby="privacy-title">
<h2 id="privacy-title">${t('Site analytics','Аналитика сайта')}</h2>
<p>${t('I measure page views, traffic sources, campaign tags, screen size category, language, reading time, scroll depth and interactions with links and sections. A random code groups actions within this page load. The analytics database on my server keeps these records for up to 90 days, without IP addresses, tracking cookies or session recordings.','Я считаю просмотры, источники переходов, рекламные метки, тип экрана, язык, время на странице, глубину прокрутки и действия с разделами и ссылками. Случайный код объединяет действия в рамках одной загрузки страницы. Записи хранятся до 90 дней на моём сервере. В базе аналитики нет IP-адресов, отслеживающих cookie и записей экрана.')}</p>
<p>${t('If you opt out, only that preference is saved in this browser.','Если отключишь аналитику, в этом браузере сохранится только настройка отказа.')}</p>
<label><input type="checkbox" id="optout">${t('Disable analytics in this browser','Отключить аналитику в этом браузере')}</label>
<small role="status"></small><button class="pill" type="button">${t('Close','Закрыть')}</button></dialog>`;
}

const origin = 'https://kalinin.ai';
const paths = {en: '/', ru: '/ru/', 'x-default': '/'};
const links = Object.entries(paths);
const photo = origin+'/egor-kalinin-laptop.webp';
const journeyPhotos = roadmap => roadmap.flatMap(({image})=>image ? [image] : []);
rmSync('dist', {recursive:true, force:true});
mkdirSync('dist/ru', {recursive:true});
cpSync('public','dist',{recursive:true});
function asset(name) {
  const hash = createHash('sha256').update(readFileSync('dist/'+name)).digest('hex').slice(0,10);
  const target = name.replace('.', '-'+hash+'.');
  renameSync('dist/'+name, 'dist/'+target);
  return '/'+target;
}
const css=asset('site.css'), js=asset('site.js'), scenes=asset('scenes.js'), analytics=asset('insights.js');
const caseCss=asset('gpuniq.css'), caseJs=asset('gpuniq.js');
const alternates = links.map(([lang,p]) => `<link rel="alternate" hreflang="${lang}" href="${origin+p}">`).join('\n');
const profiles = Object.entries(social).map(([name,url])=>`<a href="${url}">${name}${arrow}</a>`).join('');
const buttons = Object.entries(icons).map(([name,icon])=>`<a href="${social[name]}" aria-label="${name}"><svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">${icon}</svg></a>`).join('');
function render(lang) {
 const ru=lang==='ru', t=(en,r)=>ru?r:en, url=origin+paths[lang];
 const {name,role,intro,description,about,story,roadmap,projects,media,feature}=content(ru);
 const title=name+' — '+role;
 const alt = name+t(', founder and CEO of GPUniq',', основатель и CEO GPUniq');
 const pageTitle=t('About','Обо мне'), journey=t('Journey','Мой путь'), press=t('Media','Медиа'), contact=t('Contact','Связаться'), work=t('Projects','Проекты');
 const svgTitle=t('My work','Мои проекты');
 const courses = completedCourses(ru);
 const study = t('Courses','Курсы');
 const verify = t('Verify on Coursera','Проверить на Coursera');
 const aboutLinks = {
   [t('Beri Zaryad!','«Бери заряд!»')]:'berizaryad',Generext:'generext',Personiqo:'personiqo',
   Stormy:'stormy',GPUniq:'gpuniq-cloud'
 };
 const biography = Object.entries(aboutLinks).reduce((html,[text,id])=>
   html.replace(text,`<a href="#${id}">${text}</a>`),story);
 const schema = {
   '@context':'https://schema.org','@graph':[
    {'@type':'ProfilePage','@id':url+'#profile',url,name:title,description,inLanguage:lang,mainEntity:{'@id':origin+'/#egor'},primaryImageOfPage:{'@id':origin+'/#portrait'},hasPart:media.map(([,name,url,datePublished,id])=>({'@type':'CreativeWork',name,url,datePublished,author:{'@id':origin+'/#egor'},...(id?{thumbnailUrl:origin+'/'+id+'.jpg'}:{})}))},
    {'@type':'Person','@id':origin+'/#egor',name,alternateName:[t('Егор Калинин','Egor Kalinin'),'Yegor Kalinin','Калинин Егор'],givenName:t('Egor','Егор'),familyName:t('Kalinin','Калинин'),url:origin+'/',image:photo,description:about+' '+story,jobTitle:t('Founder and CEO','Основатель и генеральный директор'),worksFor:{'@id':origin+'/#gpuniq'},knowsAbout:['Cloud computing','GPU infrastructure','Artificial intelligence','Software engineering'],sameAs:Object.values(social),subjectOf:{'@type':'Article',headline:feature.title,url:feature.href,datePublished:feature.date,inLanguage:feature.language,publisher:{'@type':'Organization',name:feature.publisher},about:{'@id':origin+'/#egor'}},mainEntityOfPage:{'@id':url+'#profile'}},
    {'@type':'Organization','@id':origin+'/#gpuniq',name:'GPUniq',url:company,mainEntityOfPage:origin+routes[lang],founder:{'@id':origin+'/#egor'},sameAs:['https://github.com/GPUniq','https://pypi.org/project/GPUniq/','https://wellfound.com/company/gpuniq']},
    {'@type':'ImageObject','@id':origin+'/#portrait',contentUrl:photo,caption:alt,width:1320,height:1270}
   ]};
 schema['@graph'][1].hasCredential = courses.map(({name,id,url,lang,partners,date})=>({
   '@type':'EducationalOccupationalCredential', name,identifier:id,url,inLanguage:lang,
   credentialCategory:'Course Certificate', dateCreated:date,
   provider:{'@type':'Organization',name:'Coursera'},
   author:partners.map(name=>({'@type':'Organization',name}))
 }));
 for (const {src,width,height,caption} of journeyPhotos(roadmap)) {
   schema['@graph'][0].hasPart.push({'@type':'ImageObject',contentUrl:origin+src,width,height,caption,about:{'@id':origin+'/#egor'}});
 }
 const label=(index,text)=>`<div class="label"><span>0${index}</span>${text}</div>`;
 const longDate = date => new Date(date+'T12:00Z').toLocaleDateString(ru?'ru-RU':'en-GB',{day:'numeric',month:'long',year:'numeric',timeZone:'UTC'});
 const thumb = ({src})=>`<img class="chapter-thumb" src="${src.replace('.webp','-sm.webp')}" alt="" loading="lazy" width="192" height="342">`;
 const figure = ({src,width,height,alt,caption,event,date})=>`<figure class="chapter-photo">
<a href="${src}" aria-label="${t('View full photo','Открыть фото целиком')} — ${caption}">
<img src="${src}" alt="${alt}" loading="lazy" decoding="async" width="${width}" height="${height}">
<svg aria-hidden="true" width="36" height="36" viewBox="0 0 36 36" fill="none"><path d="M10 16v-6h6m4 0h6v6m0 4v6h-6m-4 0h-6v-6" stroke="currentColor" stroke-width="1.6"/></svg></a>
<figcaption>${caption}<span>${event} · <time datetime="${date}">${longDate(date)}</time></span></figcaption>
</figure>`;
 const trail = roadmap.map(({id,date,title,note,text,link,image},i)=>`<details id="${id}"${i===0?' open':''}>
<summary><span class="year">${date}</span><span class="milestone">${image?thumb(image):''}${title}<span>${note}</span></span><i aria-hidden="true"></i></summary>
<div class="more"><p>${text.split('\n\n').join('</p><p>')}</p>${link?`<a class="inline" href="${link[1]}">${link[0]}${arrow}</a>`:''}${image?figure(image):''}</div></details>`).join('\n');
 const featureDate = longDate(feature.date);
 const certificates = courses.map(({id,date,title,partners,url,lang})=>`<li class="course">
 <a class="proof" href="/courses/${id}.webp" aria-label="${partners.join(' · ')} ${title} ${longDate(date)} — ${t('View certificate','Открыть сертификат')}">
 <span class="paper"><img alt="${name} — ${title}" loading="lazy" decoding="async" width="448" height="234" src="/courses/${id}-sm.webp"></span>
 <span class="course-copy"><span class="issuer">${partners.join(' · ')}</span>
 <span class="course-title" lang="${ru?lang:'en'}">${title}</span>
 <time datetime="${date}">${longDate(date)}</time></span></a>
 <a class="verify" href="${url}" aria-label="${verify} — ${title}">${t('Verify','Проверить')} ${arrow}</a>
 </li>`).join('\n');
 const spotlight = `<a href="${feature.href}" class="spotlight" id="interview">
 <div class="masthead" aria-hidden="true"><span>Forbes</span><b>Young</b></div>
 <div><small>${feature.publisher} <span>/</span> <time datetime="${feature.date}">${featureDate}</time></small>
 <h3>${feature.title}</h3><p>${feature.summary}</p><span class="inline">${t('Read on Instagram (RU)','Читать в Instagram')} ${arrow}</span></div></a>`;
 const cards=projects.map(([project,info,href])=>`<a class="project" href="${href}"><h3>${project}</h3><span>${info}</span>${arrow}</a>`).join('\n');
 const pager=`<div class="pager" hidden role="group" aria-label="${t('Journey chapters','Этапы пути')}">
 <button type="button" data-move="-1" aria-label="${t('Previous chapter','Предыдущий этап')}" disabled>${arrow}</button>
 <output aria-live="off">01 / ${String(roadmap.length).padStart(2,'0')}</output>
 <button type="button" data-move="1" aria-label="${t('Next chapter','Следующий этап')}">${arrow}</button>
 </div>`;
 const chapters=`<dialog id="contents" aria-labelledby="contents-title">
 <div class="sheet-top"><h2 id="contents-title">${t('All chapters','Все главы')}</h2>
 <button type="button" class="sheet-close" autofocus aria-label="${t('Close','Закрыть')}"><svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 5l14 14M5 19 19 5" stroke="currentColor" stroke-width="1.8"/></svg></button></div>
 <div class="year-jumps" role="group" aria-label="${t('Jump to year','Перейти к году')}">
 ${[['first-code','2021'],['fastnetwork','2022'],['berizaryad','2023'],['generext','2024'],['statgram','2025'],['providers','2026']].map(([id,year])=>`<button type="button" data-year-start="${id}">${year}</button>`).join('')}
 </div>
 <ol class="chapter-menu">${roadmap.map(({id,title,date})=>`<li><a href="#${id}"><span>${date}</span><b>${title}</b></a></li>`).join('')}</ol>
 <button type="button" class="sheet-mode"></button>
 </dialog>`;
 const journal=media.map(([publisher,subject,href,date,id,length])=>`<a class="entry" href="${href}">${id?`<figure><img src="/${id}.jpg" alt="" width="320" height="180" loading="lazy"><span>${length}</span></figure>`:'<div class="vc" aria-hidden="true">vc<span>.ru</span></div>'}
 <div><small>${publisher} <span> / </span> <time datetime="${date}">${new Date(date+'T12:00Z').toLocaleDateString(ru?'ru-RU':'en-GB',{month:'short',day:'numeric',year:'numeric',timeZone:'UTC'})}</time></small><h3>${subject}</h3></div>${arrow}</a>`).join('\n');
 return `<!doctype html>
<html lang="${lang}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${title}</title>
<meta name="description" content="${description}">
<meta name="author" content="${name}">
<meta name="yandex-verification" content="b6d1316e106eb8a2">
<meta name="robots" content="index,follow,max-image-preview:large,max-snippet:-1,max-video-preview:-1">
<link rel="canonical" href="${url}">
${alternates}
<meta property="og:type" content="profile">
<meta property="og:title" content="${title}">
<meta property="og:description" content="${description}">
<meta property="og:url" content="${url}">
<meta property="og:locale" content="${t('en_US','ru_RU')}">
<meta property="og:locale:alternate" content="${t('ru_RU','en_US')}">
<meta property="og:site_name" content="${name}">
<meta property="og:image" content="${origin}/og-${lang}.jpg?v=2">
<meta property="og:image:alt" content="${alt}">
<meta property="og:image:width" content="1200"><meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:creator" content="@kalinin_ceo">
<meta name="twitter:title" content="${title}">
<meta name="twitter:description" content="${description}">
<meta name="twitter:image" content="${origin}/og-${lang}.jpg?v=2">
<meta name="twitter:image:alt" content="${alt}">
<link rel="icon" href="/icon.svg" type="image/svg+xml">
<link rel="preload" href="/fonts/inter-latin.woff2" as="font" type="font/woff2" crossorigin>
${ru?'<link rel="preload" href="/fonts/inter-cyrillic.woff2" as="font" type="font/woff2" crossorigin>':''}
<link rel="stylesheet" href="${css}">
<script type="application/ld+json">${JSON.stringify(schema).replaceAll('<','\\u003c')}</script>
<script defer src="${js}"></script>
<script type="module" src="${scenes}"></script>
<script defer src="${analytics}"></script>
</head>
<body id="top">
<a class="skip" href="#main">${t('Skip to content','К содержанию')}</a>
<header><div class="wrap head"><div class="wordmark"><a class="home" href="#top" aria-label="${name}">${brand}</a>
<button class="hold" type="button" hidden title="${t('Pause motion','Остановить анимации')}" aria-label="${t('Pause motion','Остановить анимации')}" data-play="${t('Resume motion','Включить анимации')}" aria-pressed="false">
<svg viewBox="0 0 20 20" aria-hidden="true"><path class="pause" d="M5 4h3.5v12H5zm6.5 0H15v12h-3.5z"/><path class="play" d="M5 3v14l11-7z"/></svg>
</button></div>
<nav id="nav" aria-label="${t('Main','Разделы')}"><a href="#about">${pageTitle}</a><a href="#journey">${journey}</a><a href="#projects">${work}</a><a href="#media">${press}</a><a href="#courses">${study}</a></nav>
<div class="tools"><div class="language"><a lang="en" hreflang="en" href="/" ${ru?'':'aria-current="page"'}>EN</a><span>/</span><a lang="ru" hreflang="ru" href="/ru/" ${ru?'aria-current="page"':''}>RU</a></div>
<a class="pill" href="#contact">${contact} ${arrow}</a>
<button class="mobile" type="button" aria-label="${t('Menu','Меню')}" aria-controls="nav" aria-expanded="false"><span></span><span></span></button></div><span aria-hidden="true" class="read-progress"></span></div></header>
<main id="main" class="wrap">
<section class="hero" aria-labelledby="name">
<div class="hero-text">
<p class="role"><span class="spark" aria-hidden="true">${Array.from({length:6},()=>'<i></i>').join('')}</span><a class="case-link" href="${routes[lang]}">${role} ${arrow}</a></p>
<h1 id="name">${name.split(' ').map((word,i)=>`<span class="name-line"><span>${word}${i?'<span class="period"></span>':''}</span></span>`).join(' ')}</h1>
<p class="intro">${intro}</p>
<div class="actions"><a class="pill primary" href="${company}">${t('Explore GPUniq','Открыть GPUniq')} ${arrow}</a><div class="icons">${buttons}</div></div></div>
<figure class="portrait"><div><img src="/egor-kalinin-laptop.webp" width="1320" height="1270" alt="${alt}" fetchpriority="high"></div></figure>
</section>
<section class="split about reveal" id="about">${label(1,pageTitle)}
<div><h2>${about.replace(/13|19/g,n=>`<span class="age">${n}<svg aria-hidden="true" viewBox="0 0 90 23" fill="none"><path pathLength="1" d="M3 15Q32 4 85 5Q40 9 27 17Q50 12 72 14"/></svg></span>`)}</h2><p>${biography}</p></div></section>
<section id="journey" class="split journey reveal" aria-labelledby="journey-title">
<div class="rail"><div class="journey-aside">${label(2,journey)}${machine(roadmap.length)}${pager}</div></div>
<div><h2 id="journey-title">${t('From bots to GPUniq','От ботов до GPUniq')}</h2>
<div class="era" aria-label="${t('Jump to a chapter','Перейти к главе')}" role="group">
${[['first-code',t('First steps','Начало')],['fastnetwork','2022'],['generext','2024'],['statgram','2025'],['gpuniq-cloud','GPUniq'],['providers','2026'],['next',t('Next','Планы')]].map(([id,name])=>`<a href="#${id}">${name}</a>`).join('')}
</div>
<div class="reading"><button hidden class="read-all" type="button" data-expand="${t('Read the full story','Читать целиком')}" data-collapse="${t('Collapse all','Свернуть всё')}" data-single="${t('One at a time','По одной главе')}" aria-controls="chapters" aria-expanded="false">${t('Read the full story','Читать целиком')}</button></div>
<div class="chapter-bar"><button type="button" class="contents-open" aria-haspopup="dialog" aria-controls="contents">
<svg aria-hidden="true" width="18" height="18" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"><path d="M6.5 4H18M6.5 10H18M6.5 16H18M2 4h.2M2 10h.2M2 16h.2"/></svg>${t('Chapters','Все главы')}</button></div>
<div class="steps" id="chapters">${trail}</div>
<a class="read-next" href="#projects" data-end="${work}"><span>${t('Next','Далее')}</span><b></b>${arrow}</a>
</div></section>
<section class="split projects reveal" id="projects">${label(3,work)}<div><h2 class="sr">${svgTitle}</h2>${cards}</div></section>
<section class="split media reveal" id="media">${label(4,press)}<div><h2>${t('Press, writing & video','Интервью, статьи и видео')}</h2>${spotlight}${journal}
<a class="press" href="https://itsnew.ru/services/gpuniq.html"><span>ITSNEW</span>${t('GPUniq platform overview','Обзор платформы GPUniq')} ${arrow}</a></div></section>
<section class="split courses reveal" id="courses" aria-labelledby="courses-title"><div class="course-rail"><div>${label(5,study)}<button type="button" class="deck" hidden aria-label="${t('View certificate','Открыть сертификат')}"></button></div></div>
<div><h2 id="courses-title">${t('Coursera certificates','Сертификаты Coursera')}</h2>
<ul class="certificates">${certificates}</ul></div></section>
</main>
<footer id="contact"><div class="wrap">
<div class="split contact"><div>${label(6,t('Contact','Контакты'))}${coil()}</div><div><h2>${t('Let’s talk','На связи')}<span class="period"></span></h2>
<div class="actions"><a class="pill light" href="${social.Telegram}">Telegram ${arrow}</a><a class="inline" href="${call}">${t('Book a call','Назначить встречу')} ${arrow}</a></div>
<nav aria-label="${t('Public profiles','Профили')}">${profiles}</nav></div></div>
<div class="bottom"><span>© ${name} 2026</span><button class="privacy" hidden type="button" aria-haspopup="dialog">${t('Privacy','Приватность')}</button><a href="#top">${t('Back to top','Наверх')} ${arrow}</a></div></div></footer>
${chapters}
${privacyDialog(lang)}
<dialog class="viewer" aria-label="${t('Preview','Просмотр')}">
<button type="button" aria-label="${t('Close','Закрыть')}" autofocus><svg aria-hidden="true" width="22" height="22" viewBox="0 0 22 22"><path d="m4 4 14 14M18 4 4 18" stroke="currentColor" stroke-width="1.7"/></svg></button>
<div class="viewer-frame"></div>
<a class="viewer-proof inline" href="#courses" hidden>${verify} ${arrow}</a>
</dialog>
</body></html>`;
}
for (const lang of ['en','ru']) writeFileSync('dist'+paths[lang]+'index.html',render(lang));
for(const lang of ['en','ru']){
 const dir='dist'+routes[lang];
 mkdirSync(dir,{recursive:true});
 writeFileSync(dir+'index.html',productPage(lang,{css,caseCss,caseJs,analytics,privacy:privacyDialog(lang)}));
}
writeFileSync('dist/gpuniq/links.txt',linkFile);
const caseXML=caseAlternates.replaceAll('<link','<xhtml:link').replaceAll('>','/>');
const altXML=alternates.replaceAll('<link','<xhtml:link').replaceAll('>','/>');
const imageXML=[photo,...journeyPhotos(content(false).roadmap).map(image=>origin+image.src)]
  .map(url=>`<image:image><image:loc>${url}</image:loc></image:image>`).join('\n');
writeFileSync('dist/sitemap.xml',`<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">
${['/','/ru/'].map(p=>`<url><loc>${origin+p}</loc>
${altXML}
${imageXML}</url>`).join('\n')}
${['en','ru'].map(lang=>`<url><loc>${origin+routes[lang]}</loc>
${caseXML}</url>`).join('\n')}
</urlset>`);
writeFileSync('dist/404.html',`<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>404 — Egor Kalinin</title><link rel="stylesheet" href="${css}"></head><body><main class="wrap error"><h1>404<span class="period"></span></h1><p>Page not found / Страница не найдена</p><a class="pill" href="/">Egor Kalinin ${arrow}</a> <a class="pill" href="/ru/" lang="ru">Егор Калинин ${arrow}</a></main></body></html>`);
