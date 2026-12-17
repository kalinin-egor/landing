const $=id=>document.getElementById(id);
const filters=['source','medium','campaign','language','device','page'];
const choices={source:'Все источники',medium:'Все каналы',campaign:'Все кампании'};
const sections={about:'Обо мне',journey:'Мой путь',projects:'Проекты',media:'Медиа',courses:'Курсы',contact:'Контакты',product:'GPUniq · Продукт',story:'GPUniq · История',roadmap:'GPUniq · Этапы',links:'GPUniq · Ссылки'};
const names={...sections,case:'Обзор GPUniq',home:'Главная',overview:'Обзор GPUniq',resource:'Клик в справочнике',link_file:'Скачать список ссылок',
  use_gpu:'Запустить свой код',use_api:'Вызвать модель',use_tools:'Подключить инструменты',
  hero:'Главная',footer:'Контакты',mobile:'Телефон',tablet:'Планшет',desktop:'Компьютер',ru:'Русский',en:'Английский',
  gpuniq:'GPUniq',telegram:'Telegram',meeting:'Запись на встречу',github:'GitHub',youtube:'YouTube',x:'X',instagram:'Instagram',
  tiktok:'TikTok',vc:'vc.ru',foundersbase:'Foundersbase',wellfound:'Wellfound',yc:'Y Combinator',pypi:'PyPI',itsnew:'ITSNEW',university2035:'Университет 2035',
  direct:'Прямой или неизвестный',internal:'Внутри сайта',other:'Другие сайты',google:'Google',yandex:'Яндекс',
  python:'Python', 'ml-course':'Машинное обучение', 'web-course':'JavaScript', 'python-sdk':'GPUniq SDK',
  'pre-seed':'Первые инвестиции', providers:'Маркетплейс', cli:'GPUniq CLI', 'media-api':'Видео по API', ide:'VS Code и Cursor', 'model-search':'Поиск и ранжирование',
  'first-code':'Первые строки кода',bottec:'Bottec',fastnetwork:'Фаст нетворк',lukky:'Lukky.io',ispmanager:'ispmanager',berizaryad:'Бери заряд!',
  generext:'Generext','forbes-young':'Forbes Young',statgram:'Statgram',personiqo:'Personiqo',stormy:'Stormy',
  'gpuniq-cloud':'GPUniq Cloud','video-journal':'Видеодневник','gpuniq-api':'GPUniq API',next:'Восстановление обучения',
  '8DVRWJHCFPO9':'IBM · Web Development',GGRTJOOWLQYF:'Meta · JavaScript',P69A3BZR73RU:'Meta · Front-End',
  N9YMS2ERDVGX:'Stanford · Machine Learning','72XEDJR7U9QQ':'Погружение в Python','8NZ9AKN893SC':'Agile и Scrum',WTZHBYJR3UCY:'Google · Python',
  language:'Смена языка',expand:'Раскрыть все главы',interview:'Интервью Forbes Young',video1:'Видео о компании',video2:'День основателя',sdk:'GPUniq SDK',
  'photo.berizaryad':'Фото с Кириллом Кулаковым','photo.personiqo':'Фото с Костей Шатохой'};
const fmt=x=>x.toLocaleString('ru-RU');
const pct=(x,n)=>n?(100*x/n).toLocaleString('ru-RU',{maximumFractionDigits:1})+'%':'—';
const duration=(s,n)=>n?Math.floor(Math.round(s/n)/60)+' мин '+String(Math.round(s/n)%60).padStart(2,'0')+' с':'—';
const label=k=>Object.hasOwn(names,k)?names[k]:k||'Без метки';
const title=(dim,k)=>['medium','campaign'].includes(dim)?k||'Без метки':label(k);
const set=(id,val)=>$(id).textContent=val;
function node(tag,text,host,cls){
  const el=document.createElement(tag);
  if(cls)el.className=cls;
  el.textContent=text;
  host.append(el);
  return el;
}
function table(id,heads,rows){
  const parent=$(id);
  parent.replaceChildren();
  if(!rows.length){node('p','За этот период пока нет данных.',parent);return;}
  const t=node('table','',parent);
  const top=t.createTHead().insertRow();
  heads.forEach(v=>node('th',v,top));
  const body=t.createTBody();
  rows.forEach(row=>{
    const tr=body.insertRow();
    row.forEach(v=>node('td',typeof v==='number'?fmt(v):v,tr));
  });
}
let days=7,report,seq=0;
function sources(){
  const dim=$('split').value;
  const rows=Object.entries(report.breakdown[dim]).map(([k,[views,actions,g,t,m,seconds]])=>
    [title(dim,k),views,duration(seconds,views),g,t,m,pct(actions,views)]);
  table('table',[$('split').selectedOptions[0].text,'Просмотры','Ср. время','GPUniq','Telegram','Встреча','Конверсия'],rows);
  $('hint').hidden=dim!=='source';
}
function eventName(key){
  if(key==='contact')return 'Кнопка «Связаться»';
  if(Object.hasOwn(names,key))return names[key];
  return key.split('.').slice(1).map(label).join(' → ');
}
function events(){
  const kind=$('eventType').value;
  const data=Object.entries(report.events).filter(([key])=>kind==='other'?(!key.includes('.')||key.startsWith('photo.')):key.startsWith(kind));
  const rows=data.sort((a,b)=>b[1]-a[1]).map(([k,v])=>[eventName(k),v,report.reach[k],pct(report.reach[k],report.views)]);
  table('events',['Действие','Всего','Просмотров с действием','Доля'],rows);
}
function bars(id,data){
  $(id).replaceChildren();
  data.forEach(([title,count])=>{
    const row=node('div','',$(id),'row');
    node('span',title,row);node('small',fmt(count)+'  /  '+pct(count,report.views),row);
    const bar=node('progress','',$(id));
    bar.max=report.views||1;bar.value=count;bar.setAttribute('aria-label',title);
  });
}
function graph(){
  const graph=$('graph'),values=report.series,n=values.length;
  const width=graph.clientWidth;
  if(!width)return;
  graph.replaceChildren();
  const pad=35,w=(width-pad-3)/n,max=Math.max(2,Math.ceil(Math.max(...values.map(v=>v[0]))/2)*2);
  const day=i=>{
    const date=new Date(report.date+'T00:00:00Z');
    if(days===1)return i+':00';
    date.setUTCDate(date.getUTCDate()-n+i+1);
    return date.toLocaleDateString('ru-RU',{day:'numeric',month:'short',timeZone:'UTC'});
  };
  const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');
  const draw=(tag,attrs,txt='')=>{
    const el=document.createElementNS(svg.namespaceURI,tag);
    for(const [k,v] of Object.entries(attrs))el.setAttribute(k,v);
    el.textContent=txt;svg.append(el);
  };
  for(let j=0;j<=2;j++){
    const y=205-j*90;
    draw('path',{d:'M35 '+y+'H'+width,stroke:'#e2e2de'});
    draw('text',{x:0,y:y+4,fill:'#767670','font-size':11},new Intl.NumberFormat('ru',{notation:'compact'}).format(j*max/2));
  }
  graph.append(svg);
  const hint=report.views?'Наведите на столбец или коснитесь его':'Пока нет просмотров по этим условиям';
  set('detail',hint);
  values.forEach(([v,a],i)=>{
    const x=pad+i*w,bw=Math.min(55,w*.74);
    for(const [count,fill] of [[v,'#252522'],[a,'#f25024']]){
      if(!count)continue;
      const h=Math.max(2,180*count/max);
      draw('rect',{x:x+(w-bw)/2,y:205-h,width:bw,height:h,fill,rx:Math.min(3,h/4,bw/3)});
    }
    const b=node('button','',graph);
    b.style.left=x+'px';b.style.width=w+'px';
    const caption=day(i)+' · Просмотры '+fmt(v)+' · С целью '+fmt(a);
    b.setAttribute('aria-label',caption);
    b.onpointerenter=b.onfocus=b.onclick=()=>set('detail',caption);
    b.onpointerleave=b.onblur=()=>set('detail',hint);
  });
  const labels=node('div','',graph,'labels');
  const ticks=width<530?3:days===7?7:6;
  for(let i=0;i<ticks;i++)node('span',day(Math.round(i*(n-1)/(ticks-1))),labels);
}
function render(){
  const r=report;
  set('views',fmt(r.views));set('time',duration(r.seconds,r.views));set('cr',pct(r.actions,r.views));
  set('recent','Активные вкладки за минуту · '+fmt(r.recent));
  set('half',pct(r.scroll[50]||0,r.views));set('readers','Просмотры до 50% · '+fmt(r.scroll[50]||0));
  set('actions','С целью · '+fmt(r.actions));
  $('goals').replaceChildren();
  for(const goal of ['gpuniq','telegram','meeting']){
    const k='out.'+goal, count=r.events[k]||0, pages=r.reach[k]||0;
    const box=node('article','',$('goals'));
    node('b',label(goal),box);node('strong',fmt(count),box);
    node('small','Просмотры '+fmt(pages)+'  /  '+pct(pages,r.views),box);
  }
  bars('sections',Object.entries(sections).map(([k,name])=>[name,r.reach['section.'+k]||0]));
  bars('scroll',[25,50,75,90,100].map(k=>[k+'%',r.scroll[k]||0]));
  sources();events();graph();
  const stamp=new Date(r.now*1000).toLocaleString('ru-RU',{timeZone:'Europe/Moscow'});
  set('stamp','Обновлено '+stamp+' МСК · каждые 60 секунд');
}
async function load(){
  const version=++seq;
  const args=new URLSearchParams({days});
  for(const k of filters)if($(k).value)args.set(k,$(k).value);
  $('export').disabled=true;
  $('reset').hidden=!filters.some(k=>$(k).value);
  try{
    const res=await fetch('./report?'+args,{cache:'no-store'});
    if(!res.ok)throw Error();
    const data=await res.json();
    if(seq!==version)return;
    report=data;
    for(const [key,all] of Object.entries(choices)){
      const menu=$(key),value=menu.value;
      menu.replaceChildren(new Option(all,''));
      for(const text of new Set([...data.choices[key],value]))if(text)menu.add(new Option(title(key,text),text));
      menu.value=value;
    }
    render();
    $('export').disabled=false;$('error').hidden=true;
  }catch{if(seq===version){set('error','Не удалось обновить данные. Показан последний загруженный отчёт.');$('error').hidden=false;}}
}
$('period').onclick=e=>{
  if(!e.target.dataset.days)return;
  days=Number(e.target.dataset.days);
  for(const b of $('period').children)b.setAttribute('aria-pressed',String(e.target===b));
  load();
};
for(const k of filters)$(k).onchange=load;
$('reset').onclick=()=>{for(const k of filters)$(k).value='';load();};
$('refresh').onclick=load;
$('split').onchange=()=>{if(report)sources();};
$('eventType').onchange=()=>{if(report)events();};
window.addEventListener('resize',()=>{if(report)graph();});
document.addEventListener('visibilitychange',()=>{if(!document.hidden)load();});
setInterval(()=>{if(!document.hidden)load();},60000);
$('export').onclick=()=>{
  const r=report,rows=[['kalinin.ai',r.date,r.days],...filters.map(k=>[k,$(k).value]),[],
    ['views','target_views','seconds'],[r.views,r.actions,r.seconds],[],['period_msk','views','target_views']];
  r.series.forEach((points,i)=>{
    const d=new Date(r.date+'T00:00:00Z');
    if(r.days===1)d.setUTCHours(i);else d.setUTCDate(d.getUTCDate()-r.days+i+1);
    rows.push([d.toISOString().slice(0,r.days===1?16:10),...points]);
  });
  rows.push([],['dimension','label','views','target_views','gpuniq_views','telegram_views','meeting_views','seconds']);
  for(const [dim,list] of Object.entries(r.breakdown))for(const [key,vals] of Object.entries(list))rows.push([dim,key,...vals]);
  rows.push([],['event','total','views']);
  for(const [key,total] of Object.entries(r.events))rows.push([key,total,r.reach[key]]);
  for(const [k,v] of Object.entries(r.scroll))rows.push(['scroll.'+k,v,v]);
  const csv=rows.map(row=>row.map(v=>'"'+String(v).replaceAll('"','""')+'"').join(';')).join('\r\n');
  const a=document.createElement('a');
  a.href=URL.createObjectURL(new Blob(['\ufeff'+csv],{type:'text/csv;charset=utf-8'}));
  a.download='kalinin-'+r.date+'-'+r.days+'d.csv';a.click();
  setTimeout(()=>URL.revokeObjectURL(a.href),1000);
};
function build(){
  const tags=[$('us'),$('um'),$('uc')];
  const ready=tags.every(el=>el.validity.valid);
  $('copy').disabled=!ready;
  const url=new URL($('landing').value,'https://kalinin.ai');
  tags.forEach((el,i)=>url.searchParams.set('utm_'+['source','medium','campaign'][i],el.value.toLowerCase()));
  $('url').value=ready?url.href:'Проверьте формат меток';
  set('copy','Скопировать');
}
$('utm').onclick=()=>{build();$('builder').showModal();};
$('builder').oninput=build;
$('cancel').onclick=()=>$('builder').close();
$('copy').onclick=async()=>{
  try{await navigator.clipboard.writeText($('url').value);set('copy','Скопировано');}
  catch{$('url').select();set('copy','Выделено для копирования');}
};
load();
