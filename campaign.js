save.m=save.m||{solo:{}};save.coins=save.coins||0;let tab='solo';save.world=save.world||0;const key=k=>save.world?save.world+':'+k:k;
const done=k=>save.m[key(k)]=save.m[key(k)]||{},unlocked=k=>{let n=1;while(done(k)[n])n++;return n};
function play(k,n){if(n>unlocked(k))return;const M=C.MODES[k],m=C.level(k,n,save.world),skill=C.MAPS[m].skill;
 race(m,0,skill);G.mode=k;G.level=n;G.others.forEach(o=>S.remove(o.g));G.others.clear();
 for(let i=1;i<=C.rivals(k,n);i++){const mate=k=='team'&&i==1;G.others.set('b'+i,{bot:mate?skill:skill-(i%4)*.02,mate,name:mate?'Teammate':['Bold','Steady','Sly'][i%3]+' rival '+i,p:{...C.spawn(i),bold:!mate&&i%3==0},g:runner(mate?COL[save.color]:COL[(save.color+1+i%6)%8],mate?save.hat:i%3,(i*5)%12)})}
 if(k=='team')G.tick=()=>{const all=[G.me,...G.others.values()];for(const side of[all.filter(o=>o==G.me||o.mate),all.filter(o=>o!=G.me&&!o.mate)]){const cp=Math.max(...side.map(o=>o.p.cp));side.forEach(o=>o.p.cp=cp)}
  if(G.me.p.done&&!G.over)results();if(G.me.p.done&&!G.over)$('big').textContent='Wait for your teammate'}}
let page=null;
function campaign(){quit();showcase();const k=tab,top=unlocked(k),M=C.MODES[k],last=(top-1)/10|0;page=Math.min(page??last,last);
 const ids=Array.from({length:10},(_,j)=>page*10+j+1);
 ui(`<h2>${M.name}</h2><div>${Object.keys(C.MODES).map(x=>`<button id=t_${x}>${C.MODES[x].name}</button>`).join(' ')}</div><p>${save.coins} coins. ${k=='team'?'Both teammates must finish. Checkpoints are shared.':C.rivals(k,top)+' rivals at level '+top}</p>
 <h3>${C.WORLDS[save.world]}, levels ${ids[0]} to ${ids[9]}</h3><div style="display:grid;grid-template-columns:repeat(5,72px);gap:6px">${ids.map(n=>{const r=done(k)[n];return`<button id=L${n} style="padding:8px 0;${n>top?'opacity:.4':''}" ${n>top?'disabled':''}>${n}<br><small>${r?'★'.repeat(r.stars)+'<br>'+r.best.toFixed(0)+'s':n>top?'Locked':'Play'}</small></button>`}).join('')}</div>
 <div>${page?'<button id=prev>Earlier levels</button> ':''}${page<last?'<button id=more>Later levels</button>':''}</div><button id=back>Main menu</button><button id=trail>${save.trail?'Speed trail on':save.own?'Speed trail off':'Buy speed trail (150 coins)'}</button>`,
 {back:()=>menu(),trail:()=>{if(save.own)save.trail=!save.trail;else if(save.coins>=150){save.coins-=150;save.own=save.trail=true}keep();campaign()},
 ...(page?{prev:()=>{page--;campaign()}}:{}),...(page<last?{more:()=>{page++;campaign()}}:{}),
 ...Object.fromEntries(Object.keys(C.MODES).map(x=>['t_'+x,()=>{tab=x;page=null;campaign()}])),...Object.fromEntries(ids.filter(n=>n<=top).map(n=>['L'+n,()=>{page=null;play(k,n)}]))})}
const baseResults=results,baseMenu=menu;
results=function(){const n=G.level,k=G.mode;if(!n)return baseResults();if(G.over)return;
 const mine=G.order.find(x=>x.id=='me');let place=G.order.indexOf(mine)+1,time=mine.time,stars=Math.max(1,4-place),line='Place '+place;
 if(k=='team'){const mate=G.order.find(x=>x.id=='b1');if(!mate)return;time=Math.max(time,mate.time);const them=G.order.filter(x=>x.id=='b2'||x.id=='b3'),win=them.length<2||them[1].time>time;stars=win?3:1;line=win?'Your team won':'Your team finished second'}
 if(k=='solo'){const len=C.len(G.map);stars=time<len/6.5?3:time<len/5?2:1;line='Finished'}
 if(k!='solo'&&(k=='team'?stars==3:place==1))save.wins++;G.over=true;sdk('gameplayStop');$('big').textContent='';const old=done(k)[n],coins=5+Math.max(0,stars-(old?.stars||0))*10+(old?0:n)+(G.me.p.hit?0:20);const clean=G.me.p.hit?'':'<br>Flawless survival: +20';
 done(k)[n]={stars:Math.max(stars,old?.stars||0),best:Math.min(time,old?.best||1e9)};save.coins+=coins;keep();[523,659,784,1047].forEach((f,i)=>setTimeout(()=>beep(f,.3),i*130));
 ui(`<h2>Level ${n} complete</h2><p>${'★'.repeat(stars)}${'☆'.repeat(3-stars)}<br>${line}, ${time.toFixed(2)}s<br>+${coins} coins${clean}${!old?'<br>Level '+(n+1)+' unlocked':''}</p><button id=next>Next level</button><button id=again>Replay</button><button id=map>Level map</button>`,
 {again:()=>play(k,n),map:campaign,next:()=>play(k,n+1)})};
menu=function(msg){baseMenu(msg);const b=document.createElement('button');b.textContent='Campaign: 5 modes, endless levels';b.onclick=campaign;$('solo').before(b)};
menu();
