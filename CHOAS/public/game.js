const $=id=>document.getElementById(id),T=THREE,COL=[0xef476f,0x06d6a0,0x118ab2,0xffd166,0x9b5de5,0xff8c42,0xffffff,0x222222];
let save={color:0,wins:0,stars:{},best:{},sound:1,music:1,hat:0,high:1,name:'Racer'};try{Object.assign(save,JSON.parse(localStorage.chaos))}catch{}
const keep=()=>{try{localStorage.chaos=JSON.stringify(save)}catch{}};let sdk=()=>{};
let ac;const beep=(f,d=.1)=>{if(!save.sound)return;ac=ac||new AudioContext();const o=ac.createOscillator(),g=ac.createGain();o.frequency.value=f;g.gain.value=.05;o.connect(g).connect(ac.destination);o.start();o.stop(ac.currentTime+d)};
const R=new T.WebGLRenderer({antialias:true});R.shadowMap.enabled=true;R.setPixelRatio(Math.min(devicePixelRatio,1.5));document.body.prepend(R.domElement);
const S=new T.Scene(),cam=new T.PerspectiveCamera(65,1,.1,300),sun=new T.DirectionalLight(0xffffff,.8);sun.castShadow=true;sun.position.set(8,20,-5);
S.add(sun,sun.target,new T.HemisphereLight(0xffffff,0x444466,.7));
const resize=()=>{R.setSize(innerWidth,innerHeight);cam.aspect=innerWidth/innerHeight;cam.updateProjectionMatrix()};onresize=resize;resize();
const cube=new T.BoxGeometry(1,1,1),mats={},mat=c=>mats[c]||=new T.MeshLambertMaterial({color:c});
const mesh=(c,p=S)=>{const m=new T.Mesh(cube,mat(c));m.castShadow=m.receiveShadow=true;p.add(m);return m};
const pool=[],keys={},joy={x:0,z:0};let G=null,ws,myId,yaw=0,paused=false;
onkeydown=e=>{keys[e.code]=1;if(e.code=='Escape'&&G)pause()};onkeyup=e=>keys[e.code]=0;
onpointermove=e=>{if(e.buttons&&e.target==R.domElement)yaw=Math.max(-1,Math.min(1,yaw-e.movementX*.005))};
$('joy').onpointermove=e=>{const r=e.target.getBoundingClientRect();joy.x=(e.clientX-r.x)/38-1;joy.z=1-(e.clientY-r.y)/38};$('joy').onpointerup=$('joy').onpointercancel=()=>joy.x=joy.z=0;
for(const[id,k]of[['jb','Space'],['db','ShiftLeft']]){$(id).onpointerdown=()=>keys[k]=1;$(id).onpointerup=$(id).onpointercancel=()=>keys[k]=0}
function ui(html,acts={}){$('ui').style.display='flex';$('ui').innerHTML=html;for(const k in acts)$(k).onclick=()=>{beep(500);acts[k]()}}
const hide=()=>$('ui').style.display='none',mapSel=()=>`<select id=map>${C.WORLDS.map((n,i)=>`<option value=${i}>${n}`).join('')}</select>`;
function menu(msg=''){quit();showcase();ui(`<h1>Chaos Race</h1><div>${msg}</div>${mapSel()}<select id=dif><option value=.7>Easy rivals<option value=.85>Medium rivals<option value=1>Hard rivals</select><button id=solo>Play solo</button>
<input id=nm maxlength=12><button id=quick>Find public match</button><button id=create>Create room</button><div><input id=code placeholder="Room code" size=10> <button id=join>Join room</button></div>
<div><button id=skin>Character</button> <button id=mus>Music ${save.music?'on':'off'}</button> <button id=gfx>Graphics ${save.high?'high':'low'}</button> <button id=how>Tutorial</button> <button id=snd>Sound ${save.sound?'on':'off'}</button></div><small>Wins ${save.wins}. Stars ${Object.values(save.stars).reduce((a,b)=>a+b,0)}/27</small>`,{
 solo:()=>race(+$('map').value,0,+$('dif').value),quick:()=>online('quick'),create:()=>online('create'),join:()=>online('join'),skin,
 mus:()=>{save.music^=1;keep();menu()},gfx:()=>{save.high^=1;keep();quality();menu()},
 how:()=>ui('<p>WASD or arrows to move. Space jumps. Shift dashes.<br>Drag to turn the camera. Esc opens the menu.<br>Cracked bridges fall. Step on the white pad to open a shortcut.<br>Falling returns you to your checkpoint.</p><button id=ok>Back</button>',{ok:()=>menu()}),
 snd:()=>{save.sound^=1;keep();menu()}});$('nm').value=save.name;$('nm').oninput=e=>{save.name=e.target.value;keep()}}
function skin(){showcase();const n=Math.min(COL.length,3+save.wins);ui(`<p>Win races to unlock more colours (${n}/${COL.length})</p><div>${COL.slice(0,n).map((c,i)=>`<button id=c${i} style="background:#${c.toString(16).padStart(6,'0')}">${i==save.color?'✓':'&nbsp;'}</button>`).join(' ')}</div><button id=hat>Change hat</button> <button id=ok>Back</button>`,
 {hat:()=>{save.hat=(save.hat+1)%3;keep();skin()},ok:()=>menu(),...Object.fromEntries(COL.slice(0,n).map((c,i)=>['c'+i,()=>{save.color=i;keep();skin()}]))})}
let netId=0;function quit(){netId++;banner('');if(ws){ws.onclose=null;ws.close();ws=null}clear();}
function clear(){if(G){G.others.forEach(o=>S.remove(o.g));S.remove(G.me.g);sdk('gameplayStop');G=null}pool.forEach(m=>m.visible=false);$('hud').textContent=$('big').textContent='';$('touch').className='';paused=false}
function race(map,n,skill){clear();if(hero){S.remove(hero.g);hero=null}const M=C.MAPS[map];scene(map);yaw=0;
 G={map,skill,t:-3,ev:{},send:0,me:{p:C.spawn(n),g:runner(COL[save.color],save.hat,save.char)},others:new Map()};
 if(skill)[1,2,3].forEach(i=>G.others.set('b'+i,{bot:skill-i*.03,name:'Bot '+i,p:C.spawn((n+i)%4),g:runner(COL[(save.color+i)%8],i%3)}));
 G.order=[];hide();$('touch').className='on';sdk('gameplayStart')}
function banner(t){let b=$('net');if(!b){b=document.createElement('div');b.id='net';b.style.cssText='position:fixed;bottom:110px;width:100%;text-align:center;z-index:15;pointer-events:none;text-shadow:1px 1px #000';document.body.append(b)}b.textContent=t}
function online(type){const code=$('code').value.trim().toUpperCase(),map=+$('map').value;
 if(!window.CHAOS_SERVER&&/netlify|poki/.test(location.hostname))return menu('Online play is not set up yet: config.js has no server address.');
 if(type=='join'&&!code)return menu('Type a room code first.');
 quit();const session=netId;let room,seat,back=false,lost=false,began=Date.now();
 ui('<p id=wait>Connecting…</p><button id=ok>Cancel</button>',{ok:()=>menu()});
 const connect=()=>{if(session!=netId)return;const s=new WebSocket(window.CHAOS_SERVER||(location.protocol=='https:'?'wss://':'ws://')+location.host);
 // a sleeping server can take a minute to answer, so each attempt gets 20 s
 const limit=setTimeout(()=>s.close(),20000);let beat;
 s.onopen=()=>{clearTimeout(limit);if(session!=netId)return s.close();ws=s;beat=setInterval(()=>s.readyState==1&&s.send('{"type":"ping"}'),10000);
  s.send(JSON.stringify(seat?{type:'rejoin',...seat}:{type,code,map,name:save.name,color:save.color,char:save.char}))};
 s.onclose=()=>{clearTimeout(limit);clearInterval(beat);if(session!=netId)return;if(seat&&!lost){began=Date.now();lost=true}
  if(Date.now()-began>(seat?18000:90000))return menu(seat?'Connection lost. The room could not be rejoined.':'Could not reach the game server. Try again in a minute.');
  if(seat)banner('Connection lost. Reconnecting…');else if($('wait'))$('wait').textContent='Waking the game server. This can take a minute…';setTimeout(connect,2000)};
 s.onmessage=e=>{if(session!=netId)return;const m=JSON.parse(e.data);
  if(m.type=='gone')return menu('Your place in the room has expired.');
  if(m.type=='rejoined'){banner('');back=true;lost=false}
  if(m.type=='you'){seat={code:m.code,token:m.token}}
  if(m.type=='lobby'&&back&&G&&!G.over)clear();if(m.type=='lobby'||m.type=='start')back=false;
  if(m.type=='you')myId=m.id;
  if(m.type=='error')menu(m.text);
  if(m.type=='lobby'){room=m;if(!G)showLobby(m);else if(G.over&&(G.lobby=m))results()}
  if(m.type=='start'){race(C.level('online',1,m.map),m.n);room.players.forEach(q=>q.id!=myId&&G.others.set(q.id,{name:q.name,p:C.spawn(),g:runner(COL[q.color%8],q.id%3,q.char)}))}
  if(!G)return;if(m.type=='ko')announce(m.name,m.by);const o=G.others.get(m.id);
  if(m.type=='pos'&&o)o.net=m;
  if(m.type=='left'&&o){S.remove(o.g);G.others.delete(m.id)}
  if(m.type=='event')G.ev[m.i]=m.t;
  if(m.type=='results'){G.order=m.list;if(m.list.some(x=>x.id==myId))results()}}};
 connect()}
let lonely;function showLobby(m){clear();clearTimeout(lonely);const session=netId;const host=m.host==myId;ui(`<h2>Room ${m.code}</h2><p>${C.WORLDS[m.map]}</p><div id=list></div><p>${m.players.length}/8. ${m.pub?(m.players.length<2?'Searching for another player…':'Match found. The race starts in a few seconds.'):host?'Start when at least 2 are in.':'Waiting for the host.'}</p>${host?'<button id=go>Start race</button>':''}<button id=ok>Leave</button>`,
 {ok:()=>menu(),...(host?{go:()=>ws.send('{"type":"start"}')}:{})});$('list').textContent=m.players.map(p=>p.name).join(', ')
 // matchmaking timeout: say so if nobody has arrived after 60 s
 clearTimeout(lonely);if(m.pub&&m.players.length<2)lonely=setTimeout(()=>{if(session==netId&&!G&&$('list'))$('list').textContent='No other players found yet. Keep waiting, or press Leave and try again.'},60000)}
function results(){const first=!G.over;G.over=true;sdk('gameplayStop');const place=G.order.findIndex(x=>x.id==(G.skill?'me':myId))+1;
 if(first){if(place==1)save.wins++;if(G.skill){const k=G.map+'-'+G.skill;save.stars[k]=Math.max(save.stars[k]||0,Math.max(0,4-place));save.best[G.map]=Math.min(save.best[G.map]||999,G.t)}keep();beep(880,.4)}
 ui('<h2>Results</h2><div id=list style=white-space:pre></div><button id=again>Rematch</button> <button id=ok>Main menu</button>',{ok:()=>menu(),again:()=>{if(G.skill)race(G.map,0,G.skill);else if(G.lobby)showLobby(G.lobby)}});if(!G.skill&&!G.lobby)$('again').style.display='none';$('list').textContent=G.order.map((x,i)=>`${i+1}. ${x.name}  ${x.time.toFixed(2)}s`).join('\n')}
function pause(){paused=!paused;if(!paused)return hide();ui(`<h2>${G.skill?'Paused':'Menu (race continues)'}</h2><button id=res>Resume</button><button id=ok>Quit race</button>`,{res:pause,ok:()=>menu()})}
function draw(t){const w=C.world(G.map,t,G.ev,G.me?.p.z??0,16),M=C.MAPS[G.map];let n=0;
 const put=(c,x,y,z,sx,sy,sz,a=0,g)=>{const m=pool[n++]||(pool.push(mesh(c)),pool.at(-1));m.geometry=g||cube;m.material=mat(c);m.visible=true;m.position.set(x,y,z);m.scale.set(sx,sy,sz);m.rotation.y=a};
 for(const b of w.boxes){put(b.jump?0x06d6a0:b.boost?0x00f5d4:b.warn?0xef476f:M.floor,b.x,-.5,b.z,b.w,1,b.d-.1);if(b.belt)for(let j=0;j<5;j++)put(0x333344,b.x,.03,b.z-b.d/2+j*2+1,b.w-1,.05,.4);for(const e of[-1,1])put(M.hz,b.x+e*(b.w/2-.15),.06,b.z,.3,.12,b.d-.1);if(b.btn)put(0xffffff,4,.05,b.z,2,.1,2)}
 for(const h of w.haz){if(h.t=='saw'){put(0xe5e5e5,h.x,h.y,h.z,2,.7,.6,0,geo.cyl);for(let j=0;j<4;j++)put(0xff3355,h.x,h.y,h.z,2.5,.15,.25,t*14+j*.8);continue}
  if(h.t=='spike'){for(let j=-5;j<=5;j++)put(0xd9d9e3,j*1.1,.4,h.z,.7,.9,.7,0,geo.cone);continue}
  if(h.t=='crush'){put(0x8d0801,h.x,h.y,h.z,h.w,h.h,h.d);put(0xffd000,h.x-Math.sign(h.x)*1.9,h.y,h.z,.3,h.h,h.d+.1);continue}
  if(h.t=='cannon'){put(0x1b1b1e,h.x,h.y,h.z,h.w,h.h,h.d,0,geo.ball);put(0xff7b00,h.x,h.y,h.z+1,.7,.7,.7,0,geo.ball);continue}
  if(h.t){const W=M.world||0,c=h.t=='arrow'?0xffffff:h.t=='roll'?(W==2?0x6b4423:0x9a7b5f):[0xffd000,0xfff3a0,0x52b788,0xbfe9ff,0xff5400,0x00f5d4,0xc2955a,0xbdefff,0xadb5bd,0xff00aa][W];
  put(c,h.x,h.y,h.z,h.w,h.h,h.d,0,h.t=='roll'?geo.ball:h.t=='strike'?geo.cyl:undefined);if(h.t=='strike')for(let j=0;j<5;j++)put(c,h.x+Math.sin(j*9+t*20)*2,(t*9+j)%6,h.z+Math.cos(j*7)*2,.5,.5,.5,0,geo.ball);continue}
  put(h.laser?0xff0054:h.door?0xffbe0b:M.hz,h.x,h.y,h.z,h.w,h.h,h.d,h.a,(h.ham||h.ball)&&geo.ball);if(h.ham)put(0x333333,h.x,4.5,h.z,.3,4,.3)}
 
 if(save.trail&&G.me){G.tail=[[G.me.p.x,G.me.p.y,G.me.p.z],...(G.tail||[])].slice(0,14);G.tail.forEach((q,i)=>i>2&&put(0x00f5d4,q[0],q[1]+.7,q[2],.3-i*.018,.3-i*.018,.3,0,geo.ball))}
 for(const q of w.marks)put(t%.3<.15?0xff0000:0xffaa00,q.x,.08,q.z,q.w||3.6,.12,q.d);
 put(0xffffff,0,4,C.len(G.map),13,1,.5);while(n<pool.length)pool[n++].visible=false}
let last=0;R.setAnimationLoop(ms=>{const dt=Math.min(.033,(ms-last)/1000);last=ms;if(!G){idle(ms/1000,dt);return R.render(S,cam)}
 if(!(paused&&G.skill)){const before=G.t;G.t+=dt;if(Math.ceil(before)!=Math.ceil(G.t)&&G.t<=0)beep(G.t>-1?880:440);
 $('big').textContent=G.t<0?Math.ceil(-G.t):G.t<1?'Go!':'';
 const t=Math.max(0,G.t),p=G.me.p,end=C.len(G.map)-1,go=G.t>0&&!G.over&&!paused;
 const ix=go?Math.max(-1,Math.min(1,(keys.KeyA||keys.ArrowLeft?1:0)-(keys.KeyD||keys.ArrowRight?1:0)-joy.x)):0,iz=go?Math.max(-1,Math.min(1,(keys.KeyW||keys.ArrowUp?1:0)-(keys.KeyS||keys.ArrowDown?1:0)+joy.z)):0;
 const fire=i=>{if(G.skill)G.ev[i]=t;else ws?.send(JSON.stringify({type:'event',i}))};
 if(G.t>0&&!p.done){const jumped=p.ground&&go&&keys.Space;if(jumped)beep(300);
  C.step(p,{x:ix*Math.cos(yaw)+iz*Math.sin(yaw),z:iz*Math.cos(yaw)-ix*Math.sin(yaw),jump:go&&keys.Space,dash:go&&keys.ShiftLeft},dt,G.map,t,G.ev,fire)}
 for(const[id,o]of G.others){if(o.bot){if(G.t>0&&!o.p.done){C.step(o.p,C.bot(o.p,o.bot,G.map,t,G.ev),dt,G.map,t,G.ev,i=>G.ev[i]=t);if(o.p.z>=end){o.p.done=1;G.order.push({id,name:o.name,time:t})}}}
  else if(o.net){const q=o.p,k=Math.min(1,dt*12),ox=q.x,oz=q.z;q.x+=(o.net.x-q.x)*k;q.y+=(o.net.y-q.y)*k;q.z+=(o.net.z-q.z)*k;q.vx=(q.x-ox)/(dt||1);q.vz=(q.z-oz)/(dt||1)}pose(o,ms/1000,dt)}
 if(G.skill&&p.z>=end&&!p.done){p.done=1;G.order.push({id:'me',name:save.name,time:t});results()}
 if(!G.skill&&G.t>0&&!p.done&&(G.send+=dt)>.066){G.send=0;ws?.send(JSON.stringify({type:'pos',x:p.x,y:p.y,z:p.z}))}
 G.tick?.();if(!G)return;pose(G.me,ms/1000,dt);draw(t);fxTick(ms/1000,p);
 const rank=1+[...G.others.values()].filter(o=>o.p.z>p.z).length;$('hud').textContent=`${C.MAPS[G.map].name}\nPlace ${rank}/${G.others.size+1}\n${t.toFixed(1)}s  ${Math.min(100,p.z/end*100|0)}%  ${Math.max(0,end-p.z|0)} m left`+`\nCheckpoint ${p.cp} m`;
 const want=new T.Vector3(p.x-Math.sin(yaw)*9,Math.max(p.y,-2)+5.5,p.z-Math.cos(yaw)*9);cam.position.lerp(want,Math.min(1,dt*(G.t<0?2:10)));cam.lookAt(p.x,Math.max(p.y,-2)+1,p.z+3);sun.position.set(p.x+8,20,p.z-5);sun.target.position.set(p.x,0,p.z)}
 R.render(S,cam)});
let hero;function idle(time,dt){if(!hero)return;scene(hero.map);fxTick(time,hero.p);G={map:hero.map,ev:{}};draw(time);G=null;pose(hero,time,dt);hero.g.rotation.y=Math.PI+Math.sin(time*.6)*.8;
 cam.position.set(Math.sin(time*.15)*2,2.6,-5);cam.lookAt(innerWidth>700?2.2:0,1.4,2)}
function showcase(){if(hero)S.remove(hero.g);hero={map:0,p:C.spawn(1),g:runner(COL[save.color],save.hat,save.char)};hero.p.x=0;hero.p.z=0}
const quality=()=>{R.shadowMap.enabled=!!save.high;sun.castShadow=!!save.high;R.setPixelRatio(save.high?Math.min(devicePixelRatio,1.5):.8);resize()};

