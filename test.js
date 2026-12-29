const C=require('./public/shared.js'),{spawn}=require('child_process'),WebSocket=require('ws');
const run=(m,s)=>{const p=C.spawn(1),ev={};let t=0;for(;t<C.len(m)/1.5&&p.z<C.len(m)-1;t+=1/30)C.step(p,C.bot(p,s,m,t,ev),1/30,m,t,ev,i=>ev[i]=t);return p.z>=C.len(m)-1?0:p.z|0};
for(const m of[0,1,2])console.log(C.MAPS[m].name,run(m,.85)?'STUCK':'finished');
for(let w=0;w<10;w++){const bad=[];let thinned=0,total=0;for(const k in C.MODES)for(const n of[1,2,5,12,30,101]){const m=C.level(k,n,w);total++;if(C.MAPS[m].retry>5)thinned++;if(run(m,C.MAPS[m].skill))bad.push(k+n)}
 console.log(C.WORLDS[w],total-bad.length+'/'+total,'finished,',thinned,'needed extra hazards removed',bad.join(' '))}
const solo=(code,x,dur=8)=>{const m=C.MAPS.push({code:'.'+code+'.',speed:1})-1,p={...C.spawn(1),x,z:15},ev={};for(let t=0;t<dur&&!p.hit;t+=1/30)C.step(p,{x:0,z:0},1/30,m,t,ev,i=>ev[i]=t);return{hit:p.hit,by:p.by,dx:p.x-x}};
for(const[k,x]of[['c',4],['s',0],['g',0],['z',0],['x',0]]){const r=solo(k,x);console.log('hazard',k,r.hit?'knocks out ('+r.by+')':'FAILED')}
console.log('conveyor',Math.abs(solo('v',0,1).dx)>1?'pushes':'FAILED','| hard rivals at 1,15,80:',[1,15,80].map(n=>C.rivals('hard',n)).join(','));
const sv=spawn('node',['server.js'],{env:{...process.env,PORT:3999}});
sv.stdout.once('data',()=>{const open=(first,on)=>{const w=new WebSocket('ws://localhost:3999');w.on('open',()=>w.send(JSON.stringify(first)));w.on('message',d=>on(JSON.parse(d),w));return w};
 let started=0;const got=m=>{if(m.type=='start'&&++started==2){console.log('multiplayer: create, join, start OK');sv.kill();process.exit()}};
 open({type:'create'},(m,a)=>{got(m);if(m.type=='lobby'){if(m.players.length==1)open({type:'join',code:m.code},got);else a.send('{"type":"start"}')}})});
setTimeout(()=>{console.log('multiplayer FAIL');sv.kill();process.exit(1)},8000);
