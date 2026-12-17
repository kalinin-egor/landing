import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
const read=p=>readFileSync('dist/'+p,'utf8');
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
  for(const cls of ['field','sculpture']) assert.ok(page.includes(`<canvas class="${cls}" aria-hidden="true">`));
  for(const cls of ['hold','switch-art']) assert.ok(page.includes(`<button class="${cls}"`));
  const graphics=read(page.match(/src="\/(scenes-[^"]+\.js)"/)[1]);
  for(const id of milestones) assert.ok(graphics.includes(`case '${id}':`),id);
  assert.ok(page.includes('id="courses"') && page.includes('href="#courses"'));
  const courses=graph[1].hasCredential;
  assert.equal(courses.length,7);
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
  assert.ok(page.includes(lang==='ru'?'аренды пауэрбанков без установки приложения':'rent a power bank without installing one'));
  for(const [,path] of page.matchAll(/(?:src|href)="(\/[^"]+)"/g)) assert.ok(existsSync('dist'+path),path);
  for(const [,id] of page.matchAll(/href="#([^"]+)"/g)) assert.ok(page.includes('id="'+id+'"'),id);
  assert.ok(existsSync('dist/og-'+lang+'.jpg'));
  console.log(lang+' verified');
}
