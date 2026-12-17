(()=>{
 const $=s=>document.querySelector(s);
 const $$=s=>Array.from(document.querySelectorAll(s));
 const ru=document.documentElement.lang==='ru',t=(en,r)=>ru?r:en;
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 const assembly=$('.assembly'),caption=assembly.querySelector('span');
 const initial=caption.textContent;
 assembly.disabled=false;
 caption.hidden=false;
 assembly.onclick=()=>{
   const stacked=assembly.getAttribute('aria-pressed')!=='true';
   assembly.setAttribute('aria-pressed',String(stacked));
   caption.textContent=stacked?caption.dataset.open:initial;
 };
 const modes=$$('.modes button'),tasks=$$('.workflow');
 function select(i){
   modes.forEach((b,k)=>{
     b.setAttribute('aria-pressed',String(i===k));
     tasks[k].hidden=i!==k;
   });
   if(!reduced.matches&&tasks[i].animate)tasks[i].animate([{opacity:.42,transform:'translateY(8px)'},{opacity:1,transform:'none'}],{duration:290,easing:'ease-out'});
 }
 modes.forEach((button,i)=>button.onclick=()=>select(i));
 $('.modes').hidden=false;
 select(0);
 const mark=$('.read-progress'),nav=$$('header nav a'),links=$$('.language a');
 let frame,prev;
 function read(){
   frame=0;
   const offset=$('header').offsetHeight+70;
   const current=nav.filter(a=>$(a.hash).getBoundingClientRect().top<=offset).at(-1)?.hash||'';
   const max=document.documentElement.scrollHeight-innerHeight;
   mark.style.transform='scaleX('+Math.min(1,Math.max(0,scrollY/(max||1)))+')';
   if(prev!==current){
     prev=current;
     nav.forEach(a=>{if(a.hash===current)a.setAttribute('aria-current','location');else a.removeAttribute('aria-current');});
     links.forEach(a=>a.hash=current);
   }
 }
 function schedule(){if(!frame)frame=requestAnimationFrame(read);}
 window.addEventListener('scroll',schedule,{passive:true});
 window.addEventListener('resize',schedule);
 if(window.ResizeObserver)new ResizeObserver(schedule).observe($('main'));
 read();

 const milestones=$$('#road-rows li');
 const year=$('#road-year'),topic=$('#road-topic'),expand=$('#road-expand');
 const visible=()=>milestones.filter(li=>!li.hidden).map(li=>li.querySelector('details'));
 function status(){
   const rows=visible();
   const open=rows.every(row=>row.open);
   expand.hidden=rows.length===0;
   expand.setAttribute('aria-expanded',String(open));
   expand.textContent=open?t('Collapse all','Свернуть всё'):t('Expand all','Развернуть всё');
   $('#no-rows').hidden=rows.length!==0;
   $('#road-count').textContent=t('Milestones','Этапы')+' · '+rows.length+' / '+milestones.length;
 }
 function filterRoad(){
   for(const li of milestones)li.hidden=!!((year.value&&li.dataset.year!==year.value)||(topic.value&&li.dataset.topic!==topic.value));
   status();
 }
 expand.onclick=()=>{
   const all=expand.getAttribute('aria-expanded')!=='true';
   for(const d of visible())d.open=all;
   status();
 };
 year.onchange=topic.onchange=filterRoad;
 for(const row of visible())row.addEventListener('toggle',status);
 $('.road-controls').hidden=false;
 filterRoad();
 function openMilestone(){
   const id=location.hash.slice(1);
   if(!/^release-\d{4}-\d\d-\d\d$/.test(id)||!$(location.hash))return;
   year.value=topic.value='';
   filterRoad();
   $(location.hash).open=true;
   $(location.hash).scrollIntoView({behavior:'instant'});
 }
 openMilestone();
 window.addEventListener('hashchange',openMilestone);
 for(const a of $$('a[href^="#"]')){
   a.addEventListener('click',()=>{
     const target=$(a.hash);
     if(!target||Math.abs(target.getBoundingClientRect().top)<innerHeight*2.5)return;
     document.documentElement.style.scrollBehavior='auto';
     requestAnimationFrame(()=>document.documentElement.style.removeProperty('scroll-behavior'));
   });
 }

 const input=$('#query'),menu=$('#filter'),clear=$('#clear');
 const data=JSON.parse($('#index-data').textContent);
 const norm=s=>s.toLowerCase().replace(/[-_./:?=&\s]+/g,' ').trim();
 const groups=$$('.shelf').map(el=>{
   const id=el.dataset.group,results=el.querySelector('.results');
   const fixed=Array.from(results.children).map(link=>({link,q:norm(link.textContent+' '+link.href)}));
   const more=data.filter(([group])=>group===id).map(([,url,title])=>({url,title,q:norm(url+' '+title)}));
   const group={id,el,results,fixed,more,matched:more};
   el.ontoggle=()=>{
     if(el.open&&more.length&&!results.childElementCount)render(group);
     schedule();
   };
   return group;
 });
 const arrow=$('.lead .arrow');
 function render(group,start=0){
   const {results,matched}=group;
   const fragment=document.createDocumentFragment();
   for(const {title,url} of matched.slice(start,start+20)){
     const a=document.createElement('a'),label=document.createElement('strong'),host=document.createElement('small');
     a.className='resource compact';
     a.href=url;
     label.textContent=title.replaceAll('-',' ').replaceAll('/',' / ').replace(/ +/g,' ');
     host.textContent=new URL(url).hostname;
     a.append(label,host,arrow.cloneNode(true));
     fragment.append(a);
   }
   if(matched.length>start+20){
     const b=document.createElement('button');
     b.className='load';
     b.textContent=t('Show more','Показать ещё')+' · '+(matched.length-start-20);
     b.onclick=()=>{
       b.remove();render(group,start+20);
       results.children[start+20].focus({preventScroll:true});
     };
     fragment.append(b);
   }
   results.append(fragment);
 }
 function filter(){
   const words=norm(input.value).split(' ').filter(Boolean);
   const active=!!(words.length||menu.value);
   const matches=item=>words.every(w=>item.q.includes(w));
   let count=0,extra=0;
   for(const group of groups){
     const {id,el,results,more,fixed}=group;
     const include=!menu.value||id===menu.value;
     let visible=0;
     if(fixed.length){
       for(const item of fixed){
         item.link.hidden=!matches(item);
         if(!item.link.hidden)visible++;
       }
     }else{
       group.matched=more.filter(matches);
       results.replaceChildren();
       visible=group.matched.length;
       if(include)extra+=visible;
     }
     el.hidden=!include||visible===0;
     el.open=!el.hidden&&(active||id==='news');
     el.querySelector('summary small').textContent=visible;
     if(!el.hidden)count+=visible;
     if(more.length&&el.open)render(group);
   }
   $('.more-links').hidden=!extra;
   $('#count').textContent=(active?t('Found','Найдено'):t('Links','Ссылок'))+' · '+count;
   $('#empty').hidden=count>0;
   clear.hidden=!active&&!input.value;
   schedule();
 }
 input.oninput=menu.onchange=filter;
 clear.onclick=()=>{input.value='';menu.value='';filter();input.focus();};
 $('.find').hidden=false;
 filter();
})();
