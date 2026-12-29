(function(C){
C.MAPS=[{name:'Skyfall Stadium',sky:0x8fd3ff,floor:0xffd166,hz:0x4d96ff,code:'..R.VJ.H.C.G.W.SR.'},
{name:'Lava Factory',sky:0x2b0f14,floor:0x8d8d99,hz:0xff5400,code:'.W.H.VCJ.RW.H.SV.G.'},
{name:'Jungle Mayhem',sky:0x123d2a,floor:0x8a5a33,hz:0x52b788,code:'.HRC.J.VHG.SWRC.H.'}];
C.L=10;
C.WORLDS=['Beginner Paradise','Skyfall Stadium','Jungle Mayhem','Frozen Disaster','Lava Factory','Neon City','Desert Disaster','Underwater Rush','Space Station','Ultimate Chaos'];
// sky top, horizon, sea, particles, floor, hazard, scenery set
const LOOK=[[0x58b8ff,0xfff1c9,0x49c6c0,0xffffff,0xf7e08c,0xff6b9a,0],[0x2f7df6,0xcdeeff,0x3aa7e0,0xffffff,0xffd166,0x4d96ff,0],[0x0b5d6b,0xbfe8a0,0x1f8a70,0xfff275,0x8a5a33,0x52b788,2],[0x5577aa,0xeef8ff,0x9fd8ee,0xffffff,0xd6f1ff,0x3a86ff,0],[0x160609,0x9a2a0a,0xff4d00,0xffb347,0x8d8d99,0xff5400,1],[0x08001f,0x5a189a,0x10002b,0x00f5d4,0x3c096c,0xf72585,1],[0xd9822b,0xffe0a3,0xc2955a,0xffe0a3,0xe9c46a,0x9c4a1a,1],[0x012a4a,0x2a9d8f,0x014f86,0xbdefff,0x468faf,0xff9f1c,2],[0x000008,0x1b1b4b,0x050514,0xffffff,0xadb5bd,0x7b2cbf,0],[0x240046,0xff4800,0x6a040f,0xffd000,0x6c757d,0xffba08,1]];
const NEW=['BJ','R','CH','I','W','V','O','F','G','N'];
// Balance here. start/grow are in 10 m segments
C.MODES={solo:{name:'Solo Race',start:20,grow:.6,rivals:0,skill:.75},team:{name:'Team Race',start:20,grow:.6,rivals:3,skill:.78},
 easy:{name:'Easy Rivals',start:20,grow:.5,rivals:3,skill:.65},medium:{name:'Medium Rivals',start:40,grow:.6,rivals:5,skill:.78},hard:{name:'Hard Rivals',start:80,grow:.6,rivals:7,skill:.88}};
const cache={},HEAT={medium:.15,hard:.3};
// Hazard identity of each world. a arrows, e strike, u wave, r roller, p opening floor, m mud
const POOL=['RWNJBCHgx','apHCFeRsx','rmHCeprzg','IeCuNFIxs','euppWRCcgz','LTeWaOLvsg','mrepFmrxg','FeOuWFecv','GLpOTaGcsv','aeurpHLCTGcsgxzv'];
// Rival counts by level: [up to level, easy, medium, hard]
C.RIVALS=[[10,3,4,5],[20,4,5,6],[30,5,6,7],[50,6,7,8],[75,7,8,10],[1e9,8,10,12]];
C.rivals=(k,n)=>{const j=['easy','medium','hard'].indexOf(k);return j<0?C.MODES[k].rivals:C.RIVALS.find(r=>n<=r[0])[j+1]};
C.level=(mode,n,w=0)=>cache[mode+n+'.'+w]??=(()=>{const M=C.MODES[mode]||{name:'Online',start:24,grow:0,rivals:0,skill:.85},heat=HEAT[mode]||0,len=Math.min(150,Math.round(M.start+(n-1)*M.grow)),skill=Math.min(1,M.skill+n*.0025);
 for(let v=0;;v++){let r=v*101+n*7919+w*65537+M.start*31+M.rivals,code='',extra='';const rnd=m=>(r=(r*48271)%2147483647)%m;
  for(let i=0;i<len;i++){const rest=i%3==0||i==len-1,k0=rest?(i%6==0&&i?'B':'.'):POOL[w][rnd(POOL[w].length)],k=i%3==2&&'ruRCpcgzx'.includes(k0)&&code[i-1]==k0?'H':k0;code+=k;
   extra+=w&&!rest&&'HNmCF'.includes(k)&&rnd(100)<(heat+Math.min(n,60)/200-v*.08)*100?(w==1||w>7?'a':'e'):'.'}
  if(v>5)extra='';if(v>6)code=code.replace(/[rupz]/g,'H');if(v>8){code=code.replace(/[RCWOeFcsgxv]/g,'N');extra=''}
  const id=C.MAPS.push({name:`${M.name} ${n}: ${C.WORLDS[w]}`,code,extra,world:w,look:LOOK[w],floor:LOOK[w][4],hz:LOOK[w][5],stage:(n-1)%10>>1,speed:Math.min(1.8,1+heat+n*.005),narrow:Math.max(2.4,4-n*.012-heat),skill,pen:1,retry:v})-1;
  if(v==9||C.solve(id,skill))return id;C.MAPS.pop()}})();
// A test runner must reach the finish before a level is offered
C.solve=(m,s)=>{const p=C.spawn(1),ev={};for(let t=0;t<C.len(m)/1.5;t+=1/30){C.step(p,C.bot(p,s,m,t,ev),1/30,m,t,ev,i=>ev[i]=t);if(p.z>=C.len(m)-1)return true}return false};
C.len=m=>C.MAPS[m].code.length*C.L;
C.cp=z=>Math.floor(z/30)*30;
// Boxes for a map at race time t; ev holds synced trigger times (collapse, shortcut)
C.world=(m,t,ev,at,far=3)=>{const boxes=[],haz=[],marks=[],ht=t*(C.MAPS[m].speed||1);[...C.MAPS[m].code].forEach((k,i)=>{if(at!=null&&(i<at/10-3||i>at/10+far))return;const z=i*10,
 b=(x,dz,w,d,o)=>boxes.push({x,y:0,z:z+dz,w,d,i,...o});
 if(k=='V'){for(let j=0;j<3;j++){const on=(t+j*1.3)%4<2.8;if(on)b((j-1)*4,5,3.9,10,{warn:(t+j*1.3)%4>2})}}
 else if(k=='C'){const at=ev[i];if(at==null||t-at<1.2||t-at>6)b(0,5,6,10,{warn:at!=null,c:1})}
 else if(k=='J'){b(0,1.5,12,3,{jump:1});b(0,8.5,12,3)}
 else if(k=='G'){b(0,1.5,12,3);b(0,8.5,12,3)}
 else if(k=='p'){const c=(ht+i)/2.2,L=(Math.floor(c)+i)%3,q=c%1;for(let j=0;j<3;j++)if(j!=L||q<.55)b((j-1)*4,5,4,10,{warn:j==L&&q>.2})}
 else if(k=='x'){const at=ev[i];for(let j=0;j<3;j++)if(j!=i%3)b((j-1)*4,5,4,10);else if(at==null||t-at<.45||t-at>5)b((j-1)*4,5,3.9,10,{c:1,warn:1})}
 else if(k=='v')b(0,5,12,10,{belt:i%2?1:-1});
 else if(k=='N')b(0,5,C.MAPS[m].narrow||4,10);
 else b(0,5,k=='I'?10:12,10,k=='S'?{btn:1}:{});
 if(k=='S'&&ev[i]!=null&&t-ev[i]<8)b(8,10,3,20,{boost:1});
 if(k=='R')haz.push({x:0,y:.6,z:z+5,w:11,h:.6,d:.6,a:ht*1.8+i});
 if(k=='H')haz.push({x:Math.sin(ht*2+i)*5,y:1.3,z:z+5,w:2.4,h:2.4,d:1.6,a:0,ham:1});
 if(k=='W')haz.push({x:Math.sin(ht*1.2+i)*3.5,y:1.5,z:z+5,w:5,h:3,d:1,a:0});
 if(k=='O')haz.push({x:Math.sin(ht*1.4+i)*5,y:1.1,z:z+5,w:2.2,h:2.2,d:2.2,a:0,ball:1});
 if(k=='L')haz.push({x:0,y:1.55,z:z+5,w:12,h:.3,d:.3,a:0,laser:1});
 if(k=='T'&&(ht+i)%3<1.2)haz.push({x:0,y:1.5,z:z+5,w:12,h:3,d:.5,a:0,door:1});
 if(k=='c'){const in_=1.6+4.4*Math.abs(Math.cos(ht*1.3+i));for(const e of[-1,1])haz.push({x:e*(in_+2),y:1.5,z:z+5,w:4,h:3,d:3,a:0,ko:1,t:'crush'})}
 if(k=='s')haz.push({x:Math.sin(ht*2.6+i)*5,y:.35,z:z+5,w:2,h:.7,d:.5,a:0,ko:1,t:'saw'});
 if(k=='g'){const q=(ht*.6+i*.4)%1;if(q>.6)haz.push({x:0,y:.35,z:z+5,w:12,h:.7,d:1.4,a:0,ko:1,t:'spike'});else if(q>.3)marks.push({x:0,z:z+5,w:12,d:1.4})}
 if(k=='z'){const c=ht*.4+i*.5;haz.push({x:((Math.floor(c)+i)%3-1)*4,y:.8+Math.abs(Math.sin(c*9))*2.4,z:z+10-10*(c%1),w:1.6,h:1.6,d:1.6,a:0,ko:1,t:'cannon'})}
 for(const K of[k,C.MAPS[m].extra?.[i]]){
  if(K=='a')for(let j=0;j<2;j++)haz.push({x:(j?1:-1)*(9-18*((ht*.55+i*.37+j*.5)%1)),y:1,z:z+3+j*4,w:1.6,h:.3,d:.3,a:0,ko:1,t:'arrow'});
  if(K=='e'){const c=(ht+i*.7)/2.4,q=c%1,x=((Math.floor(c)+i)%3-1)*4;if(q>.7)haz.push({x,y:2,z:z+5,w:3,h:4,d:4,a:0,ko:1,t:'strike'});else if(q>.2)marks.push({x,z:z+5,d:4})}
  if(K=='u')haz.push({x:0,y:.35,z:z+9.5-9*((ht*.4+i*.3)%1),w:12,h:.7,d:.6,a:0,ko:1,t:'wave'});
  if(K=='r'){const c=ht*.45+i*.5;haz.push({x:((Math.floor(c)+i)%3-1)*4,y:1,z:z+10-10*(c%1),w:2,h:2,d:2,a:0,ko:1,t:'roll'})}}
});return{boxes,haz,marks}};
C.spawn=(n=0)=>({x:(n%4-1.5)*2,y:0,z:1,vx:0,vy:0,vz:0,ground:true,cd:0,stun:0,cp:0,done:0});
C.step=(p,inp,dt,m,t,ev,fire)=>{const w=C.world(m,t,ev,p.z),k=C.MAPS[m].code[Math.floor(p.z/10)];
 p.cd-=dt;p.stun-=dt;
 if(p.stun<=0){let{x,z}=inp;const l=Math.hypot(x,z)||1;if(l>1){x/=l;z/=l}
  const a=p.ground?(k=='I'?2:12):4;const top=k=='m'&&p.ground?5:9;p.vx+=(x*top-p.vx)*Math.min(1,a*dt);p.vz+=(z*top-p.vz)*Math.min(1,a*dt);
  if(inp.dash&&p.cd<=0){p.vz+=z<0?-10:10;p.cd=2}
  if(inp.jump&&p.ground){p.vy=10;p.ground=false}}
 if(k=='F')p.x+=Math.sin(t+Math.floor(p.z/10))*3.5*dt;
 p.vy-=(k=='G'?18:28)*dt;const oy=p.y;p.x+=p.vx*dt;p.y+=p.vy*dt;p.z+=p.vz*dt;p.ground=false;
 for(const b of w.boxes)if(Math.abs(p.x-b.x)<b.w/2+.3&&Math.abs(p.z-b.z)<b.d/2+.3&&p.y<=0&&oy>=-.05){
  p.y=0;p.vy=0;p.ground=true;
  if(b.belt)p.x+=b.belt*2.8*dt;
  if(b.jump){p.vy=13;p.vz=12;p.ground=false}
  if(b.boost)p.vz=16;
  if((b.c||b.btn&&Math.abs(p.x-4)<2)&&(ev[b.i]==null||t-ev[b.i]>8))fire(b.i)}
 for(const h of w.haz){const dx=p.x-h.x,dz=p.z-h.z,c=Math.cos(h.a),s=Math.sin(h.a),u=dx*c-dz*s,v=dx*s+dz*c;
  if(Math.abs(u)<h.w/2+.4&&Math.abs(v)<h.d/2+.4&&p.y<h.y+h.h/2&&p.y+(p.cd>1.2?.8:1.6)>h.y-h.h/2&&p.stun<=-.5){
   if(h.ko){Object.assign(p,C.spawn(1),{z:p.cp+1,cp:p.cp,stun:.6,hit:(p.hit||0)+1,by:h.t});break}
   p.stun=.35;p.vx=(dx<0?-1:1)*7;p.vz=-7;p.vy=6}}
 p.cp=Math.max(p.cp,p.ground?C.cp(p.z):0);
 if(p.y<-12)Object.assign(p,C.spawn(1),{z:p.cp+1,cp:p.cp,stun:C.MAPS[m].pen||0,hit:(p.hit||0)+1,by:'fall'});
 return w};
C.bot=(p,skill,m,t,ev)=>{const w=C.world(m,t,ev,p.z),on=(x,z,a)=>C.world(m,t+a,ev,p.z).boxes.some(b=>Math.abs(x-b.x)<b.w/2&&Math.abs(z-b.z)<b.d/2);
 let tx=0,z=Math.min(1,.7+skill*.3),jump=false,dash=false;const i=Math.floor(p.z/10),k=C.MAPS[m].code[i];
 if(k=='V'||C.MAPS[m].code[i+1]=='V'){const s=[0,-4,4].find(x=>on(x,i*10+(k=='V'?5:15),.6));tx=s??0;if(s==null&&!on(p.x,p.z+2,.3))z=0}
 const slip=((i*37+Math.floor(t/3)*17+Math.floor(skill*997))%100)/100<(1-skill)*.6+(p.bold?.1:0);if(p.bold)z=1;
 const lanes=new Set();for(const s of[i,i+1]){const K=C.MAPS[m].code[s],X=C.MAPS[m].extra?.[s],T=t*(C.MAPS[m].speed||1),dz=s*10-p.z;if(dz>6||dz<-9)continue;
  const add=(c,next)=>{lanes.add((Math.floor(c)+s)%3);if(c%1>next)lanes.add((Math.floor(c)+1+s)%3)};
  if(K=='e'||X=='e')add((T+s*.7)/2.4,.55);if(K=='r')add(T*.45+s*.5,.6);if(K=='p')add((T+s)/2.2,.7);if(K=='z')add(T*.4+s*.5,.6);if(K=='x')lanes.add(s%3);if(K=='c')tx=0}
 if(lanes.size&&!slip){const free=[0,1,2].filter(l=>!lanes.has(l)).map(l=>(l-1)*4).sort((a,b)=>Math.abs(a-p.x)-Math.abs(b-p.x));if(free.length)tx=free[0];else z=0}
 if(!slip&&w.haz.concat(w.marks.filter(q=>q.w).map(q=>({...q,t:'spike'}))).some(h=>(h.t=='spike'&&h.z>p.z&&h.z-p.z<2.6)||(h.t=='saw'&&h.z>p.z&&h.z-p.z<2.5&&Math.abs(h.x-p.x)<3)||(h.t=='wave'&&h.z>p.z&&h.z-p.z<3)||(h.t=='arrow'&&h.z>p.z&&h.z-p.z<2.5&&Math.abs(h.x-p.x)<3.5)))jump=true;
 const h=w.haz.find(h=>!h.ko&&h.z-p.z>0&&h.z-p.z<2+skill*2.5);
 const door=C.MAPS[m].code[i]=='T'&&(t*(C.MAPS[m].speed||1)+.6+i)%3<1.8,dz=i*10+5-p.z;if(door&&dz>1.2&&dz<3.5)z=p.vz>1?-.5:0;
 if(h&&!slip&&!h.door){if(h.laser)dash=true;else if(h.w>6){if(h.h<1&&Math.abs(Math.sin(h.a))<.6)jump=true}else if(skill>.8){tx=h.x>0?-4.5:4.5}}
 if(p.ground&&!on(p.x,p.z+1.2,0))jump=true;
 return{x:Math.max(-1,Math.min(1,(tx-p.x)/2)),z,jump,dash}};
})(typeof module!='undefined'?module.exports:window.C={});
