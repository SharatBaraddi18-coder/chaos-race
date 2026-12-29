const http=require('http'),fs=require('fs'),path=require('path'),{WebSocketServer}=require('ws'),C=require('./public/shared.js');
const root=path.join(__dirname,'public'),rooms={};
const srv=http.createServer((q,r)=>{if(q.url=='/health'){r.writeHead(200);return r.end('ok')}const n=path.basename(q.url.split('?')[0])||'index.html';
 fs.readFile(path.join(root,n),(e,d)=>{r.writeHead(e?404:200,{'Content-Type':n.endsWith('.css')?'text/css':n.endsWith('.js')?'text/javascript':'text/html; charset=utf-8'});r.end(e?'Not found':d)})});
const wss=new WebSocketServer({server:srv,maxPayload:2048});
const send=(r,o)=>r.players.forEach(p=>p.ws.readyState==1&&p.ws.send(JSON.stringify(o)));
const lobby=r=>send(r,{type:'lobby',code:r.code,pub:r.pub,map:r.map,host:r.players[0].id,players:r.players.map(p=>({id:p.id,name:p.name,color:p.color,char:p.char}))});
const start=r=>{r.raced=true;clearTimeout(r.auto);r.auto=null;r.level=C.level('online',1,r.map);r.t0=Date.now()+3000;r.on=true;r.ev={};r.results=[];r.players.forEach((p,n)=>Object.assign(p,{n,cp:0,z:1,done:0,last:r.t0}));
 r.players.forEach(p=>p.ws.send(JSON.stringify({type:'start',map:r.map,n:p.n,wait:3})))};
const end=r=>{if(r.on&&r.players.every(p=>p.done)){r.on=false;lobby(r)}};
let ids=0;
// public matches start by themselves 8 s after a second player arrives
const autoStart=r=>{if(r.pub&&!r.raced&&!r.auto&&r.players.length>1)r.auto=setTimeout(()=>{r.auto=null;if(rooms[r.code]===r&&!r.on&&r.players.length>1)start(r)},8000)};
wss.on('connection',ws=>{let me={ws,id:++ids,token:require('crypto').randomUUID()},r;ws.alive=true;ws.on('pong',()=>ws.alive=true);
 const leave=()=>{if(!r)return;r.players=r.players.filter(p=>p!==me);if(!r.players.length)delete rooms[r.code];else{send(r,{type:'left',id:me.id});if(!r.on)lobby(r);end(r)}r=null};
 // a dropped player keeps their place for 20 seconds
 ws.on('close',()=>{if(!r||me.ws!==ws)return;const p=me,room=r;p.timer=setTimeout(()=>{me=p;r=room;leave()},20000)});ws.on('error',()=>{});
 ws.on('message',raw=>{let m;try{m=JSON.parse(raw)}catch{return}if(!m)return;
  if(m.type=='rejoin'){const x=rooms[m.code],p=x?.players.find(p=>p.token===m.token);if(!p)return ws.send('{"type":"gone"}');clearTimeout(p.timer);const old=p.ws;me=p;r=x;p.ws=ws;old.terminate();ws.send('{"type":"rejoined"}');
   if(!r.on)return lobby(r);for(const i in r.ev)ws.send(JSON.stringify({type:'event',i:+i,t:r.ev[i]}));if(r.results.length)ws.send(JSON.stringify({type:'results',list:r.results}));return}
  if(['create','join','quick'].includes(m.type)){leave();me.name=String(m.name||'Racer').slice(0,12);me.color=Number(m.color)||0;me.char=Number.isInteger(m.char)&&m.char>=0&&m.char<100?m.char:0;
   const open=x=>x&&!x.on&&x.players.length<8;
   let x=m.type=='join'?rooms[String(m.code).toUpperCase()]:m.type=='quick'?Object.values(rooms).find(x=>x.pub&&open(x)):null;
   if(m.type=='join'&&!open(x))return ws.send('{"type":"error","text":"Room not found, full or racing"}');
   if(!x){let code;do code=Math.random().toString(36).slice(2,7).toUpperCase();while(rooms[code]);x=rooms[code]={code,players:[],map:Number.isInteger(m.map)&&m.map>=0&&m.map<10?m.map:0,pub:m.type=='quick'}}
   r=x;r.players.push(me);ws.send(JSON.stringify({type:'you',id:me.id,code:x.code,token:me.token}));lobby(r);return autoStart(r)}
  if(!r)return;
  if(m.type=='start'&&!r.on&&r.players[0]===me&&r.players.length>1)start(r);
  if(!r.on||me.done)return;const now=Date.now(),t=(now-r.t0)/1000;if(t<0)return;
  if(m.type=='event'&&Number.isInteger(m.i)&&'CSx'.includes(C.MAPS[r.level].code[m.i]||'x')){r.ev[m.i]=t;send(r,{type:'event',i:m.i,t})}
  if(m.type=='ko')send(r,{type:'ko',name:me.name,by:String(m.by).slice(0,8)});
  if(m.type=='pos'&&[m.x,m.y,m.z].every(Number.isFinite)){
   // reject impossible forward jumps; respawning backwards is allowed
   if(m.z-me.z>25*(now-me.last)/1000+4)return;me.z=m.z;me.last=now;
   if(m.y>-1)while(m.z>=me.cp+30)me.cp+=30;
   send(r,{type:'pos',id:me.id,x:m.x,y:m.y,z:m.z});
   if(m.z>=C.len(r.level)-1&&me.cp>=C.cp(C.len(r.level)-31)){me.done=1;r.results.push({id:me.id,name:me.name,time:t});send(r,{type:'results',list:r.results});end(r)}}
 })});
setInterval(()=>wss.clients.forEach(w=>{if(!w.alive)return w.terminate();w.alive=false;w.ping()}),15000);
srv.listen(process.env.PORT||3000,()=>console.log('http://localhost:'+(process.env.PORT||3000)));
