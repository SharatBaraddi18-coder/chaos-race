const stars=()=>Object.values(save.m).flatMap(Object.values).reduce((s,r)=>s+r.stars,0),
 best=()=>Math.max(0,...Object.values(save.m).flatMap(o=>Object.keys(o).map(Number)));
// name, sex, hair, hair colour, legs, width, height, extra, rarity, [need,count]
const ROSTER=[['Arjun','m','short',0x2b1b12,0x2b2d6e,1,1,'','Starter'],['Meera','f','pony',0x3a1f12,0x6a2c91,.88,.97,'skirt','Starter'],
['Kabir','m','spike',0x111111,0x333333,1.15,1.04,'belt','Common',['level',3]],['Anaya','f','long',0x7a3b12,0x118ab2,.9,1,'','Common',['level',5]],
['Vikram','m','mohawk',0xef476f,0x222222,1.3,1.1,'pads','Rare',['stars',30]],['Zoya','f','buns',0x101030,0xffffff,.85,.92,'skirt','Rare',['stars',60]],
['Rohan','m','cap',0x06d6a0,0x8a5a33,.95,.95,'pack','World',['level',11]],['Isha','f','bob',0x00f5d4,0x1b1464,.92,1.02,'pack','World',['level',21]],
['Dev','m','long',0xdddddd,0x5a189a,1.1,1.12,'cape','Epic',['stars',150]],['Tara','f','pony',0xffd166,0xef476f,.95,1.1,'cape','Epic',['stars',250]],
['Champion Ravi','m','crown',0xffd166,0x9a6a00,1.2,1.12,'cape','Champion',['wins',15]],['Champion Nila','f','crown',0xffd166,0x9a6a00,.95,1.08,'cape','Champion',['wins',30]]];
const has=c=>!c[9]||({level:best,stars,wins:()=>save.wins})[c[9][0]]()>=c[9][1],need=c=>({level:'Complete level ',stars:'Earn stars: ',wins:'Win races: '})[c[9][0]]+c[9][1];
save.char=ROSTER[save.char]?save.char:0;
const baseRunner=runner,basePose=pose;
runner=function(c,hat,id=0){const i=ROSTER[id]?id:0,short=ROSTER[i][2]=='short'||ROSTER[i][2]=='bob',[,sex,hair,hc,legs,w,h,extra]=ROSTER[i],g=baseRunner(c,short?hat:3),b=g.body;
 const a=(geom,col,x,y,z,sx,sy,sz)=>part(b,geom,col,x,y,z,sx,sy,sz);
 if(!(short&&hat==0))a('ball',hc,0,1.82,-.06,.64,.32,.62);
 if(hair=='pony'){a('cap',hc,0,1.55,-.42,.2,.25,.2).rotation.x=.5}
 if(hair=='long')a('cap',hc,0,1.45,-.24,.55,.3,.25);
 if(hair=='bob')for(const s of[-1,1])a('ball',hc,s*.28,1.6,-.05,.22,.42,.4);
 if(hair=='buns')for(const s of[-1,1])a('ball',hc,s*.28,2,-.05,.26,.26,.26);
 if(hair=='spike')for(const s of[-1,0,1])a('cone',hc,s*.17,2.05,0,.2,.35,.2);
 if(hair=='mohawk')a(0,hc,0,2.02,-.02,.1,.3,.55);
 if(hair=='cap')a(0,hc,0,1.88,.25,.5,.08,.35);
 if(hair=='crown')for(const s of[-1,0,1])a('cone',hc,s*.18,2.08,0,.17,.3,.17);
 if(extra=='skirt')a('cone',c,0,.72,0,.95,.5,.8);if(extra=='belt')a('cyl',0xffd166,0,.72,0,.7,.1,.55);
 if(extra=='pads')for(const s of[-1,1])a('ball',legs,s*.42,1.3,0,.36,.26,.36);
 if(extra=='pack')a(0,legs,0,1.05,-.34,.45,.55,.25);if(extra=='cape')a(0,0xb5179e,0,.95,-.34,.7,.95,.06).rotation.x=.18;
 g.legs.forEach(l=>l.children[0].material=mat(legs));g.scale.set(w,h,w);g.kind=i;g.size=[w,h];return g};
pose=function(o,t,dt){basePose(o,t,dt);const g=o.g;if(!o.p.done)return;const v=g.kind%3;
 if(v==0)g.rotation.y=t*6;if(v==1)g.position.y+=Math.abs(Math.sin(t*7))*.7;if(v==2)g.arms[1].rotation.z=2.4+Math.sin(t*10)*.4};
let room=false,look=0,filter='all';
const idle0=idle;idle=function(t,dt){idle0(t,dt);if(!hero)return;const[w,h]=hero.g.size;hero.g.scale.set(w*1.25,h*1.25,w*1.25);if(room)hero.g.rotation.y=t*.9};
const ui0=ui;ui=function(h,a){room=false;ui0(h,a)};
skin=function(){const preview=()=>{S.remove(hero.g);hero.g=runner(COL[save.color],save.hat,look)};if(!hero)showcase();preview();
 const c=ROSTER[look],n=Math.min(COL.length,3+save.wins),list=ROSTER.map((r,i)=>[r,i]).filter(([r])=>filter=='all'||r[1]==filter);
 ui(`<div class=panel><h2>${c[0]}</h2><p>${c[1]=='m'?'Male':'Female'}, ${c[8]}. ${has(c)?(save.char==look?'Selected':'Unlocked'):'Locked: '+need(c)}</p>
 <div class=row><button id=fa>All</button><button id=fm>Male</button><button id=ff>Female</button></div>
 <div class=row>${list.map(([r,i])=>`<button id=p${i} style="flex:1 0 28%">${has(r)?'':'🔒 '}${r[0]}</button>`).join('')}</div>
 ${has(c)&&save.char!=look?'<button id=pick>Select</button>':''}
 <div class=row>${COL.slice(0,n).map((x,i)=>`<button id=c${i} style="background:#${x.toString(16).padStart(6,'0')}">${i==save.color?'✓':'&nbsp;'}</button>`).join('')}</div>
 <div class=row><button id=hat>Change hat (short hair styles)</button><button id=ok>Back</button></div></div>`,
 {fa:()=>{filter='all';skin()},fm:()=>{filter='m';skin()},ff:()=>{filter='f';skin()},ok:()=>{look=save.char;menu()},
 hat:()=>{save.hat=(save.hat+1)%3;keep();skin()},...(has(c)&&save.char!=look?{pick:()=>{save.char=look;keep();skin()}}:{}),
 ...Object.fromEntries(list.map(([,i])=>['p'+i,()=>{look=i;skin()}])),...Object.fromEntries(COL.slice(0,n).map((x,i)=>['c'+i,()=>{save.color=i;keep();skin()}]))});
 $('ui').classList.add('home');room=true};
look=save.char;menu();
