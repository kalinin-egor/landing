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
   const goal=current==='#roadmap'&&$('#plans').getBoundingClientRect().top<=offset?'#plans':current;
   const selected=goal==='#roadmap'&&location.hash.startsWith('#release-')?document.getElementById(location.hash.slice(1)):null;
   const release=selected?.open&&selected.getBoundingClientRect();
   const anchor=release&&release.top<=offset&&release.bottom>offset?location.hash:goal;
   if(prev!==anchor){
     prev=anchor;
     nav.forEach(a=>{if(a.hash===current)a.setAttribute('aria-current','location');else a.removeAttribute('aria-current');});
     links.forEach(a=>a.hash=anchor);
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
   if($(location.hash).closest('li').hidden){
     year.value=topic.value='';
     filterRoad();
   }
   $(location.hash).open=true;
   $(location.hash).scrollIntoView({behavior:'instant'});
   schedule();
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

 // A local illustration. Neither the settings nor the result leave the browser.
 const demo=$('#recovery'),failure=$('#failure'),interval=$('#interval');
 const replay=$('#replay'),bars=$$('#recovery .track i');
 function resetRecovery(){
   for(const bar of bars)for(const animation of bar.getAnimations())animation.cancel();
 }
 function animateRecovery(){
   resetRecovery();
   if(reduced.matches||!bars[0].animate)return;
   let delay=0;
   for(const bar of bars){
     const fraction=bar.offsetWidth/bar.parentElement.offsetWidth;
     if(bar===bars[2])delay+=300;
     if(!fraction)continue;
     const duration=1400*fraction;
     bar.animate([{transform:'scaleX(0)'},{transform:'scaleX(1)'}],{duration,delay,fill:'backwards'});
     delay+=duration;
   }
 }
 function renderRecovery(animate=false){
   const stop=Number(failure.value),every=Number(interval.value);
   const checkpoint=Math.floor(stop/every)*every;
   const redo=stop-checkpoint;
   if(!animate)resetRecovery();
   demo.style.setProperty('--kept',checkpoint/10+'%');
   demo.style.setProperty('--stopped',stop/10+'%');
   $('#stop-step').textContent=stop;
   const next=checkpoint+1;
   const plan=checkpoint?t('GPU 2 starts at step '+next+'.','Вторая GPU начнёт с шага '+next+'.'):t('No checkpoint yet. GPU 2 starts at step 1.','Сохранений ещё нет. Вторая GPU начнёт с первого шага.');
   const repeated=redo?t(redo+' steps will run twice.','Придётся повторить '+redo+' шагов.'):t('No steps to repeat.','Повторять шаги не придётся.');
   $('#restart').textContent=plan+' '+repeated;
   replay.hidden=reduced.matches;
   if(animate)animateRecovery();
 }
 failure.oninput=()=>renderRecovery();
 interval.onchange=()=>renderRecovery(true);
 replay.onclick=animateRecovery;
 reduced.addEventListener('change',()=>renderRecovery());
 demo.hidden=false;
 renderRecovery();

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
