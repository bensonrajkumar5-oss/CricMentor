'use strict';
getData('field').then(positions=>{
  const ground=$('#ground');let left=false,selected=null;
  ground.insertAdjacentHTML('beforeend','<div class="batter" title="Batter"></div>');
  const fielders=positions.map((p,i)=>{
    const b=document.createElement('button');b.type='button';b.className='fielder';
    b.innerHTML=`${i+1}<small>${esc(p.name)}</small>`;b.setAttribute('aria-label',p.name);ground.append(b);
    const f={p,b,x:p.x,y:p.y};let drag=false;
    b.onpointerdown=e=>{drag=true;b.setPointerCapture(e.pointerId);select(f)};
    b.onpointermove=e=>{if(!drag)return;const r=ground.getBoundingClientRect();move(f,(e.clientX-r.left)/r.width*100,(e.clientY-r.top)/r.height*100)};
    b.onpointerup=b.onpointercancel=()=>drag=false;
    b.onclick=()=>select(f);
    b.onkeydown=e=>{const d={ArrowLeft:[-2,0],ArrowRight:[2,0],ArrowUp:[0,-2],ArrowDown:[0,2]}[e.key];if(d){e.preventDefault();select(f);move(f,f.x+d[0],f.y+d[1])}};
    return f;
  });
  function place(f){f.b.style.left=f.x+'%';f.b.style.top=f.y+'%'}
  function count(){const n=fielders.filter(f=>f.p.id!=='wk'&&f.p.id!=='bowler'&&Math.hypot(f.x-50,f.y-50)>27).length;
    $('#outside').textContent=`${n} fielders are outside the inner circle. A real team has 11 players: this board shows more so you can learn every position.`}
  function move(f,x,y){const dx=x-50,dy=y-50,d=Math.hypot(dx,dy),max=47;if(d>max){x=50+dx*max/d;y=50+dy*max/d}f.x=x;f.y=y;place(f);count()}
  function select(f){selected=f;fielders.forEach(o=>o.b.classList.toggle('on',o===f));
    $('#posInfo').innerHTML=`<h2>${esc(f.p.name)}</h2><p>${esc(f.p.role)}</p><p class="small">${Math.hypot(f.p.x-50,f.p.y-50)>27?'Usually an outfield (deep) position.':'Usually inside the circle.'}</p>`}
  function reset(){fielders.forEach(f=>{f.x=left&&f.p.id!=='bowler'&&f.p.id!=='wk'?100-f.p.x:f.p.x;f.y=f.p.y;place(f)});count()}
  $('#resetField').onclick=reset;
  $('#handBtn').onclick=e=>{left=!left;e.target.textContent=`Batter: ${left?'left':'right'}-handed`;reset()};
  $('#posList').innerHTML=fielders.map((f,i)=>`<button type="button" data-i="${i}">${i+1}. ${esc(f.p.name)}</button>`).join('');
  $('#posList').onclick=e=>{const b=e.target.closest('button');if(b)select(fielders[b.dataset.i])};
  reset();
}).catch(fail);
