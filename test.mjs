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
  for(const [,path] of page.matchAll(/(?:src|href)="(\/[^"]+)"/g)) assert.ok(existsSync('dist'+path),path);
  for(const [,id] of page.matchAll(/href="#([^"]+)"/g)) assert.ok(page.includes('id="'+id+'"'),id);
  assert.ok(existsSync('dist/og-'+lang+'.jpg'));
  console.log(lang+' verified');
}
