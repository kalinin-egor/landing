// A page view lives only in memory. Each request replaces its cumulative counters.
(()=>{
  const $=s=>document.querySelector(s);
  const dialog=$('#privacy'),opt=$('#optout'),entry=$('.privacy');
  const ru=document.documentElement.lang==='ru';
  const overview=document.body.classList.contains('case');
  const forced=navigator.globalPrivacyControl===true || navigator.doNotTrack==='1';
  const key='kalinin-analytics-off';
  const status=$('#privacy small');
  let off=forced;
  try{off ||= localStorage.getItem(key)==='1';}catch{ /* optional storage */ }
  if(dialog.showModal){
    entry.hidden=false;
    entry.onclick=()=>dialog.showModal();
    $('#privacy button').onclick=()=>dialog.close();
    opt.checked=off;
    opt.disabled=forced;
    if(forced)status.textContent=ru?'Отключено настройками браузера.':'Disabled by browser settings.';
  }

  const ref=()=>{
    if(!document.referrer)return 'direct';
    const host=new URL(document.referrer).hostname.toLowerCase();
    const groups={
      internal:['kalinin.ai','egorkalinin.com','kalininegor.com'],
      google:['google.com','google.ru','google.de','google.co.uk','google.kz','google.ae'],
      yandex:['ya.ru','yandex.ru','yandex.com','yandex.kz','yandex.by'],
      bing:['bing.com'],duckduckgo:['duckduckgo.com'],telegram:['t.me','telegram.org'],
      youtube:['youtube.com','youtu.be'],instagram:['instagram.com'],vk:['vk.com','vk.ru'],
      github:['github.com'],gpuniq:['gpuniq.com'],x:['t.co','x.com','twitter.com'],
      chatgpt:['chatgpt.com','chat.openai.com'],perplexity:['perplexity.ai'],vc:['vc.ru'],
      facebook:['facebook.com','fb.com'],reddit:['reddit.com'],linkedin:['linkedin.com']
    };
    return Object.keys(groups).find(k=>groups[k].some(d=>host===d||host.endsWith('.'+d)))||'other';
  };
  const params=new URLSearchParams(location.search);
  const tag=name=>{
    const value=(params.get('utm_'+name)||'').toLowerCase();
    return /^[a-z][a-z0-9_-]{0,39}$/.test(value)?value:'';
  };
  const language=ru?'ru':'en';
  const device=innerWidth<=720?'mobile':innerWidth<1024?'tablet':'desktop';
  let view=null,timer,debounce,check,last=0,elapsed=0,observer;
  const since=new Map();
  const goals={
    'gpuniq.com':'gpuniq','t.me':'telegram','cal.com':'meeting','github.com':'github',
    'youtube.com':'youtube','x.com':'x','instagram.com':'instagram','tiktok.com':'tiktok',
    'vc.ru':'vc','foundersbase.com':'foundersbase','wellfound.com':'wellfound',
    'ycombinator.com':'yc','pypi.org':'pypi','itsnew.ru':'itsnew','pt.2035.university':'university2035','coursera.org':'coursera'
  };
  const add=k=>{view.events[k]=Math.min(99,(view.events[k]||0)+1);};
  const tick=()=>{
    const now=performance.now();
    if(last)elapsed+=Math.min(now-last,20000);
    last=document.hidden?0:now;
    view.seconds=Math.min(86400,Math.floor(elapsed/1000));
    if(!document.hidden)for(const [el,t] of since){
      if(now-t>=800 && !view.events['section.'+el.id])add('section.'+el.id);
    }
  };
  function send(){
    clearTimeout(debounce);
    if(!view||off)return;
    tick();
    fetch('/_event',{method:'POST',credentials:'omit',referrerPolicy:'origin',
      headers:{'Content-Type':'application/json'},body:JSON.stringify(view),
      mode:'same-origin',keepalive:true,cache:'no-store'}).catch(()=>{});
  }
  function queue(){
    clearTimeout(debounce);
    debounce=setTimeout(send,750);
  }
  function depth(){
    if(!view||document.hidden)return;
    const ratio=(scrollY+innerHeight)/document.documentElement.scrollHeight;
    const percent=[100,90,75,50,25].find(x=>ratio*100+.15>=x)||0;
    if(percent>view.depth){view.depth=percent;queue();}
  }
  function begin(){
    if(off||document.hidden||view)return;
    const bytes=crypto.getRandomValues(new Uint8Array(12));
    const id=Array.from(bytes,b=>b.toString(16).padStart(2,'0')).join('');
    view={id,language,device,source:tag('source')||ref(),medium:tag('medium'),
      campaign:tag('campaign'),depth:0,seconds:0,events:overview?{'page.gpuniq':1}:{}};
    elapsed=0;
    last=performance.now();
    depth();
    send();
    if('IntersectionObserver' in window){
      observer=new IntersectionObserver(changes=>{
        for(const e of changes){
          if(e.isIntersecting)since.set(e.target,performance.now());
          else since.delete(e.target);
        }
        clearTimeout(check);
        if(!document.hidden&&since.size)check=setTimeout(()=>{if(view&&!document.hidden)send();},920);
      },{rootMargin:'-18% 0px -18% 0px'});
      document.querySelectorAll('main section[id],footer[id]').forEach(el=>observer.observe(el));
    }
    timer=setInterval(()=>{if(!document.hidden)send();},15000);
  }
  function setOff(disabled){
    opt.checked=off=forced||disabled;
    if(!off){begin();return;}
    clearInterval(timer);
    clearTimeout(check);
    clearTimeout(debounce);
    observer?.disconnect();
    since.clear();view=null;
  }
  opt.onchange=()=>{
    setOff(opt.checked);
    try{
      if(off)localStorage.setItem(key,'1');else localStorage.removeItem(key);
      status.textContent='';
    }catch{status.textContent=ru?'Настройка действует до перезагрузки.':'Preference applies until reload.';}
  };
  window.addEventListener('storage',e=>{if(e.key===key)setOff(e.newValue==='1');});
  document.addEventListener('visibilitychange',()=>{
    if(!document.hidden){
      if(!view)return begin();
      last=performance.now();
      for(const el of since.keys())since.set(el,last);
    }
    send();
  });
  window.addEventListener('pagehide',send);
  window.addEventListener('scroll',depth,{passive:true});
  function click(e){
    if(!view|| (e.type==='auxclick' && e.button!==1))return;
    const el=e.target.closest('button,summary,a');
    if(!el || el.closest('#privacy,.privacy'))return;
    if(el.matches('a')&&el.origin===location.origin&&/^\/(?:ru\/)?gpuniq\/$/.test(el.pathname)&&!overview)add('overview');
    else if(el.matches('.modes button'))add(['use_gpu','use_api','use_tools'][Array.from(el.parentElement.children).indexOf(el)]);
    else if(el.matches('a[download]'))add('link_file');
    else if(el.matches('summary')){
      if(overview)return;
      if(el.parentElement.open)return;
      add('chapter.'+el.parentElement.id);
    }else if(el.matches('.pager button')){
      const i=Number($('.machine').dataset.chapter)+Number(el.dataset.move);
      const row=document.querySelectorAll('#chapters details')[i];
      if(!row)return;
      add('chapter.'+row.id);
    }else if(el.matches('.read-all,.sheet-mode')){
      if($('.read-all').getAttribute('aria-expanded')==='true')return;
      add('expand');
    }else if(el.matches('.proof,.verify,.viewer-proof')){
      const id=el.href.split('/').pop().split('.')[0];
      add((el.matches('.proof')?'cert.':'verify.')+id);
    }else if(el.closest('.chapter-photo'))add('photo.'+el.closest('details').id);
    else if(el.closest('.language'))add('language');
    else if(el.matches('header .pill'))add('contact');
    else if(el.matches('.about a,.era a,.chapter-menu a,.read-next')&&el.hash!=='#projects')add('chapter.'+el.hash.slice(1));
    else if(el.matches('a')&&el.origin!==location.origin){
      if(el.matches('.resource'))add('resource');
      const dest=el.hostname.endsWith('.gpuniq.com')?'gpuniq':goals[el.hostname.replace(/^www\./,'')];
      if(!dest||dest==='coursera'){if(el.matches('.resource'))send();return;}
      add('out.'+dest);
      const place=overview?'case':el.closest('.hero')?'hero':el.closest('#contact')?'footer':
        el.closest('#projects')?'projects':el.closest('#media')?'media':'journey';
      add('at.'+place+'.'+dest);
      if(el.pathname.includes('/p/DDSHSjsCTXe'))add('interview');
      if(el.pathname==='/GPUniq/GPUniq')add('sdk');
      if(el.pathname==='/generext/statgram')add('statgram');
      if(el.pathname==='/watch')add(el.searchParams.get('v')==='UI2O59Lk1j8'?'video1':'video2');
    }else return;
    send();
  }
  document.addEventListener('click',click,true);
  document.addEventListener('auxclick',click,true);
  begin();
})();
