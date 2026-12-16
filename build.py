import json
from pathlib import Path
base='https://kalinin.ai'
links=['https://github.com/kalinin-egor','https://vc.ru/id5635631','https://t.me/kalinin_ceo']
for ru in [False,True]:
 def t(a,b):return b if ru else a
 name=t('Egor Kalinin','Егор Калинин')
 lang=t('en','ru')
 url=base+t('/','/ru/')
 title=name+t(' — Founder of GPUniq',' — Основатель GPUniq')
 bio=t('I build GPUniq, a platform where developers rent GPUs and run AI models through a single API.','Я создаю GPUniq — платформу, где разработчики арендуют GPU и запускают модели ИИ через единый API.')
 roadmap=[
 ('2025',t('GPU rentals','Аренда GPU'),t('I started GPUniq so developers could pick a GPU and launch a container without buying hardware.','Я запустил GPUniq, чтобы разработчики могли выбрать видеокарту и запустить контейнер без покупки оборудования.')),
 ('2026',t('One API for AI models','Единый API для моделей ИИ'),t('We added a common interface for text and video models. Teams can try another model without rebuilding their integration.','Мы добавили общий интерфейс для генерации текста и видео. Команды могут менять модели без переделки всей интеграции.')),
 (t('Now','Сейчас'),t('Service reliability','Стабильность сервиса'),t('My focus is spotting failed launches earlier and showing developers what happened to each request.','Сейчас я работаю над тем, чтобы раньше замечать сбои при запуске и показывать разработчику, что произошло с запросом.')),
 (t('Next','В планах'),t('Recovery across providers','Перенос задач между провайдерами'),t('The goal is to resume a job on another GPU from its last checkpoint when a machine goes offline.','Хочу, чтобы при отключении сервера задачу можно было продолжить на другой GPU с последней контрольной точки.'))]
 rows=''.join(f'<article><time>{a}</time><div><h3>{b}</h3><p>{c}</p></div></article>' for a,b,c in roadmap)
 schema={'@context':'https://schema.org','@type':'ProfilePage','url':url,'mainEntity':{'@type':'Person','@id':base+'/#egor','name':name,'alternateName':t('Егор Калинин','Egor Kalinin'),'url':base+'/','image':base+'/egor.jpg','sameAs':links,'jobTitle':'Founder','worksFor':{'@type':'Organization','name':'GPUniq','url':'https://gpuniq.com/'}}}
 html=f'''<!doctype html>
<html lang="{lang}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>{title}</title><meta name="description" content="{bio}">
<link rel="canonical" href="{url}">
<link rel="alternate" hreflang="en" href="{base}/"><link rel="alternate" hreflang="ru" href="{base}/ru/"><link rel="alternate" hreflang="x-default" href="{base}/">
<meta property="og:title" content="{title}"><meta property="og:description" content="{bio}"><meta property="og:image" content="{base}/egor.jpg"><meta property="og:url" content="{url}"><meta property="og:type" content="profile">
<link rel="stylesheet" href="/style.css"><link rel="icon" href="/icon.svg">
<script type="application/ld+json">{json.dumps(schema,ensure_ascii=False)}</script></head>
<body><header><a class="brand" href="#top">ek<span>.</span></a><nav><a href="#roadmap">{t('Roadmap','Планы')}</a><a href="#contact">{t('Contact','Связь')}</a><a class="lang" href="{t('/ru/','/')}" hreflang="{t('ru','en')}">{t('RU','EN')}</a></nav></header>
<main id="top"><section class="hero"><div><small><i></i>{t('Founder & engineer','Основатель и инженер')}</small>
<h1>{name.replace(' ','<br>')}<span>.</span></h1><p>{bio}</p>
<div class="actions"><a class="cta" href="https://gpuniq.com/">GPUniq <b><em aria-hidden="true"></em></b></a><a href="{links[0]}">GitHub <em aria-hidden="true"></em></a></div></div>
<figure><img src="/egor.jpg" alt="{name}" width="460" height="460" fetchpriority="high"><div class="star" aria-hidden="true"></div></figure></section>
<section class="road" id="roadmap"><div><small><i></i>GPUniq</small><h2>{t('Roadmap','Планы')}</h2></div><div>{rows}</div></section>
<section class="watch"><small>{t('Video journal','Видеодневник')}</small><a href="https://www.youtube.com/watch?v=yPlG6jLfzfc">{t('A day building GPUniq','День из жизни основателя GPUniq')} <b><em aria-hidden="true"></em></b></a></section>
<footer id="contact"><h2>{t('Get in touch','Напиши мне')}<span>.</span></h2><nav><a href="{links[2]}">Telegram <em aria-hidden="true"></em></a><a href="{links[0]}">GitHub <em aria-hidden="true"></em></a><a href="{links[1]}">vc.ru <em aria-hidden="true"></em></a></nav></footer></main></body></html>'''
 Path('dist'+t('','/ru')+'/index.html').write_text(html)
Path('dist/sitemap.xml').write_text('<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">'+''.join(f'<url><loc>{base}{p}</loc><xhtml:link rel="alternate" hreflang="en" href="{base}/"/><xhtml:link rel="alternate" hreflang="ru" href="{base}/ru/"/></url>' for p in ['/','/ru/'])+'</urlset>')
