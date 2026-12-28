// Logic only. Text lives in content.js.
const $=(s,r=document)=>r.querySelector(s), $$=(s,r=document)=>[...r.querySelectorAll(s)];
const el=(html,p)=>{const d=document.createElement('div');d.innerHTML=html;p&&p.append(d);return d};
let save={done:{},quiz:{},text:{}};
try{save=Object.assign(save,JSON.parse(localStorage.getItem('cipher')))}catch(e){}
const store=()=>{try{localStorage.setItem('cipher',JSON.stringify(save))}catch(e){}};

// Turn square i clockwise t quarter-turns (negative = anticlockwise).
const rot=(i,t)=>{for(t=(t%4+4)%4;t--;)i=(i%4)*4+3-(i>>2);return i};
const windows=(key,t)=>key.map(i=>rot(i,t)).sort((a,b)=>a-b);
const where=i=>`row ${(i>>2)+1}, column ${i%4+1}`;
const clean=s=>s.toUpperCase().replace(/[^A-Z]/g,'').slice(0,16);

// Draw a grid with an optional paper key on top.
const board=(text=[],key,spin='')=>`<div class="board"><div class="grid">${[...Array(16)].map((_,i)=>`<button class="cell" data-c="${i}" aria-label="${where(i)} ${text[i]||''}">${text[i]||''}</button>`).join('')}</div>${key?`<div class="key ${spin}" aria-hidden="true"><b>TOP</b>${[...Array(16)].map((_,i)=>`<i class="${key.includes(i)?'open':''}"></i>`).join('')}</div>`:''}</div>`;

// Drag with a mouse or finger. It counts only if released on a square.
function draggable(node,drop){
  node.onpointerdown=e=>{
    const x=e.clientX,y=e.clientY;let ghost;node.setPointerCapture(e.pointerId);
    node.onpointermove=m=>{
      if(!ghost&&Math.hypot(m.clientX-x,m.clientY-y)<8)return;
      if(!ghost){ghost=node.cloneNode(true);ghost.classList.add('ghost','tile');document.body.append(ghost)}
      ghost.style.left=m.clientX+'px';ghost.style.top=m.clientY+'px'};
    node.onpointerup=node.onpointercancel=u=>{
      node.onpointermove=node.onpointerup=null;if(!ghost)return;ghost.remove();
      node.dragged=true;setTimeout(()=>node.dragged=false);
      const c=document.elementFromPoint(u.clientX,u.clientY)?.closest('[data-c]');
      if(u.type==='pointerup'&&c)drop(+c.dataset.c)};
  };
}

// Steps: {c: square, t: key turn (null = no key), l: letter to place, v: number to stamp}
const placing=(key,text)=>[...text].map((l,i)=>({l,t:i/4|0,c:windows(key,i/4|0)[i%4]}));
const reading=(key,turns)=>turns.flatMap(t=>windows(key,t).map(c=>({c,t})));
const stamping=key=>reading(key,[0,1,2,3]).map(s=>({...s,v:s.t+1}));

// The main activity, shared by the Lab and the Missions.
function run(root,key,steps,start=[],onDone){
  let i=0,turn=steps[0].t||0,pick=null;const grid=[...start],read=[];
  root.innerHTML=`<div class="play">${board(grid,key)}<div class="side"><p class="track"></p><div class="tray"></div><p class="out note"></p><p class="msg" aria-live="polite"></p><button class="btn alt turn"></button><button class="btn hint">Hint</button><button class="btn again">Start again</button></div></div>`;
  const q=s=>$(s,root),say=t=>q('.msg').textContent=t;
  function place(c){
    const s=steps[i];if(!s)return;
    if(s.t!=null&&s.t!==turn)return say('Turn the key first. Nothing was counted.');
    if(s.l&&pick===null)return say('Pick a letter first. Nothing was counted.');
    if(s.l&&pick!==s.l)return say(`${pick} is not the next letter. Try the first letter left.`);
    if(c!==s.c)return say('Not counted. Go left to right, row by row'+(s.t==null?'.':', through the open windows.'));
    if(s.l)grid[c]=s.l;else if(s.v)grid[c]=(grid[c]||'')+s.v;else read.push(grid[c]);
    say(`Counted: ${s.l?s.l+' went into':s.v?'you marked '+s.v+' in':'you read '+grid[c]+' from'} ${where(c)}.`);
    pick=null;i++;draw();
    if(i===steps.length){say('All done! '+(read.length?'You read: '+read.join('').match(/.{1,4}/g).join(' / '):s.l?'Grid row by row: '+grid.join('').match(/.{4}/g).join(' '):'Now look at your numbers.'));onDone&&onDone(grid,read)}
  }
  function draw(){
    const s=steps[i],need=s&&s.t!=null&&s.t!==turn;
    $$('.cell',root).forEach((b,c)=>{b.textContent=grid[c]||'';b.setAttribute('aria-label',where(c)+' '+(grid[c]||'empty'))});
    const k=q('.key');k.style.display=s&&s.t!=null?'':'none';k.style.transform=`rotate(${turn*90}deg)`;
    q('.track').textContent=!s?'Finished':s.t==null?'Rebuild the grid. Key off.':`Position ${Math.abs(turn)+1} · ${Math.abs(turn)} quarter-turns`;
    if(s&&s.l)q('.track').textContent+=` · Score: ${grid.filter(Boolean).length} of 16 squares covered`;
    q('.turn').hidden=!need;if(need)q('.turn').textContent='Turn '+(s.t>turn?'clockwise':'anticlockwise');
    q('.tray').innerHTML=s&&s.l&&!need?steps.slice(i,i-i%4+4).map(x=>`<button class="tile" aria-pressed="false">${x.l}</button>`).join(''):'';
    q('.out').textContent=read.length?(read.join('').match(/.{1,4}/g)||[]).join(' / '):'';
    $$('.tile',root).forEach(b=>{
      const choose=()=>{pick=b.textContent;$$('.tile',root).forEach(x=>x.setAttribute('aria-pressed',x===b));say(`${pick} picked. Now choose a square.`)};
      b.onclick=()=>{if(!b.dragged){choose();if(!b.pointer)q('.cell').focus()}b.pointer=false};
      draggable(b,c=>{pick=b.textContent;place(c)});
      const down=b.onpointerdown;b.onpointerdown=e=>{b.pointer=true;down(e)};
    });
    if(document.activeElement===document.body&&i)(q('.tile')||(need?q('.turn'):q(`[data-c="${s?s.c:0}"]`))).focus({preventScroll:true});
  }
  $$('.cell',root).forEach(b=>b.onclick=()=>place(+b.dataset.c));
  q('.turn').onclick=()=>{turn=steps[i].t;draw();say('The key turned. The grid stayed still.');(q('.tile')||q('.cell')).focus({preventScroll:true})};
  q('.hint').onclick=()=>{const s=steps[i];say(!s?'You have finished.':s.t!=null&&s.t!==turn?'Press the Turn button.':`Next: ${s.l?s.l+' at ':''}${where(s.c)}.`)};
  q('.again').onclick=()=>run(root,key,steps,start,onDone);
  draw();
}

// Key designer: tap to cut or cover, drag to move. "live" shows all four positions at once.
function designer(root,init,onOk,live,onChange){
  let key=[...init];
  root.innerHTML=`<div class="play">${board()}<div class="side"><p class="msg" aria-live="polite">Tap to cut or cover a window. Drag a window to move it.</p><button class="btn alt test">Test four positions</button></div></div>`;
  const say=t=>$('.msg',root).textContent=t,cells=$$('.cell',root);
  $('.test',root).hidden=!!live;
  const count=()=>{const t=Array(16).fill(0);[0,1,2,3].forEach(n=>windows(key,n).forEach(c=>t[c]++));return t};
  function draw(show){
    const tally=(show||(live&&key.length))&&count();
    cells.forEach((b,i)=>{const on=key.includes(i),n=tally?tally[i]:null;
      b.className='cell'+(on?' win drag':'')+(n===1?' seen':n>1?' clash':'');
      b.textContent=tally?(n===0?'✕':n>1?'○'+n:n):on?'▢':'';
      b.setAttribute('aria-pressed',on);b.setAttribute('aria-label',`${where(i)}, ${on?'window':'covered'}${tally?', seen '+n+' times':''}`);
      b.onpointerdown=null;if(on)draggable(b,to=>{if(!key.includes(to))change(key.map(k=>k===i?to:k))})});
  }
  function report(){
    const got=count().filter(Boolean).length,ok=key.length===4&&got===16;
    say(ok?'Solved! All 16 squares are seen once.':`${key.length} of 4 windows. ${got} of 16 squares seen. ○ means repeated, ✕ means missed.`);
    if(ok&&onOk)onOk([...key]);
  }
  function change(next){key=next;draw();onChange&&onChange([...key]);live?report():say(`${key.length} of 4 windows cut.`)}
  cells.forEach((b,i)=>b.onclick=()=>{if(b.dragged)return;
    if(key.includes(i))change(key.filter(k=>k!==i));else if(key.length<4)change([...key,i]);else say('You have four windows. Cover one first.')});
  $('.test',root).onclick=()=>{if(key.length!==4)return say('Cut exactly four windows first.');draw(true);report()};
  draw();
  return{set(k){key=[...k];draw();report()},hint(){
    if(!key.length)return say('Start by cutting any square.');
    const i=count().indexOf(0);say(i<0?'Every square is seen.':`${where(i)} is never seen. Move a repeated window onto its path.`)}};
}

// Try It Lab: build or repair a key live, then use it for messages.
function lab(m){
  el('<p><b>1.</b> Make a key that sees every square once. <b>2.</b> Use it to hide a message, then read it back.</p>',m);
  const p=panel('Live key puzzle',m),g=panel('Hide, swap and read',m),good=save.text.key||C.key;
  p.innerHTML=`<button class="btn" data-a="empty">Build from empty</button><button class="btn" data-a="fix">Fix a broken key</button><button class="btn" data-a="hint">Hint</button><button class="btn" data-a="spin" aria-pressed="false">Spin my key</button><p class="note clock"></p><div></div><div></div>`;
  const [area,spinner]=$$(':scope>div',p),clock=$('.clock',p);
  let now=[...good],moves=0,secs=0,timer=null,spinning=false,playing=false;
  const time=()=>clock.textContent=playing?`Time: ${secs} s · Moves: ${moves}`:'Choose a puzzle, or change the key.';
  const stop=()=>{clearInterval(timer);timer=null};
  const spin=()=>spinner.innerHTML=spinning?`<div class="play">${board([],now,'spin')}</div>`:'';
  const d=designer(area,now,k=>{
    stop();save.text.key=k;store();hide(g,k);
    if(playing){clock.textContent=`Solved in ${moves} moves and ${secs} seconds. Your key is ready below.`;playing=false}
  },true,k=>{
    now=k;spin();moves++;
    if(playing&&!timer)timer=setInterval(()=>{if(!clock.isConnected)return stop();secs++;time()},1000);
    if(playing)time();
  });
  // Start a new timed puzzle.
  const start=k=>{stop();moves=secs=0;playing=true;now=[...k];d.set(k);spin();time()};
  const rnd=n=>Math.random()*n|0;
  $$('[data-a]',p).forEach(b=>b.onclick=()=>{const a=b.dataset.a;
    if(a==='empty')start([]);
    if(a==='fix'){const k=C.key.map(i=>rot(i,rnd(4)));k[0]=rot(k[1],1+rnd(3));start(k)}
    if(a==='hint')d.hint();
    if(a==='spin'){spinning=!spinning;b.setAttribute('aria-pressed',spinning);spin()}});
  time();hide(g,good);
  const r=panel('Think about it',m);r.innerHTML=`<label>${C.reflect}<textarea rows="3"></textarea></label>`;
  const t=$('textarea',r);t.value=save.text.reflect||'';t.oninput=()=>{save.text.reflect=t.value;store()};
}

// A message box that starts the hiding game, then offers decoding.
function hide(root,key){
  root.innerHTML=`<label>Your message (up to 16 letters)<br><input maxlength="40"></label> <button class="btn alt">Start</button><div></div><p class="note"></p><div></div>`;
  const [a,b]=$$(':scope>div',root),inp=$('input',root);inp.value=save.text.message||'';
  inp.oninput=()=>{const t=clean(inp.value);$('.note',root).textContent=t?`${t.length} of 16 letters: ${t.padEnd(16,'X').match(/.{4}/g).join(' / ')}`:'';a.innerHTML=b.innerHTML=''};
  $(':scope>.btn',root).onclick=()=>{
    const m=clean(inp.value);if(!m){$('.note',root).textContent='Type at least one letter.';return}
    save.text.message=inp.value;store();b.innerHTML='';const full=m.padEnd(16,'X');
    $('.note',root).textContent=`Prepared: ${full.match(/.{4}/g).join(' / ')}. Padding Xs: ${16-m.length}.`;
    run(a,key,placing(key,full),[],grid=>{
      b.innerHTML='<button class="btn alt">Swap and read it back</button>';
      $('button',b).onclick=()=>run(b,key,[...grid].map((l,c)=>({l,c,t:null})).concat(reading(key,[0,1,2,3])))});
  };
}

const finish=n=>{save.done[n]=true;store();const s=$(`#m${n}`);if(s)s.textContent='✓ Done'};

// Mission 1: follow one window.
function track(root){
  let w,n=0,turned=false;
  root.innerHTML=`<div class="play">${board([],C.key)}<div class="side"><p class="msg" aria-live="polite">Tap one open window to choose it.</p><button class="btn alt turn" hidden>Turn clockwise</button><button class="btn hint">Hint</button><button class="btn again">Start again</button></div></div>`;
  const q=s=>$(s,root),say=t=>q('.msg').textContent=t;
  $$('.cell',root).forEach((b,c)=>b.onclick=()=>{
    if(w===undefined){if(!C.key.includes(c))return say('Choose an open window.');w=c;b.textContent='●';q('.turn').hidden=false;return say('Dot placed. Turn the key.')}
    if(n===3){if(c!==w)return say('Not yet. Where did your window begin?');q('.key').style.transform='rotate(360deg)';finish(0);return say('Yes! It returns to its start. One window visits four squares.')}
    if(!turned)return say(n===4?'Finished.':'Turn the key first.');
    if(c!==rot(w,n))return say('Look for the same window and try again.');
    b.textContent='●';turned=false;
    if(n===3){q('.turn').hidden=true;say('Predict: tap where it lands after one more turn.')}else say('Marked. Turn again.')});
  q('.turn').onclick=()=>{if(w===undefined||turned||n>2)return;n++;turned=true;q('.key').style.transform=`rotate(${n*90}deg)`;say('Tap the square your window covers now.')};
  q('.hint').onclick=()=>say(w===undefined?'Pick any window.':n===3&&!turned?'A full turn brings the key back.':'A quarter-turn moves the top side to the right side.');
  q('.again').onclick=()=>track(root);
}

function mission(n,root){
  const full=C.done.split('');
  if(n===0)track(root);
  if(n===1)run(root,C.key,stamping(C.key),[],()=>finish(1));
  if(n===2)run(root,C.key,placing(C.key,C.example),[],()=>finish(2));
  if(n===3)run(root,C.key,[...C.secret].map((l,c)=>({l,c,t:null})).concat(reading(C.key,[0,1,2,3])),[],()=>{finish(3);$('.msg',root).textContent+=' → BRING YOUR NOTES'});
  if(n===4){const go=(turns,next)=>run(root,C.key,reading(C.key,turns),full,()=>{const b=el('<button class="btn alt">Next test</button>',$('.side',root));if(next)b.firstChild.onclick=next;else{b.innerHTML='<p>Groups 2 and 4 swap when anticlockwise: turn clockwise to fix it. With TOP right, MEAT comes first.</p>';finish(4)}});
    go([0,1,2,3],()=>go([0,-1,-2,-3],()=>go([1,2,3,4])))}
  if(n===5)run(root,C.faulty,stamping(C.faulty),[],()=>{const b=el('<button class="btn alt">Now repair the key</button>',$('.side',root));b.firstChild.onclick=()=>designer(root,C.faulty,()=>finish(5))});
  if(n===6){root.innerHTML=`<textarea rows="3" aria-label="My rule"></textarea><p>Check your rule. Does it say:</p>${['where TOP starts, or which way to turn, or the reading order','exactly what to do, so a friend can test it'].map(t=>`<label style="display:block;min-height:48px"><input type="checkbox" style="width:auto"> ${t}</label>`).join('')}<button class="btn alt">Save my rule</button><p class="msg" aria-live="polite">Hint: begin with “Start with TOP…”</p>`;
    const t=$('textarea',root);t.value=save.text.rule||'';
    $('button',root).onclick=()=>{const ok=t.value.trim()&&$$('[type=checkbox]',root).every(x=>x.checked);save.text.rule=t.value;store();if(ok)finish(6);$('.msg',root).textContent=ok?'Saved. Ask a friend to test it.':'Saved. Write your rule and tick both checks when ready.'}}
}

function quiz(root){
  root.innerHTML='<p class="note" id="score" aria-live="polite"></p><button class="btn">Try all again</button>';
  const score=()=>$('#score',root).textContent=`Right first time: ${Object.values(save.quiz).filter(Boolean).length} of 10`;
  C.puzzles.forEach(([q,opts,hint,why],n)=>{
    const d=el(`<h3>${n+1}. ${q}</h3>${[...opts].sort(()=>Math.random()-.5).map(o=>`<button class="btn">${o}</button>`).join('')}<button class="btn">Hint</button><p class="msg" aria-live="polite">${n in save.quiz?'Answered before. You can try again.':'Choose one.'}</p>`,root);d.className='panel';
    $$('button',d).forEach(b=>b.onclick=()=>{const m=$('.msg',d);if(b.textContent==='Hint')return m.textContent=hint;
      const ok=b.textContent===opts[0];if(!(n in save.quiz)){save.quiz[n]=ok;store();score()}
      m.textContent=ok?'✓ Correct. '+why:'✕ Not yet. Use the hint and try again.'})});
  $('button',root).onclick=()=>{save.quiz={};store();quiz(root)};score();
}

const panel=(title,p)=>{const d=el(`<h3>${title}</h3><div></div>`,p);d.className='panel';return d.lastChild};
function show(n,focus){
  const m=$('#main');m.innerHTML=`<h2 tabindex="-1">${n?C.pages[n]:''}</h2>`;
  $$('#nav button').forEach((b,i)=>i===n?b.setAttribute('aria-current','page'):b.removeAttribute('aria-current'));
  $('#nav').classList.remove('open');$('#menu').setAttribute('aria-expanded',false);
  if(n===0){el(`<p class="note">${C.hook}</p><h1>Rotating Grid Cipher</h1><p>${C.question}</p><div class="play">${board(C.done.split(''),C.key,'spin')}</div><button class="btn alt">Start</button>`,m).style.textAlign='center';$('.btn',m).onclick=()=>show(1,true);$$('.cell',m).forEach(c=>c.tabIndex=-1)}
  if(n===1){let s=0;const d=el('',m);const step=()=>{const [t,x]=C.learn[s];d.innerHTML=`<p class="note">Step ${s+1} of 4</p><h3>${t}</h3><p>${x}</p><div class="play">${board(s>1?C.done.split(''):[],C.key,s===1?'spin':'')}</div><button class="btn" ${s?'':'disabled'}>Back</button><button class="btn alt">${s<3?'Next':'Go to the Lab'}</button>`;d.className='panel';$$('.cell',d).forEach(c=>c.tabIndex=-1);const [b,f]=$$('.btn',d);b.onclick=()=>{s--;step();$('.btn.alt',d).focus()};f.onclick=()=>{if(s===3)return show(2,true);s++;step();$('.btn.alt',d).focus()}};step()}
  if(n===2)lab(m);
  if(n===3)C.missions.forEach(([t,x],i)=>{const d=panel(`${i+1}. ${t} <span id="m${i}">${save.done[i]?'✓ Done':''}</span>`,m);d.innerHTML=`<p>${x}</p><button class="btn alt">Play</button><div></div>`;$('.btn',d).onclick=()=>mission(i,d.lastChild)});
  if(n===4)quiz(el('',m));
  if(n===5)el(`<p>Print at 100% (actual size) on separate A4 sheets.</p>${C.downloads.map(([f,t])=>`<a class="btn" href="downloads/${f}.pdf" download>Download: ${t}</a>`).join('')}`,m);
  if(focus){scrollTo(0,0);$('h2',m).focus()}
}
C.pages.forEach((p,i)=>{const b=document.createElement('button');b.textContent=p;b.onclick=()=>show(i,true);$('#nav').append(b)});
$('.brand').onclick=()=>show(0,true);
$('#menu').onclick=e=>e.target.setAttribute('aria-expanded',$('#nav').classList.toggle('open'));
$('#foot').textContent=C.credit;show(0);