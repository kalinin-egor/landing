import {milestones} from './roadmap.mjs';
import {readFileSync} from 'node:fs';
import {brand,arrow} from './art.mjs';
import {processor} from './processor.mjs';
import {content,company} from './content.mjs';
const read = path=>JSON.parse(readFileSync(path,'utf8'));
const featured=read('gpuniq-links.json');
const index=read('gpuniq-index.json');
const escape=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const origin='https://kalinin.ai';
const docs='https://docs.gpuniq.com/';
export const routes={en:'/gpuniq/',ru:'/ru/gpuniq/','x-default':'/gpuniq/'};
export const alternates=Object.entries(routes).map(([lang,path])=>`<link rel="alternate" hreflang="${lang}" href="${origin+path}">`).join('\n');
const source=(url,label)=>`<a href="${escape(url)}" class="cite">${escape(label)}${arrow}</a>`;
const refByName=new Map(featured.flatMap(g=>g[3].map(([k,url])=>[k,url])));
const fmt=(date,lang,day=true)=>new Date(date+'T12:00Z').toLocaleDateString(lang==='ru'?'ru-RU':'en-GB',{timeZone:'UTC',year:'numeric',month:'long',...(day?{day:'numeric'}:{})});
const extra=[
 ['docs','Документация и API','Documentation and API'],
 ['models','Карточки моделей','Model pages'],
 ['hardware','Цены на видеокарты','GPU pricing'],
 ['memory','Расчёты видеопамяти','VRAM estimates'],
 ['guides','Статьи команды','Articles from our team'],
 ['other','Другие страницы продукта','Other product pages']
];
const primary=new Set(featured.flatMap(g=>g[3].map(row=>row[1])));
const entries=index.paths.filter(p=>!primary.has('https://gpuniq.com'+p)).map(path=>{
 const [,parent,...segments]=path.split('/');
 const id=({models:'models',blog:'guides',statistics:'hardware','vram-calculator':'memory'})[parent]||'other';
 return [id,'https://gpuniq.com'+path,segments.length&&id!=='other'?segments.join(' / '):path.slice(1)];
});
for(const path of index.docs)if(!primary.has(docs+path))entries.push(['docs',docs+path,path]);
export const allLinks=[...primary,...entries.map(row=>row[1])];
export const linkFile=allLinks.join('\n')+'\n';
function directory(lang){
 const ru=lang==='ru',t=(en,r)=>ru?r:en;
 const head=t('Links','Ссылки');
 const groups=featured.map(([id,r,e,items],i)=>`<details class="shelf" data-group="${id}" ${i===0?'open':''}>
 <summary><span>${t(e,r)}</span><small>${items.length}</small><b aria-hidden="true"></b></summary>
 <div class="results">${items.map(([title,url,ruNote,enNote,ruTitle=title])=>`<a class="resource" href="${escape(url)}" rel="external">
 <strong>${escape(t(title,ruTitle))}</strong><span>${escape(t(enNote,ruNote))}</span><small>${new URL(url).hostname.replace(/^www\./,'')}</small>${arrow}</a>`).join('\n')}</div>
 </details>`).join('\n');
 return `<section class="library" id="links" aria-labelledby="links-title">
 <div class="section-name"><span>04</span>${t('Reference','Справочник')}</div>
 <div><h2 id="links-title">${head}<span class="period"></span></h2>
 <p class="sub">${t('My posts, project pages and third-party listings. Catalogs can lag behind the product. For current pricing, check the marketplace or the model catalog.','Мои публикации, страницы продукта и сторонние каталоги. Цены в каталогах могут устареть. Актуальные тарифы смотри на площадке аренды и в списке моделей GPUniq.')}</p>
 <div class="find" hidden><label><svg width="22" height="22" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="10" cy="10" r="7"/><path d="m15 15 6 6"/></svg><input type="search" autocomplete="off" maxlength="100" id="query" placeholder="${t('Search by name, domain or model','Название, сайт или модель')}" aria-label="${t('Find a link','Найти ссылку')}"></label>
 <select id="filter" aria-label="${t('Category','Категория')}"><option value="">${t('All categories','Все разделы')}</option>${[...featured,...extra].map(([id,r,e])=>`<option value="${id}">${t(e,r)}</option>`).join('')}</select></div>
 <div class="library-note"><span id="count" aria-live="polite">${t('Featured links','Основные ссылки')} · ${primary.size}</span>
 <a href="/gpuniq/links.txt" download="GPUniq-${index.date}.txt">${t('Download all','Скачать все')} · TXT ↓</a></div>
 <button id="clear" type="button" hidden>${t('Clear filters','Сбросить фильтры')} ×</button>
 <div id="featured">${groups}</div>
 <div class="more-links" hidden><h3>${t('Product index','Указатель по продукту')}</h3><p>${t('From the GPUniq sitemap and documentation index. Entries use the original URL names.','По карте сайта GPUniq и указателю документации. Названия взяты из адресов страниц.')}</p>
 ${extra.map(([id,r,e])=>`<details class="shelf" data-group="${id}"><summary><span>${t(e,r)}</span><small>${entries.filter(x=>x[0]===id).length}</small><b aria-hidden="true"></b></summary><div class="results"></div></details>`).join('')}</div>
 <p id="empty" hidden>${t('Nothing found. Try a shorter name or a different category.','Ничего не найдено. Попробуй сократить запрос или сменить раздел.')}</p>
 <p class="edition">${t('Compiled','Собрано')} <time datetime="${index.date}">${fmt(index.date,lang)}</time> · <a href="https://gpuniq.com/sitemap.xml">Sitemap</a> · <a href="https://docs.gpuniq.com/llms.txt">${t('Docs index','Оглавление документации')}</a></p>
 <script type="application/json" id="index-data">${JSON.stringify(entries).replaceAll('<','\\u003c')}</script></div></section>`;
}
function workflows(t){
 const items=[
 [t('Run my own code','Запустить свой код'),t('Train a model on a rented GPU','Обучить модель на облачной видеокарте'),
 t('A training script needs a GPU, a container and somewhere to store weights. Start with the VRAM calculator. Then choose a machine by price, memory and region on the marketplace, or give Dex Cloud the GPU type and let it find a server.','Для обучения нужны видеокарта, окружение и место для весов модели. Сначала оцени объём видеопамяти в калькуляторе. Затем выбери сервер по цене, памяти и региону на маркетплейсе или укажи тип видеокарты в Dex Cloud. Сервис сам подберёт машину.'),
 t('Launch a Docker image, connect over SSH and run your script. Save datasets and checkpoints on a persistent volume so they survive a restart. GPU Burst can request multiple machines and accept fallback GPU types when your first choice is unavailable.','Запусти Docker-контейнер, подключись по SSH и выполни скрипт. Данные и контрольные точки можно хранить на отдельном диске, который переживёт перезапуск. Для параллельных задач GPU Burst подберёт несколько машин и учтёт запасные варианты, если нужных карт нет.'),
 [[company+'vram-calculator',t('Estimate VRAM','Оценить память')],[company+'search',t('Find a GPU','Выбрать GPU')],[docs+'gpu-burst','GPU Burst'],[docs+'volumes',t('Volumes','Диски')]]],
 [t('Use a model','Вызвать модель'),t('Generate a video through the API','Сгенерировать видео по API'),
 t('If you need a finished clip, pick a model in the catalog. Send a description or a starting image, keep the job ID and use it to check when the video is ready. GPUniq runs the model and reports the cost of the request.','Если нужен готовый ролик, выбери модель в каталоге. Передай описание сцены или первый кадр, сохрани идентификатор задачи и по нему проверь, когда видео будет готово. GPUniq запустит модель и покажет стоимость запроса.'),
 t('The same key works for chat, images, embeddings and video. Existing text applications can use OpenAI or Anthropic request formats. The model determines the billing unit, from input and output tokens to an image or a second of video.','Один ключ подходит для чата, изображений, эмбеддингов и видео. Для текстовых моделей есть интерфейсы, совместимые с OpenAI и Anthropic. Единица оплаты зависит от модели. Это могут быть входные и выходные токены, изображение или секунда видео.'),
 [[company+'models',t('Models and prices','Модели и цены')],[docs+'llm/video',t('Video API','Видео по API')],[docs+'llm/openai-compat',t('Compatibility','Совместимость')],[company+'chat',t('Open chat','Открыть чат')]]],
 [t('Connect my tools','Подключить инструменты'),t('Work from the terminal or editor','Работать в терминале и редакторе'),
 t('I published the Python package so developers could manage infrastructure from their own code. Use the SDK to automate a workload or the gg command line tool to list rentals and connect to a machine.','Я выпустил пакет для Python, чтобы разработчики могли управлять инфраструктурой прямо из кода. Через SDK можно автоматизировать запуск задач, а через утилиту gg в терминале посмотреть список арендованных машин и подключиться к серверу.'),
 t('The VS Code and Cursor extension finds calls to model APIs and previews the changes needed to route them through GPUniq. The public MCP server lets a coding agent compare GPU prices and availability. It cannot manage your account.','Расширение для VS Code и Cursor находит в проекте вызовы моделей и показывает, как изменится код при переходе на GPUniq. Через публичный MCP-сервер ИИ-агент может сравнить цены и наличие видеокарт. Доступа к аккаунту у него нет.'),
 [[docs+'sdk','Python SDK'],[company+'cli','CLI'],[refByName.get('Visual Studio Marketplace'),t('Extension','Расширение')],[company+'mcp','MCP']]]
 ];
 return `<section id="product" class="product"><h2 class="section-name"><span>01</span>${t('Product','Продукт')}</h2>
 <div><h2>${t('What do you want to do?','Что хочешь сделать?')}</h2>
 <p class="sub">${t('Rent a GPU by the second when you need control over the code and environment. For a ready-made model, pay for each API call. Both come out of one balance.','Если ты запускаешь свой код, можно арендовать видеокарту с посекундной оплатой. Если нужна готовая модель, достаточно оплатить запрос по API. Для обоих вариантов у тебя один баланс.')}</p>
 <div class="modes" hidden>${items.map(([button],i)=>`<button type="button" aria-pressed="${!i}" aria-controls="task-${i}">${button}</button>`).join('')}</div>
 ${items.map(([,title,a,b,links],i)=>`<article class="workflow" id="task-${i}"><h3>${title}</h3><p>${a}</p><p>${b}</p><div class="refs">${links.map(args=>source(...args)).join('')}</div></article>`).join('')}
 <aside class="economics"><h3>${t('What does a GPU hour cost?', 'Сколько стоит час на GPU?')}</h3>
 <p>${t('The cheapest listing for an H100 might be a single machine that disappears before you finish budgeting. Our price index also shows the median of current offers for that GPU. These are prices on GPUniq, so you can compare them with other providers’ quotes.','Самой дешёвой H100 может оказаться одна свободная машина. Пока ты считаешь бюджет, её уже арендуют. Поэтому в индексе цен мы показываем и медиану по доступным предложениям для каждой модели. Индекс отражает цены на площадке GPUniq.')}</p>
 <p>${t('Once a machine is running, GPUniq monitors it and takes snapshots. If the host fails, the platform can move the workload to another machine. For a long training run, save checkpoints in your own script to preserve the model’s progress.','После запуска GPUniq следит за состоянием машины и делает снимки диска. При сбое платформа может перенести задачу на другой сервер. Для долгого обучения важно, чтобы сам скрипт регулярно сохранял веса модели и состояние оптимизатора.')}</p>
 <div class="refs">${source(company+'gpu-price-index',t('Price index','Индекс цен'))}${source(company+'statistics',t('Available GPUs','Наличие GPU'))}${source(company+'about',t('How it works','Как это устроено'))}</div></aside>
 </div></section>`;
}
function history(lang,t,home){
 return `<section id="story" class="story"><h2 class="section-name"><span>02</span>${t('My story','Моя история')}</h2>
 <div><h2>${t('How I got here','Как я пришёл к GPUniq')}</h2>
 <p>${t('At 13 I was writing small scripts. By 18 I was running Generext, a studio building websites and Telegram bots, while studying at Moscow Polytechnic. That December I told Forbes Young about a week when we shipped projects for seven clients.','В 13 лет я писал небольшие скрипты. В 18 уже руководил студией Generext и учился в Московском Политехе. В декабре 2024 года я рассказал Forbes Young о неделе, за которую мы запустили сайты и Telegram-ботов для семи клиентов.')}</p>
 <p>${t('At Beri Zaryad! I led the team that made it possible to rent a power bank through a messaging app without a separate download. I later built Personiqo as CTO with Kostya Shatokha and worked on an AI agent at Stormy, a YC S25 startup. With GPUniq I wanted a developer to go from a training script to a running GPU without first buying a server.','В «Бери заряд!» я вёл направление аренды пауэрбанков без скачивания приложения. Взять пауэрбанк можно было прямо в мессенджере. Позже мы с Костей Шатохой строили Personiqo, где я был CTO. В Stormy из летнего набора Y Combinator 2025 года я работал над ИИ-агентом. А в GPUniq хотел дать разработчику возможность запустить свой скрипт обучения без покупки сервера.')}</p>
 <div class="refs">${source(refByName.get('Forbes Young'),'Forbes Young')}${source(home+'#journey',t('My full journey','Весь мой путь'))}</div>
 </div></section>`;
}
function recoveryExample(t){
 return `<figure class="recovery" id="recovery" aria-labelledby="recovery-caption" hidden>
 <figcaption id="recovery-caption">${t('Example · 1,000 training steps','Пример · 1 000 шагов обучения')}</figcaption>
 <div class="experiment">
 <div><label for="failure">${t('Stop after step','Сбой после шага')} <b id="stop-step">760</b></label>
 <input id="failure" type="range" min="10" max="990" value="760" step="10"></div>
 <label for="interval">${t('Save progress','Сохранять прогресс')}
 <select id="interval">${[50,100,250,500].map(n=>`<option value="${n}" ${n===100?'selected':''}>${t('Every '+n+' steps','Каждые '+n+' шагов')}</option>`).join('')}</select></label>
 </div>
 <div class="runs" aria-hidden="true">
 <div class="lane"><span>GPU 1</span><div class="track"><i class="saved"></i><i class="repeat"></i></div></div>
 <div class="lane"><span>GPU 2</span><div class="track"><i class="repeat"></i><i class="finish"></i></div></div>
 <div class="scale"><span>0</span><span>250</span><span>500</span><span>750</span><span>1 000</span></div>
 </div>
 <div class="readout"><output for="failure interval" id="restart" aria-live="polite"></output>
 <button id="replay" type="button"><svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true"><path d="M2 1 13 7 2 13Z" fill="currentColor"/></svg>${t('Replay','Показать заново')}</button></div>
 <p class="assumption">${t('Orange marks the steps that run twice. This example assumes instant saves and excludes the wait for a new GPU.','Оранжевым выделены шаги, которые придётся повторить. В этом примере сохранение происходит мгновенно. Время поиска новой GPU не учитываем.')}</p>
 </figure>`;
}
function timeline(lang,t){
 const rows=milestones(t);
 const when=t('All years','Все годы');
 const years=[...new Set(rows.map(([date])=>date.slice(0,4)))];
 const topics=[...new Set(rows.map(([,topic])=>topic))];
 const options=items=>items.map(v=>`<option value="${v}">${v}</option>`).join('');
 const path=[
  [t('Save the run','Сохранить прогресс'),t('Record the model weights, optimizer state and step number together. An interrupted write should leave the previous checkpoint usable.','Записывать веса, состояние оптимизатора и номер шага вместе. Если запись прервётся, предыдущая контрольная точка должна остаться пригодной для загрузки.')],
  [t('Find a compatible machine','Подобрать замену'),t('Check that the replacement GPU has enough memory and that the same container can run there. Mount the saved data before starting the process.','Проверить, хватит ли памяти на другой видеокарте и сможет ли она запустить тот же контейнер. Подключить диск с сохранёнными данными до старта процесса.')],
  [t('Test the next step','Проверить следующий шаг'),t('Interrupt a test run on purpose. On the new GPU, compare the step counter and training loss against an uninterrupted run and check for duplicate work.','Специально остановить тестовое обучение. На другой GPU сверить номер шага и ошибку модели с непрерывным запуском. Проверить, что уже завершённые шаги не повторяются.')]
 ];
 return `<section id="roadmap" class="timeline" aria-labelledby="road-title">
 <div class="section-name"><span>03</span>${t('Roadmap','Хронология')}</div>
 <div><h2 id="road-title">${t('Building GPUniq','Как рос GPUniq')}</h2>
 <p class="sub">${t('Product releases, technical decisions and a few milestones for the company. Open an entry to see what changed and where it was published.','Здесь собраны релизы, технические решения и важные события в компании. Открой любой этап, чтобы прочитать подробности и перейти к источнику.')}</p>
 <div class="road-controls" hidden>
 <select id="road-year" aria-label="${t('Year','Год')}"><option value="">${when}</option>${options(years)}</select>
 <select id="road-topic" aria-label="${t('Topic','Направление')}"><option value="">${t('All topics','Все направления')}</option>${options(topics)}</select>
 <button id="road-expand" type="button" aria-controls="road-rows" aria-expanded="false">${t('Expand all','Развернуть всё')}</button></div>
 <div class="road-meta"><output id="road-count" aria-live="polite">${t('Milestones','Этапы')} · ${rows.length}</output><a href="#plans">${t('What’s next','Что дальше')} ↓</a></div>
 <ol id="road-rows">${rows.map(([date,topic,title,body,...refs],i)=>`<li data-year="${date.slice(0,4)}" data-topic="${topic}">
 <details id="release-${date}" ${i===0||date==='2025-12-02'||i===rows.length-1?'open':''}>
 <summary><time datetime="${date}">${fmt(date,lang)}</time><span>${title}</span><i aria-hidden="true"></i></summary>
 <div class="road-text"><small>${topic}</small><p>${body}</p><div class="refs">${refs.map(pair=>source(...pair)).join('')}<a class="milestone-link" href="#release-${date}">${t('Link to this entry','Ссылка на этап')}</a></div></div>
 </details></li>`).join('\n')}</ol>
 <p id="no-rows" hidden>${t('No entries match these filters. Choose another year or topic.','Для этой комбинации нет записей. Выбери другой год или направление.')}</p>
 <div id="plans"><p class="next-label">${t('Next · research goal','В планах · инженерная задача')}</p>
 <h3>${t('Resume training on a different GPU','Продолжить обучение на другой GPU')}</h3>
 <p class="sub">${t('If a GPU goes offline, I want another one to pick up the job from the last checkpoint. The more often you save, the less work you risk losing. This is a goal with no release date yet.','Если машина отключится, я хочу перенести обучение на другую видеокарту и продолжить с последней контрольной точки. Чем чаще сохраняется модель, тем меньше работы можно потерять. Срока выпуска пока нет.')}</p>
 ${recoveryExample(t)}
 <ol>${path.map(([name,detail])=>`<li><strong>${name}</strong><p>${detail}</p></li>`).join('')}</ol>
 </div></div></section>`;
}
export function productPage(lang,{css,caseCss,caseJs,analytics,privacy}){
 const ru=lang==='ru',t=(en,r)=>ru?r:en;
 const home=ru?'/ru/':'/';
 const {name}=content(ru);
 const title=t('GPUniq — Cloud GPUs and AI APIs | Egor Kalinin','GPUniq — аренда GPU и API для ИИ | Егор Калинин');
 const description=t('How I built GPUniq, a marketplace for cloud GPUs and a unified AI model API. Product history, documentation, software and external profiles.','Как я основал GPUniq. Аренда облачных GPU, API моделей ИИ и инструменты разработчика. История продукта, документация, публикации и каталоги.');
 const url=origin+routes[lang],image=origin+'/gpuniq-'+lang+'.jpg';
 const schema={'@context':'https://schema.org','@graph':[
  {'@type':'WebPage','@id':url+'#page',url,name:title,inLanguage:lang,description,dateModified:index.date,image,author:{'@id':origin+'/#egor'},mainEntity:{'@id':origin+'/#gpuniq'},breadcrumb:{'@id':url+'#crumbs'},citation:featured.slice(0,2).flatMap(g=>g[3].map(row=>row[1]))},
  {'@type':'BreadcrumbList','@id':url+'#crumbs',itemListElement:[name,'GPUniq'].map((n,i)=>({'@type':'ListItem',position:i+1,name:n,item:i?url:origin+home}))},
  {'@type':'Organization','@id':origin+'/#gpuniq',name:'GPUniq',url:company,foundingDate:'2025',founder:{'@id':origin+'/#egor'},sameAs:['https://github.com/GPUniq','https://wellfound.com/company/gpuniq','https://getlatka.com/companies/gpuniq']},
  {'@type':'Person','@id':origin+'/#egor',name,url:origin+home,jobTitle:t('Founder and CEO','Основатель и CEO'),worksFor:{'@id':origin+'/#gpuniq'}}
 ]};
 return `<!doctype html>
<html lang="${lang}"><head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${title}</title>
<meta name="author" content="${name}"><meta name="description" content="${description}">
<meta name="robots" content="index,follow,max-image-preview:large,max-snippet:-1">
<link rel="canonical" href="${url}">
${alternates}
<meta property="og:title" content="${title}"><meta property="og:url" content="${url}"><meta property="og:type" content="website">
<meta property="og:description" content="${description}"><meta property="og:site_name" content="${name}">
<meta property="og:locale" content="${t('en_US','ru_RU')}"><meta property="og:image" content="${image}">
<meta property="og:image:width" content="1200"><meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image"><meta name="twitter:image" content="${image}">
<link rel="icon" href="/icon.svg" type="image/svg+xml">
<link rel="preload" href="/fonts/inter-latin.woff2" as="font" type="font/woff2" crossorigin>
${ru?'<link rel="preload" href="/fonts/inter-cyrillic.woff2" as="font" type="font/woff2" crossorigin>':''}
<link rel="stylesheet" href="${css}"><link rel="stylesheet" href="${caseCss}">
<script type="application/ld+json">${JSON.stringify(schema).replaceAll('<','\\u003c')}</script>
<script defer src="${caseJs}"></script><script defer src="${analytics}"></script>
</head><body class="case" id="top">
<a class="skip" href="#main">${t('Skip to content','К содержанию')}</a>
<header><div class="head wrap">
<a class="return" href="${home}" aria-label="${name} — ${t('Home','Главная')}">${brand}<span>${name}</span></a>
<nav aria-label="${t('Page navigation','Разделы страницы')}"><a href="#product">${t('Product','Продукт')}</a><a href="#story">${t('History','История')}</a><a href="#roadmap">${t("Roadmap","Этапы")}</a><a href="#links">${t('Links','Ссылки')}</a></nav>
<div class="tools"><div class="language"><a hreflang="en" lang="en" href="/gpuniq/" ${!ru?'aria-current="page"':''}>EN</a><span>/</span><a hreflang="ru" lang="ru" href="/ru/gpuniq/" ${ru?'aria-current="page"':''}>RU</a></div>
<a class="pill" href="${home}">${arrow} ${t('Home','Главная')}</a></div>
<span class="read-progress" aria-hidden="true"></span></div></header>
<main class="wrap" id="main"><div class="lead">
<div><p class="by">${name} <i></i> ${t('Founder & CEO','Основатель и CEO')}</p>
<h1>GPUniq<span class="period"></span></h1>
<p class="dek">${t('I founded GPUniq at 19. We bring GPUs from different providers into one marketplace and give developers a single API for AI models.','В 19 лет я основал GPUniq. Мы собрали видеокарты разных поставщиков на одной площадке и сделали единый API для работы с моделями ИИ.')}</p>
<div class="actions"><a class="pill primary" href="${company+(ru?'ru':'')}">${t('Visit GPUniq','Открыть GPUniq')} ${arrow}</a>
<a class="inline" href="#roadmap">${t('Roadmap','Этапы')} <span>↓</span></a>
<a class="inline" href="#links">${t('All links','Все ссылки')} <span>↓</span></a></div></div>
<button type="button" class="assembly" aria-pressed="false" aria-label="${t('Assemble the chip','Собрать чип')}" disabled>${processor()}<span hidden data-open="${t('Expand','Разобрать')}">${t('Assemble','Собрать')}</span></button>
</div>
${workflows(t)}
${history(lang,t,home)}
${timeline(lang,t)}
${directory(lang)}</main>
<footer><div class="wrap"><div class="bottom"><a href="${home}">© ${name} 2026</a><button class="privacy" hidden type="button" aria-haspopup="dialog">${t('Privacy','Приватность')}</button><a href="#top">${t('Back to top','Наверх')} ${arrow}</a></div></div></footer>
${privacy}
</body></html>`;
}
