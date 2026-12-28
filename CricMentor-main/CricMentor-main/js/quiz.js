'use strict';
getData('quiz').then(all=>{
  const box=$('#quiz');let set=[],i=0,score=0,level='all';
  const shuffle=a=>{a=[...a];for(let k=a.length-1;k>0;k--){const j=Math.floor(Math.random()*(k+1));[a[k],a[j]]=[a[j],a[k]]}return a};
  function start(){
    const best=store.get('best',{});
    box.innerHTML=`<h2>Choose your quiz</h2><p>Difficulty</p><div class="filters" id="lv"></div><p>Number of questions</p><div class="filters" id="len"></div><p class="small" id="best">${Object.entries(best).map(([k,v])=>`Best ${k}: ${v}%`).join(' · ')}</p><button type="button" class="btn" id="go">Start quiz</button>`;
    let len='10';
    filterBar($('#lv'),['all','easy','medium','hard'],level,v=>level=v,v=>v[0].toUpperCase()+v.slice(1));
    filterBar($('#len'),['10','20','All'],len,v=>len=v);
    $('#go').onclick=()=>{const pool=shuffle(all.filter(q=>level==='all'||q.difficulty===level));set=len==='All'?pool:pool.slice(0,+len);i=score=0;ask()};
  }
  function ask(){
    const q=set[i],opts=shuffle(q.options.map((t,k)=>({t,ok:k===q.answer})));
    box.innerHTML=`<p class="small">Question ${i+1} of ${set.length} · ${q.difficulty} · Score ${score}</p><progress max="${set.length}" value="${i}" style="width:100%" aria-label="Quiz progress"></progress><h2 tabindex="-1" id="qt">${esc(q.q)}</h2><div class="options">${opts.map((o,k)=>`<button type="button" data-k="${k}">${esc(o.t)}</button>`).join('')}</div><div id="fb" aria-live="assertive"></div>`;
    if(i)$('#qt').focus();
    $('.options',box).onclick=e=>{
      const b=e.target.closest('button');if(!b||b.disabled)return;const ok=opts[b.dataset.k].ok;if(ok)score++;
      $$('.options button',box).forEach((x,k)=>{x.disabled=true;if(opts[k].ok)x.classList.add('right')});
      if(!ok)b.classList.add('wrong');$('progress',box).value=i+1;
      $('#fb').innerHTML=`<p><strong>${ok?'✅ Correct!':'❌ Not quite.'}</strong> ${esc(q.explanation)}</p><button type="button" class="btn" id="nx">${i<set.length-1?'Next question':'See final score'}</button> <button type="button" class="btn alt" id="rs">Restart quiz</button>`;
      $('#nx').onclick=()=>{++i<set.length?ask():end()};$('#rs').onclick=start;$('#nx').focus();
    };
  }
  function end(){
    const pct=Math.round(score/set.length*100),best=store.get('best',{});if(pct>(best[level]||0)){best[level]=pct;store.set('best',best)}
    box.innerHTML=`<h2>Final score: ${score} / ${set.length} (${pct}%)</h2><p>${pct>=80?'Excellent. You read the game well.':pct>=50?'Good effort. A few more sessions will sharpen you up.':'Keep learning: try the Rules and Dictionary pages, then go again.'}</p><button type="button" class="btn" id="rs">Restart quiz</button>`;
    $('#rs').onclick=start;
  }
  start();
}).catch(fail);
