'use strict';
const $=(s,r=document)=>r.querySelector(s), $$=(s,r=document)=>[...r.querySelectorAll(s)];
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const safeUrl=u=>/^https?:\/\//i.test(u||'')?u:'#';
const store={get(k,d){try{return JSON.parse(localStorage.getItem('cm-'+k))??d}catch{return d}},set(k,v){try{localStorage.setItem('cm-'+k,JSON.stringify(v))}catch{}}};
const cache={};
const getData=n=>cache[n]??=fetch(`data/${n}.json`).then(r=>{if(!r.ok)throw new Error(n);return r.json()});
let lang=store.get('lang','en');
const tr=(key,en)=>lang==='ta'&&TA[key]?TA[key]:en;
const fmtDate=(d,time)=>new Date(d).toLocaleString(lang==='ta'?'ta-IN':'en-IN',time?{dateStyle:'medium',timeStyle:'short'}:{dateStyle:'medium'});
const img=(src,alt)=>`<img src="${esc(src)}" alt="${esc(alt)}" loading="lazy" width="640" height="360">`;

/* ---------- header, theme, language, menu, back to top ---------- */
function applyI18n(){
  document.documentElement.lang=lang;
  $$('[data-i18n]').forEach(el=>{el.dataset.en??=el.textContent;el.textContent=tr(el.dataset.i18n,el.dataset.en)});
  $('#langBtn').textContent=lang==='ta'?'EN':'தமிழ்';
}
const setThemeIcon=()=>$('#themeBtn').textContent=document.documentElement.dataset.theme==='dark'?'☀️':'🌙';
$('#themeBtn').onclick=()=>{const t=document.documentElement.dataset.theme==='dark'?'light':'dark';document.documentElement.dataset.theme=t;try{localStorage.setItem('cm-theme',t)}catch{}setThemeIcon()};
$('#langBtn').onclick=()=>{lang=lang==='en'?'ta':'en';store.set('lang',lang);applyI18n();document.dispatchEvent(new Event('langchange'))};
function toggleMenu(open){$('#menu').classList.toggle('open',open);$('#menuBtn').setAttribute('aria-expanded',open)}
$('#menuBtn').onclick=()=>toggleMenu(!$('#menu').classList.contains('open'));
addEventListener('keydown',e=>{if(e.key==='Escape')toggleMenu(false)});
addEventListener('scroll',()=>$('#toTop').classList.toggle('show',scrollY>500),{passive:true});
$('#toTop').onclick=()=>scrollTo({top:0,behavior:'smooth'});
$('#year').textContent=new Date().getFullYear();

/* ---------- global search ---------- */
let index;
async function buildIndex(){
  const [l,t,n,r,p,d]=await Promise.all(['lessons','tips','news','rules','players','dictionary'].map(getData));
  return [
    ...l.map(x=>['Lesson',x.title+' '+x.ta_title,x.explanation,`lesson.html?id=${x.id}`]),
    ...t.map(x=>['Tip',x.title,x.text,`tips.html?q=${encodeURIComponent(x.title)}`]),
    ...n.map(x=>['News',x.title,x.description,`article.html?id=${x.id}`]),
    ...r.map(x=>['Rule',x.title+' '+x.ta,x.points.join(' '),`rules.html#${x.id}`]),
    ...p.map(x=>['Player',x.name,x.role+' '+x.nationality,`players.html?q=${encodeURIComponent(x.name)}`]),
    ...d.map(x=>['Term',x.term,x.meaning,`dictionary.html?q=${encodeURIComponent(x.term)}`])];
}
$('#searchBtn').onclick=()=>{$('#searchDlg').showModal();$('#searchInput').focus()};
$('#searchInput').addEventListener('input',async e=>{
  const q=e.target.value.trim().toLowerCase(), out=$('#searchResults');
  if(q.length<2){out.innerHTML='';return}
  index??=await buildIndex();
  if(q!==e.target.value.trim().toLowerCase())return;
  const hits=index.map(x=>[x[1].toLowerCase().includes(q)?2:x[2].toLowerCase().includes(q)?1:0,x]).filter(h=>h[0]).sort((a,b)=>b[0]-a[0]).slice(0,20);
  out.innerHTML=hits.length?hits.map(([,x])=>`<a href="${x[3]}"><span class="tag">${x[0]}</span>${esc(x[1])}</a>`).join(''):'<p>No results. Try another word.</p>';
});
$('#searchInput').addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();$('#searchResults a')?.click()}});
$('#searchResults').onclick=e=>{if(e.target.closest('a'))$('#searchDlg').close()};

/* ---------- shared components ---------- */
function filterBar(el,items,active,onPick,label=x=>x){
  el.innerHTML=items.map(i=>`<button type="button" data-v="${esc(i)}" aria-pressed="${i===active}">${esc(label(i))}</button>`).join('');
  el.onclick=e=>{const b=e.target.closest('button');if(!b)return;$$('button',el).forEach(x=>x.setAttribute('aria-pressed',x===b));onPick(b.dataset.v)};
}
const catLabel=c=>tr('cat.'+c.toLowerCase(),c[0].toUpperCase()+c.slice(1));
function lessonCard(l){
  const saved=store.get('saved',[]).includes(l.id), done=store.get('done',[]).includes(l.id), pct=store.get('read',{})[l.id]||0;
  return `<article class="card">${img(l.image,l.title+' illustration')}<div class="body">
  <div><span class="tag">${esc(catLabel(l.category))}</span><span class="tag">${esc(catLabel(l.level))}</span></div>
  <h3>${esc(lang==='ta'?l.ta_title:l.title)}</h3><p>${esc(lang==='ta'?l.ta_summary:l.explanation.split('. ')[0].replace(/\.?$/,'.'))}</p>
  <p class="small">${done?'✅ '+tr('done','Completed'):pct?`${pct}% read`:''}</p>
  <div class="actions"><a class="btn" href="lesson.html?id=${l.id}">${tr('read','Read lesson')}</a><button type="button" class="btn alt" data-save="${l.id}" aria-pressed="${saved}">${saved?'★ '+tr('unsave','Saved'):'☆ '+tr('save','Save')}</button></div></div></article>`;
}
function toggleList(key,id){const a=store.get(key,[]);const i=a.indexOf(id);i<0?a.push(id):a.splice(i,1);store.set(key,a);return i<0}
document.addEventListener('click',e=>{
  const b=e.target.closest('[data-save]');
  if(b){const on=toggleList('saved',b.dataset.save);b.setAttribute('aria-pressed',on);b.textContent=on?'★ '+tr('unsave','Saved'):'☆ '+tr('save','Save');document.dispatchEvent(new Event('savedchange'))}
  const v=e.target.closest('[data-video]');
  if(v)v.parentElement.innerHTML=`<iframe src="https://www.youtube-nocookie.com/embed/${encodeURIComponent(v.dataset.video)}?autoplay=1" title="${esc(v.dataset.title)}" allow="autoplay; encrypted-media; picture-in-picture" allowfullscreen referrerpolicy="strict-origin-when-cross-origin"></iframe>`;
});
const videoBox=v=>`<div class="video"><button type="button" class="btn lime" data-video="${esc(v.id)}" data-title="${esc(v.title)}">▶ Play video</button></div><p class="small">${esc(v.title)}. <a href="https://www.youtube.com/watch?v=${esc(v.id)}" target="_blank" rel="noopener">Watch on YouTube</a> if it does not play here. Third-party video.</p>`;
const newsTags=n=>`<span class="tag">${esc(n.category)}</span>${n.sample?'<span class="tag sample">SAMPLE</span>':''}${n.breaking?'<span class="tag breaking">BREAKING</span>':''}`;
const newsBody=n=>`<div>${newsTags(n)}</div><h3>${esc(n.title)}</h3><p class="small"><time datetime="${n.date}">${fmtDate(n.date)}</time></p><p>${esc(n.description)}</p><div class="actions"><a class="btn" href="article.html?id=${encodeURIComponent(n.id)}">Read More</a></div>`;
const sortedNews=async()=>[...await getData('news')].sort((a,b)=>b.date.localeCompare(a.date));
function matchCard(m,sample){
  const row=t=>`<div class="team"><span><img class="flag" src="${esc(t.flag||'assets/img/logo.svg')}" alt="" width="30" height="20">${esc(t.name)}</span><span>${t.runs!=null?`${esc(t.runs)}/${esc(t.wickets)} <small>(${esc(t.overs)} ov)</small>`:''}</span></div>`;
  return `<article class="card"><div class="body"><div><span class="tag">${esc(m.format)}</span><span class="tag ${m.status==='live'?'breaking':''}">${esc(m.status.toUpperCase())}</span>${sample?'<span class="tag sample">SAMPLE</span>':''}</div>${m.teams.map(row).join('')}<p class="small">📍 ${esc(m.venue)}<br>🗓 ${fmtDate(m.datetime,true)}</p>${m.result?`<p><strong>${esc(m.result)}</strong></p>`:''}</div></article>`;
}
const params=new URLSearchParams(location.search);

/* ---------- pages ---------- */
const pages={
async index(){
  const [lessons,tips,facts,md,news]=await Promise.all([getData('lessons'),getData('tips'),getData('facts'),getData('matches'),sortedNews()]);
  const items=news.slice(0,5);let cur=0,paused=matchMedia('(prefers-reduced-motion: reduce)').matches,hover=false;
  const show=i=>{cur=(i+items.length)%items.length;const n=items[cur];
    $('#slides').innerHTML=`<article class="card slide">${img(n.image,'')}<div class="body">${newsBody(n)}</div></article>`;
    $('#dots').innerHTML=items.map((_,k)=>`<button type="button" data-i="${k}" aria-label="Story ${k+1}" aria-current="${k===cur}"></button>`).join('')};
  const pauseUI=()=>{$('#pauseSlide').textContent=paused?'▶':'❚❚';$('#pauseSlide').setAttribute('aria-label',paused?'Play slideshow':'Pause slideshow')};
  $('#prevSlide').onclick=()=>show(cur-1);$('#nextSlide').onclick=()=>show(cur+1);
  $('#dots').onclick=e=>{if(e.target.dataset.i)show(+e.target.dataset.i)};
  $('#pauseSlide').onclick=()=>{paused=!paused;pauseUI()};
  const sl=$('.slider');sl.onmouseenter=sl.onfocusin=()=>hover=true;sl.onmouseleave=sl.onfocusout=()=>hover=false;
  setInterval(()=>{if(!paused&&!hover)show(cur+1)},6000);pauseUI();
  let f=Math.floor((Date.now()-new Date().getTimezoneOffset()*6e4)/864e5)%facts.length;
  $('#fact').textContent=facts[f];$('#nextFact').onclick=()=>$('#fact').textContent=facts[f=(f+1)%facts.length];
  const draw=()=>{show(cur);
    $('#featured').innerHTML=['cover-drive','yorker','catching'].map(id=>lessonCard(lessons.find(l=>l.id===id))).join('');
    $('#popular').innerHTML=tips.filter(t=>t.popular).map(t=>`<article class="card"><div class="body"><div><span class="tag">${esc(t.category)}</span></div><h3>${esc(t.title)}</h3><p>${esc(t.text)}</p></div></article>`).join('');
    $('#upcoming').innerHTML=md.matches.filter(m=>m.status==='upcoming').map(m=>matchCard(m,md.sample)).join('')||'<p>No upcoming fixtures in the data file.</p>'};
  draw();document.addEventListener('langchange',draw);
},
async academy(){
  const lessons=await getData('lessons');
  let cat=params.get('cat')||'all',level='all';
  if(params.get('view')==='saved')cat='saved';
  const draw=()=>{
    const saved=store.get('saved',[]),done=store.get('done',[]);
    const list=lessons.filter(l=>(cat==='all'||(cat==='saved'?saved.includes(l.id):l.category===cat))&&(level==='all'||l.level===level));
    $('#lessonGrid').innerHTML=list.map(lessonCard).join('')||'<p>Nothing here yet. Tap ☆ Save on a lesson, or change the filters.</p>';
    const n=lessons.filter(l=>done.includes(l.id)).length;$('#progBar').value=n/lessons.length*100;$('#progText').textContent=`${n} / ${lessons.length} lessons completed`;
  };
  const bars=()=>{filterBar($('#catFilter'),['all','batting','bowling','fielding','wicketkeeping','saved'],cat,v=>{cat=v;draw()},catLabel);
    filterBar($('#levelFilter'),['all','beginner','intermediate','advanced'],level,v=>{level=v;draw()},catLabel);draw()};
  bars();document.addEventListener('langchange',bars);document.addEventListener('savedchange',()=>{if(cat==='saved')draw()});
},
async lesson(){
  const lessons=await getData('lessons'), i=Math.max(0,lessons.findIndex(l=>l.id===params.get('id'))), l=lessons[i];
  const list=a=>a.map(x=>`<li>${esc(x)}</li>`).join('');
  const draw=()=>{
    const saved=store.get('saved',[]).includes(l.id),done=store.get('done',[]).includes(l.id),ta=lang==='ta';
    document.title=`${l.title} | CricMentor`;
    $('#lessonBody').innerHTML=`<progress class="readbar" id="readBar" max="100" value="0" aria-label="Reading progress"></progress><div class="narrow" style="margin:auto">
    <p><a href="academy.html">← ${tr('nav.academy','Academy')}</a></p><span class="tag">${esc(catLabel(l.category))}</span><span class="tag">${esc(catLabel(l.level))}</span>
    <h1>${esc(ta?l.ta_title:l.title)}</h1>${ta?`<p class="notice"><b>${TA.summary}:</b> ${esc(l.ta_summary)}<br>${TA.enonly}</p>`:''}
    <img class="lesson-img" src="${l.image}" alt="Diagram: ${esc(l.title)}" width="640" height="360">
    <p lang="en">${esc(l.explanation)}</p><h2>${tr('steps','Step-by-step')}</h2><ol class="steps" lang="en">${list(l.steps)}</ol>
    <h2>${tr('example','Practical example')}</h2><p class="notice" lang="en">${esc(l.example)}</p>
    <h2>${tr('mistakes','Common mistakes')}</h2><ul lang="en">${list(l.mistakes)}</ul><h2>${tr('drills','Practice drills')}</h2><ul lang="en">${list(l.drills)}</ul>
    ${l.video?'<h2>Training video</h2>'+videoBox(l.video):''}
    <p><button type="button" class="btn" id="doneBtn" aria-pressed="${done}">${done?'✅ '+tr('done','Completed'):tr('markdone','Mark as complete')}</button> <button type="button" class="btn alt" data-save="${l.id}" aria-pressed="${saved}">${saved?'★ '+tr('unsave','Saved'):'☆ '+tr('save','Save')}</button></p>
    <p style="display:flex;justify-content:space-between;gap:12px">${i?`<a href="lesson.html?id=${lessons[i-1].id}">← ${esc(lessons[i-1].title)}</a>`:'<span></span>'}${i<lessons.length-1?`<a href="lesson.html?id=${lessons[i+1].id}">${esc(lessons[i+1].title)} →</a>`:''}</p></div>`;
    $('#doneBtn').onclick=()=>{toggleList('done',l.id);draw()};progress();
  };
  function progress(){const el=$('#lessonBody'),max=el.offsetTop+el.offsetHeight-innerHeight;
    const pct=max>0?Math.min(100,Math.max(0,Math.round(scrollY/max*100))):100;
    const bar=$('#readBar');if(bar)bar.value=pct;const r=store.get('read',{});if(pct>(r[l.id]||0)){r[l.id]=pct;store.set('read',r)}}
  draw();addEventListener('scroll',progress,{passive:true});document.addEventListener('langchange',draw);
},
async tips(){
  const tips=await getData('tips');let cat='All';const s=$('#tipSearch');s.value=params.get('q')||'';
  const draw=()=>{const q=s.value.trim().toLowerCase();
    $('#tipGrid').innerHTML=tips.filter(t=>(cat==='All'||t.category===cat)&&(t.title+' '+t.text).toLowerCase().includes(q)).map(t=>`<article class="card"><div class="body"><div><span class="tag">${esc(t.category)}</span></div><h3>${esc(t.title)}</h3><p>${esc(t.text)}</p></div></article>`).join('')||'<p>No tips match your search.</p>'};
  filterBar($('#tipFilter'),['All',...new Set(tips.map(t=>t.category))],cat,v=>{cat=v;draw()});s.oninput=draw;draw();
},
async news(){
  const [news,cfg]=await Promise.all([sortedNews(),getData('config')]);
  const cats=['All','Latest','Breaking News','IPL Updates','International Cricket','Indian Cricket Team','World Cup News','Domestic Cricket',"Women's Cricket",'Player Updates','Match Results','Records and Achievements'];
  let cat='All';
  const draw=()=>{const list=cat==='All'?news:cat==='Latest'?news.slice(0,6):news.filter(n=>n.category===cat||(cat==='Breaking News'&&n.breaking));
    $('#newsGrid').innerHTML=list.map(n=>`<article class="card">${img(n.image,'')}<div class="body">${newsBody(n)}</div></article>`).join('')||'<p>No stories in this category yet. Add one in data/news.json.</p>'};
  filterBar($('#newsFilter'),cats,cat,v=>{cat=v;draw()});draw();
  $('#liveNewsBtn').onclick=async e=>{const b=e.target,out=$('#liveNews');b.disabled=true;out.innerHTML='<li>Loading…</li>';
    try{const d=await (await fetch(cfg.newsApiUrl,{signal:AbortSignal.timeout(15000)})).json();
      out.innerHTML=(d.articles||[]).map(a=>`<li><a href="${esc(safeUrl(a.url))}" target="_blank" rel="noopener noreferrer">${esc(a.title)}</a> <span class="small">${esc(a.domain)} · seen ${esc(String(a.seendate).replace(/^(\d{4})(\d\d)(\d\d).*/,'$1-$2-$3'))}</span></li>`).join('')||'<li>No headlines returned.</li>';
    }catch{out.innerHTML='<li>The news service did not respond (it limits how often it can be called). Try again in a minute.</li>'}
    b.disabled=false};
},
async article(){
  const news=await getData('news'),n=news.find(x=>x.id===params.get('id'));
  if(!n){$('#article').innerHTML='<h1>Story not found</h1><p><a href="news.html">Back to news</a></p>';return}
  document.title=`${n.title} | CricMentor`;
  $('#article').innerHTML=`<p><a href="news.html">← News</a></p>${newsTags(n)}<h1>${esc(n.title)}</h1><p class="small"><time datetime="${n.date}">${fmtDate(n.date)}</time></p><img class="lesson-img" src="${esc(n.image)}" alt="" width="640" height="360">${n.sample?'<p class="notice">This is invented sample content, not real news.</p>':''}<p>${esc(n.body)}</p>${n.source?`<p><a href="${esc(safeUrl(n.source))}" target="_blank" rel="noopener">Source</a></p>`:''}`;
},
async matches(){
  const [sample,cfg]=await Promise.all([getData('matches'),getData('config')]);
  let data=sample,status='all';
  const notice=t=>$('#matchNotice').textContent=t;
  const draw=()=>$('#matchGrid').innerHTML=data.matches.filter(m=>status==='all'||m.status===status).map(m=>matchCard(m,data.sample)).join('')||`<p>${status==='live'?'No live matches. Live scores need a feed set in data/config.json.':'No matches to show.'}</p>`;
  async function live(){
    try{const r=await fetch(cfg.liveScoresUrl,{cache:'no-store'});if(!r.ok)throw 0;const d=await r.json();if(!Array.isArray(d.matches))throw 0;
      data=d;notice(d.sample?'The configured feed contains sample data.':`Feed updated ${new Date().toLocaleTimeString()}.`)}
    catch{data=sample;notice('Live feed unavailable. Showing invented sample data.')}
    draw();
  }
  filterBar($('#matchFilter'),['all','live','upcoming','completed'],status,v=>{status=v;draw()},v=>v[0].toUpperCase()+v.slice(1));
  if(cfg.liveScoresUrl){await live();setInterval(live,Math.max(30,cfg.liveRefreshSeconds||60)*1000)}
  else{notice('Sample data: all teams, venues and scores on this page are invented. No live feed is configured.');draw()}
},
async rules(){
  const rules=await getData('rules');
  const draw=()=>{$('#ruleList').innerHTML=rules.map(r=>`<details id="${r.id}"><summary>${esc(lang==='ta'?r.ta+' · '+r.title:r.title)}</summary><ul lang="en">${r.points.map(p=>`<li>${esc(p)}</li>`).join('')}</ul>${r.diagram?`<img src="assets/img/${r.diagram}.svg" alt="${esc(r.title)} diagram" loading="lazy" width="640" height="360">`:''}${r.video?videoBox({id:r.video,title:r.title+' video'}):''}</details>`).join('');open()};
  const open=()=>{const el=document.getElementById(location.hash.slice(1));if(el){el.open=true;el.scrollIntoView()}};
  draw();addEventListener('hashchange',open);document.addEventListener('langchange',draw);
  $('#expandAll').onclick=e=>{const all=$$('#ruleList details'),o=all.some(d=>!d.open);all.forEach(d=>d.open=o);e.target.textContent=o?'Collapse all':'Expand all'};
},
async players(){
  const players=await getData('players'),s=$('#playerSearch');s.value=params.get('q')||'';
  const draw=()=>{const q=s.value.trim().toLowerCase();
    $('#playerGrid').innerHTML=players.filter(p=>(p.name+' '+p.nationality+' '+p.role).toLowerCase().includes(q)).map(p=>`<article class="card">${p.photo?`<img class="photo" src="${esc(p.photo)}" alt="${esc(p.name)}" loading="lazy">${p.photoCredit?`<p class="small pad">Photo: ${esc(p.photoCredit)}</p>`:''}`:`<div class="avatar" role="img" aria-label="Initials avatar for ${esc(p.name)}"><span>${esc(p.name.split(' ').map(w=>w[0]).join('').slice(0,3))}</span></div>`}
    <div class="body"><h3>${esc(p.name)}</h3><p><img class="flag" src="${p.flag}" alt="" width="30" height="20"> ${esc(p.nationality)} · ${esc(p.role)}</p><p class="small">Bats: ${esc(p.batting)}<br>Bowls: ${esc(p.bowling)}</p>
    <div class="table"><table><thead><tr>${p.headers.map(h=>`<th>${h}</th>`).join('')}</tr></thead><tbody>${p.stats.map(r=>`<tr>${r.map(c=>`<td>${esc(c)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>
    <ul>${p.achievements.map(a=>`<li>${esc(a)}</li>`).join('')}</ul><p class="small actions">As of: ${esc(p.asOf)}. Source: ${esc(p.source)}.</p></div></article>`).join('')||'<p>No player matches.</p>'};
  s.oninput=draw;draw();
},
async dictionary(){
  const terms=(await getData('dictionary')).sort((a,b)=>a.term.localeCompare(b.term)),s=$('#dictSearch');s.value=params.get('q')||'';let letter='All';
  const draw=()=>{const q=s.value.trim().toLowerCase();
    const list=terms.filter(t=>(letter==='All'||t.term[0].toUpperCase()===letter)&&(t.term+' '+t.meaning).toLowerCase().includes(q)).sort((a,b)=>q?b.term.toLowerCase().startsWith(q)-a.term.toLowerCase().startsWith(q):0);
    $('#dictCount').textContent=`${list.length} of ${terms.length} terms`;
    $('#dictList').innerHTML=list.map(t=>`<div><dt>${esc(t.term)}</dt><dd>${esc(t.meaning)}</dd></div>`).join('')};
  filterBar($('#azFilter'),['All',...new Set(terms.map(t=>t.term[0].toUpperCase()))],letter,v=>{letter=v;draw()});s.oninput=draw;draw();
}
};
applyI18n();setThemeIcon();
function fail(e){console.error(e);$$('.loading').forEach(el=>el.textContent=location.protocol==='file:'?'Content needs a web server. In this folder run: python -m http.server 8000, then open http://localhost:8000':'Content could not be loaded. Check the JSON files and refresh.')}
pages[document.body.dataset.page]?.().catch(fail);
