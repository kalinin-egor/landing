// Manual refresh only. Review the diff and the publication date before committing.
import {readFileSync,writeFileSync} from 'node:fs';
import assert from 'node:assert/strict';
async function source(path,url,prefix){
  if(path)return readFileSync(path,'utf8');
  const res=await fetch(url,{redirect:'error'});
  if(!res.ok)throw Error(prefix+' '+res.status);
  return res.text();
}
const map=await source(process.argv[2],'https://gpuniq.com/sitemap.xml','Sitemap');
const index=await source(process.argv[3],'https://docs.gpuniq.com/llms.txt','Docs');
const paths=[...map.matchAll(/<loc>([^<]+)<\/loc>/g)].map(([,url])=>{
  const u=new URL(url);
  assert.equal(u.origin,'https://gpuniq.com');
  assert(/^\/[a-zA-Z0-9_./-]*(\?lang=[a-z]+)?$/.test(u.pathname+u.search));
  return u.pathname+u.search;
}).filter(p=>!p.startsWith('/auth/'));
const docs=[...index.matchAll(/\(https:\/\/docs\.gpuniq\.com\/([a-z0-9_/-]+)\.md\)/g)].map(m=>m[1]);
assert(paths.length>=300&&docs.length>=20);
for(const [key,list] of Object.entries({paths,docs})){
  assert.equal(list.length,new Set(list).size);
  console.log(key,list.length);
}
writeFileSync('gpuniq-index.json',JSON.stringify({date:new Date().toISOString().slice(0,10),paths,docs},null,1)+'\n');
