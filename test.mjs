import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
const read=p=>readFileSync('dist/'+p,'utf8');
const fastNetwork='https://pt.2035.university/project/fastnetwork?active=1';
const sitemap=read('sitemap.xml');
const robots=read('robots.txt');
assert.match(robots,/^Sitemap: https:\/\/kalinin\.ai\/sitemap\.xml$/m);
for(const [lang,p] of [['en','/'],['ru','/ru/']]){
  const page=read(p.slice(1)+'index.html');
  const url='https://kalinin.ai'+p;
  assert.ok(page.includes('<html lang="'+lang+'">'));
  assert.ok(page.includes('<link rel="canonical" href="'+url+'">'));
  assert.ok(sitemap.includes('<loc>'+url+'</loc>'));
  assert.equal(page.match(/<h1 /g)?.length,1);
  assert.equal(page.match(/<link rel="alternate" hreflang=/g)?.length,3);
  assert.ok(page.includes('yandex-verification'));
  assert.match(page,/<script defer src="\/insights-[a-f0-9]{10}\.js">/);
  assert.ok(page.includes('id="privacy"') && page.includes('id="optout"'));
  const graph=JSON.parse(page.match(/<script type="application\/ld\+json">(.+?)<\/script>/)[1])['@graph'];
  for(const type of ['ProfilePage','Person','Organization','ImageObject']) assert.ok(graph.some(x=>x['@type']===type));
  assert.equal(graph[0].mainEntity['@id'],graph[1]['@id']);
  assert.equal(graph[0].url,url);
  const feature = graph[1].subjectOf;
  assert.equal(feature.url, 'https://www.instagram.com/p/DDSHSjsCTXe/');
  assert.equal(feature.publisher.name,'Forbes Young');
  assert.equal(feature.datePublished,'2024-12-07');
  assert.equal(page.split('href="'+feature.url+'"').length-1,2);
  assert.ok(!graph[0].hasPart.some(item=>item.url===feature.url));
  const milestones = Array.from(page.matchAll(/<details id="([^"]+)"/g), m=>m[1]);
  assert.equal(milestones.length,25);
  const directory=page.split('<ol class="chapter-menu">')[1].split('</ol>')[0];
  assert.deepEqual(Array.from(directory.matchAll(/<a href="#([^"]+)">/g),m=>m[1]),milestones);
  const years=Array.from(page.matchAll(/data-year-start="([^"]+)">(\d{4})</g));
  assert.deepEqual(years.map(m=>m[2]),['2021','2022','2023','2024','2025','2026']);
  assert.ok(years.every((m,i)=>milestones.indexOf(m[1])>(i?milestones.indexOf(years[i-1][1]):-1)));
  assert.ok(page.includes('href="#fastnetwork">2022</a>'));
  const fastChapter=page.split('<details id="fastnetwork"')[1].split('</details>')[0];
  assert.ok(fastChapter.includes('href="'+fastNetwork+'"'));
  assert.ok(fastChapter.includes(lang==='ru'?'Фаст нетворк':'FastNetwork'));
  assert.ok(fastChapter.includes('2022') && fastChapter.includes('25 '));
  assert.equal(new Set(milestones).size,milestones.length);
  assert.ok(page.includes('href="'+p+'gpuniq/#roadmap"'));
  assert.ok(milestones.includes('berizaryad') && milestones.includes('personiqo'));
  assert.ok(milestones.indexOf('personiqo')>milestones.indexOf('statgram'));
  for (const [id,who,date] of [['berizaryad','kirill-kulakov','2024-03-21'],['personiqo','kostya-shatokha','2025-07-01']]) {
    const chapter=page.split('<details id="'+id+'"')[1].split('</details>')[0];
    const image=graph[0].hasPart.find(item=>item['@type']==='ImageObject' && item.contentUrl.endsWith(who+'.webp'));
    assert.ok(image && image.caption && chapter.includes(image.caption));
    assert.ok(chapter.includes('src="'+new URL(image.contentUrl).pathname+'"'));
    assert.ok(chapter.includes(who+'-sm.webp') && chapter.includes('datetime="'+date+'"'));
    assert.equal(sitemap.split('<image:loc>'+image.contentUrl+'</image:loc>').length-1,2);
  }
  assert.ok(!sitemap.includes('-sm.webp'));
  assert.equal(milestones.length,new Set(milestones).size);
  assert.ok(page.includes('01 / '+milestones.length));
  assert.equal(page.match(/class="layer l/g).length,5);
  assert.equal(page.match(/data-move=/g).length,2);
  assert.match(page,/<script type="module" src="\/scenes-[a-f0-9]{10}\.js">/);
  assert.ok(page.includes('<canvas class="sculpture" aria-hidden="true">'));
  assert.ok(page.includes('<button class="hold"'));
  const hero=page.split('<figure class="portrait">')[1].split('</figure>')[0];
  assert.doesNotMatch(hero,/<canvas|<button|<svg/);
  assert.ok(hero.includes('src="/egor-kalinin-laptop.webp"'));
  assert.ok(sitemap.includes('<image:loc>'+graph[1].image+'</image:loc>'));
  assert.ok(graph[1].image.endsWith('/egor-kalinin-laptop.webp'));
  const projects=page.split('id="projects">')[1].split('</section>')[0];
  assert.equal(projects.match(/class="project"/g).length,4);
  assert.ok(projects.includes('href="'+fastNetwork+'"><h3>'+(lang==='ru'?'Фаст нетворк':'FastNetwork')+'</h3>'));
  assert.doesNotMatch(projects,/<canvas|<img|<figure|<svg(?![^>]*class="arrow")/);
  assert.ok(page.includes('class="deck" hidden'));
  const graphics=read(page.match(/src="\/(scenes-[^"]+\.js)"/)[1]);
  for(const id of milestones) assert.ok(graphics.includes(`case '${id}':`),id);
  assert.ok(page.includes('id="courses"') && page.includes('href="#courses"'));
  const courses=graph[1].hasCredential;
  assert.equal(courses.length,7);
  const proofLabels=[...page.matchAll(/<a class="proof" [^>]*aria-label="([^"]+)">([\s\S]+?)<\/a>/g)];
  assert.equal(proofLabels.length,courses.length);
  for(const [,label,markup] of proofLabels){
    const text=markup.replace(/<[^>]+>/g,' ').trim().replace(/\s+/g,' ');
    assert.ok(label.startsWith(text),text);
  }
  assert.equal(new Set(courses.map(c=>c.identifier)).size,courses.length);
  assert.ok(!page.includes('my-learning'));
  for(const [tag] of page.matchAll(/<a\s[^>]*>/g)) assert.match(tag,/\shref="[^"]+"/);
  for(const course of courses){
    const {identifier:id,url,dateCreated:date}=course;
    assert.equal(course['@type'],'EducationalOccupationalCredential');
    assert.match(id,/^[A-Z0-9]{12}$/);
    assert.equal(url,'https://www.coursera.org/account/accomplishments/verify/'+id);
    assert.ok(page.includes('href="'+url+'"'));
    assert.ok(page.includes('href="/courses/'+id+'.webp"'));
    assert.ok(page.includes('src="/courses/'+id+'-sm.webp"'));
    assert.ok(page.includes('datetime="'+date+'"'));
  }
  assert.ok(!page.toLowerCase().includes('linkedin.com'));
  const rental=page.split('<details id="berizaryad"')[1].split('</details>')[0];
  assert.ok(rental.includes(lang==='ru'?'вёл направление аренды пауэрбанков без скачивания приложения':'without downloading a separate app'));
  assert.match(rental,lang==='ru'?/ушёл из команды в 2024 году.*того же года «Яндекс» купил сервис/:/left the team in 2024.*That December, Yandex acquired Beri Zaryad!/);
  assert.match(rental,/<a class="inline" href="https:\/\/www\.forbes\.ru\/svoi-biznes\/528222-[^"]+">Forbes /);
  for(const [,path] of page.matchAll(/(?:src|href)="(\/[^"]+)"/g)) assert.ok(existsSync('dist'+path.split('#')[0]),path);
  for(const [,id] of page.matchAll(/href="#([^"]+)"/g)) assert.ok(page.includes('id="'+id+'"'),id);
  assert.ok(existsSync('dist/og-'+lang+'.jpg'));
  console.log(lang+' verified');
}

const indexURLs=read('gpuniq/links.txt').trim().split('\n');
const curated=JSON.parse(readFileSync('gpuniq-links.json','utf8')).flatMap(g=>g[3].map(row=>row[1]));
assert.equal(new Set(curated).size,curated.length);
assert.equal(new Set(indexURLs).size,indexURLs.length);
assert.ok(indexURLs.length>650);
assert.equal((sitemap.match(/<url>/g)||[]).length,4);
for(const link of indexURLs){
  assert.equal(new URL(link).protocol,'https:');
  assert.doesNotMatch(link,/linkedin\.com|\/auth\/|t\.me\/gpuniq$/i);
}
for(const [lang,home] of [['en','/'],['ru','/ru/']]){
  const path=home+'gpuniq/',url='https://kalinin.ai'+path;
  const profile=read(home.slice(1)+'index.html');
  const page=read(path.slice(1)+'index.html');
  assert.ok(profile.includes('class="case-link" href="'+path+'"'));
  assert.ok(profile.includes('class="project" href="'+path+'"'));
  assert.ok(page.includes('class="return" href="'+home+'" aria-label="'+(lang==='ru'?'Егор Калинин — Главная':'Egor Kalinin — Home')+'"'));
  assert.ok(page.includes('<html lang="'+lang+'">'));
  assert.ok(page.includes('<link rel="canonical" href="'+url+'">'));
  assert.ok(sitemap.includes('<loc>'+url+'</loc>'));
  assert.equal(page.match(/<h1>/g)?.length,1);
  assert.equal(page.match(/<link rel="alternate" hreflang=/g)?.length,3);
  const graph=JSON.parse(page.match(/<script type="application\/ld\+json">(.+?)<\/script>/)[1])['@graph'];
  assert.equal(graph[0].url,url);
  assert.equal(graph[0].mainEntity['@id'],'https://kalinin.ai/#gpuniq');
  assert.equal(graph[2].founder['@id'],'https://kalinin.ai/#egor');
  assert.ok(existsSync('dist/gpuniq-'+lang+'.jpg'));
  for(const item of ['product','story','roadmap','plans','road-topic','road-year','road-expand','recovery','failure','interval','replay','restart','links','privacy','optout','query'])assert.ok(page.includes('id="'+item+'"'));
  for(const [,id] of page.matchAll(/href="#([^"]+)"/g))assert.ok(page.includes('id="'+id+'"'),id);
  for(const [,local] of page.matchAll(/(?:src|href)="(\/[^"]+)"/g))assert.ok(existsSync('dist'+local.split('#')[0]),local);
  for(const href of curated)assert.ok(page.includes('href="'+href.replaceAll('&','&amp;')+'"'),href);
  const bio=page.split('data-group="bio"')[1].split('</details>')[0];
  assert.ok(bio.includes('href="'+fastNetwork+'"'));
  assert.ok(bio.includes('<strong>'+(lang==='ru'?'Фаст нетворк':'FastNetwork')+'</strong>'));
  const rows=JSON.parse(page.match(/id="index-data">(.+?)<\/script>/)[1]);
  assert.deepEqual([...curated,...rows.map(row=>row[1])],indexURLs);
  assert.ok(page.includes('2025-07-19')&&page.includes('2025-10-06')&&page.includes('2025-12'));
  const releases=[...page.matchAll(/<details id="release-([\d-]+)"[^>]*>([\s\S]+?)<\/details>/g)];
  const dates=releases.map(([,date])=>date);
  assert.equal(dates.length,25);
  assert.deepEqual(dates,[...new Set(dates)].sort());
  for (const [,date,detail] of releases) {
    assert.equal(new Date(date).toISOString().slice(0,10),date);
    assert.ok(detail.includes('datetime="'+date+'"'));
    assert.ok(detail.includes('class="milestone-link" href="#release-'+date+'"'));
    assert.match(detail,/<a [^>]*href="https:\/\/[^"]+"/);
  }
  assert.equal(page.split('id="plans"')[1].split('</ol>')[0].match(/<li>/g)?.length,3);
  assert.doesNotMatch(page,/gpuinq\.com|linkedin\.com|undefined|href="javascript:/i);
  console.log(lang+' GPUniq verified. '+curated.length+' highlights and '+rows.length+' index entries');
}
