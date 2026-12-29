// Stage scenery. Add a builder, then name it in STAGES
const put=(g,c,x,y,z,sx,sy,sz)=>part(decor,g,c,x,y,z,sx,sy,sz),spin=[],flash=new T.DirectionalLight(0xcfe4ff,0);S.add(flash);
const PROPS={
 island(x,z){put('cone',0x9a6a48,x,-5,z,8,9,8).rotation.x=Math.PI;put('cyl',0x6ccf5a,x,-.2,z,8,.8,8);put('ball',0x2d9c4b,x,2,z,3,3,3)},
 mountain(x,z){put('cone',0x6d7fa8,x*2.6,-2,z,22,26,22);put('cone',0xffffff,x*2.6,8,z,8,7,8)},
 stand(x,z){for(let j=0;j<4;j++){put(0,0x44507a,x+Math.sign(x)*j*2,j*1.5-3,z,2,1,13);for(let q=-5;q<6;q+=2.5)put('ball',[0xef476f,0xffd166,0x06d6a0][(j+q+9|0)%3],x+Math.sign(x)*j*2,j*1.5-2,z+q,.8,.9,.8)}put('cyl',0xdddddd,x,3,z,.4,14,.4);put('ball',0xfff6a0,x,10,z,2,1,2)},
 storm(x,z){for(let j=0;j<4;j++)put('ball',0x3b4256,x+j*3,9+j%2*2,z+j,7,4,5);put('cone',0x2b3040,x*2,-4,z,10,18,10)},
 gold(x,z){put('cyl',0xffd166,x,0,z,3,14,3);put('cone',0xfff0b3,x,9,z,5,5,5);put('ball',0xffffff,x,-7,z,12,5,12);const r=new T.Mesh(new T.TorusGeometry(5,.3,6,30),new T.MeshBasicMaterial({color:new T.Color().setHSL(z/90%1,.9,.6)}));r.position.set(x*1.5,6,z);decor.add(r)},
 ring(x,z){const r=new T.Mesh(new T.TorusGeometry(6,.7,8,24),mat(0x9b5de5));r.position.set(x*1.4,3,z);decor.add(r);spin.push(r)},
 tree(x,z){put('cyl',0x6b4423,x,0,z,1.4,16,1.4);for(let j=0;j<3;j++)put('cone',0x2d9c4b,x,6+j*2,z,9-j*2,3,9-j*2)},
 falls(x,z){put(0,0x55705a,x*1.3,0,z,6,18,8);put(0,0xbdefff,x*1.3-Math.sign(x)*3.1,-1,z,.3,18,3)},
 ruin(x,z){for(const d of[-3,3])put('cyl',0xc2b280,x,0,z+d,1.6,12,1.6);put(0,0xd8c99b,x,6.5,z,3,1.2,9)},
 ice(x,z){for(let j=0;j<3;j++)put('cone',0xbfe9ff,x+j*2,j,z+j*2,2.5,10-j*2,2.5)},
 volcano(x,z){put('cone',0x3a2a2a,x*2,-4,z,20,20,20);put('ball',0xff5400,x*2,6,z,4,3,4);put('ball',0x555058,x*2,10,z,5,4,5)},
 factory(x,z){put(0,0x4a4450,x,-2,z,6,10,8);for(const d of[-2,2]){put('cyl',0x77707d,x,6,z+d,1.5,8,1.5);put('cyl',0xff7b00,x,10,z+d,1.8,.5,1.8)}},
 tower(x,z){const h=14+Math.abs(z*7%16);put(0,0x1b1040,x*1.3,h/2-10,z,5,h,6);for(let y=-6;y<h-10;y+=3)put(0,[0xf72585,0x00f5d4,0xffd166][Math.abs(y+z)%3|0],x*1.3-Math.sign(x)*2.6,y,z,.15,.6,5)},
 pyramid(x,z){put('cone',0xd9a95c,x*2,-1,z,18,13,18);put('ball',0xe9c46a,x,-7,z,14,6,14)},
 coral(x,z){for(let j=0;j<5;j++)put('cap',[0xff6b9a,0xff9f1c,0x9b5de5][j%3],x+j-2,j%2-2,z+j%3,.8,3+j%3,.8)},
 whale(x,z){put('ball',0x33658a,x*2,8,z,5,4,13);put('cone',0x33658a,x*2,8,z-8,6,4,1)},
 planet(x,z){put('ball',[0xe76f51,0x457b9d,0xf4a261][Math.abs(z)%3|0],x*3,8,z,12,12,12);put(0,0xadb5bd,-x,2,z,7,.5,2);put('cyl',0xdee2e6,-x,2,z,2,5,2)}};
// five stages for each of the ten worlds
const STAGES=['island,mountain gold,island stand,island mountain,tree gold,mountain','island,mountain stand storm gold ring,storm','tree falls,tree ruin,tree tree,ring falls,ruin',
'mountain,ice ice mountain ice,storm ice,mountain','factory volcano factory,volcano volcano,ruin factory,ring','tower tower,ring tower,planet tower,gold tower,storm',
'pyramid ruin,pyramid pyramid,storm ruin mountain,pyramid','coral coral,ruin coral,whale whale,coral ruin,whale','planet planet,ring planet,factory ring,planet ring,tower',
'island,volcano tower,storm planet,ice ruin,whale ring,volcano'].map(s=>s.split(' ').map(x=>x.split(',')));
const baseScene=scene,baseTick=fxTick;let stormy=false;
scene=function(m){const M=C.MAPS[m],fresh=shown!=m;baseScene(m);if(!fresh)return;spin.length=0;stormy=false;if(M.stage==null)return;
 decor.clear();const names=STAGES[M.world][M.stage];stormy=names.includes('storm');
 for(let z=0,i=0;z<C.len(m)+40;z+=14,i++)for(const s of[-1,1])PROPS[names[(i+(s>0))%names.length]](s*(17+i*5%7),z+(s>0?7:0));
 decor.traverse(o=>o.castShadow=false);
 const u=sky.material.uniforms,shift=[0,.04,-.03,.09,-.08][M.stage],light=[0,-.05,-.18,.08,-.1][M.stage];
 for(const c of[u.a.value,u.b.value,S.fog.color,sea.material.color]){c.offsetHSL(shift,0,light);if(stormy)c.multiplyScalar(.4)}};
fxTick=function(t,at){baseTick(t,at);spin.forEach((r,i)=>r.rotation.z=t*(i%2?.4:-.4));flash.intensity=stormy&&t%5<.12?2.5:0};
// Knockout shake and warning sound
let hits=0,shake=0,warned=0;const tickW=fxTick;
fxTick=function(t,at){tickW(t,at);if((at.hit||0)>hits){shake=.5;beep(90,.4)}hits=at.hit||0;
 if(G&&t-warned>1.2&&C.world(G.map,Math.max(0,G.t),G.ev,at.z,1).marks.some(q=>q.z>at.z&&q.z-at.z<15)){beep(660,.08);warned=t}
 if(shake>0){shake-=.016;cam.position.x+=(Math.random()-.5)*shake;cam.position.y+=(Math.random()-.5)*shake}};
// Knockout announcements and bursts
const WHY={arrow:'an arrow',strike:'a strike',wave:'a wave',roll:'a boulder',saw:'a saw blade',spike:'floor spikes',crush:'a crusher',cannon:'a cannonball',fall:'a fall'};
const feed=document.createElement('div');feed.style.cssText='position:fixed;top:8px;right:10px;text-align:right;text-shadow:1px 1px #000;pointer-events:none';document.body.append(feed);
function announce(name,by){const d=document.createElement('div');d.textContent=name+(name=='You'?' were':' was')+' knocked out by '+(WHY[by]||'a trap');feed.append(d);setTimeout(()=>d.remove(),2500)}
const bits=Array.from({length:40},()=>{const m=new T.Mesh(cube,new T.MeshBasicMaterial({color:0xffd166}));m.visible=false;S.add(m);return m}),seen=new WeakMap();let next=0,prev=performance.now();
const tickK=fxTick;fxTick=function(t,at){tickK(t,at);if(!G||!G.me)return;const dt=Math.min(.05,(performance.now()-prev)/1000);prev=performance.now();
 for(const o of[G.me,...G.others.values()]){const s=seen.get(o)||{hit:o.p.hit||0,x:o.p.x,y:o.p.y,z:o.p.z};
  if((o.p.hit||0)>s.hit){announce(o==G.me?'You':o.name,o.p.by);for(let j=0;j<12;j++){const b=bits[next++%40];b.visible=true;b.position.set(s.x,Math.max(s.y,0)+1,s.z);b.userData={v:new T.Vector3(Math.random()*8-4,Math.random()*8,Math.random()*8-4),life:.8}}
   if(o==G.me&&!G.skill)ws?.send(JSON.stringify({type:'ko',by:o.p.by}))}
  seen.set(o,{hit:o.p.hit||0,x:o.p.x,y:o.p.y,z:o.p.z})}
 for(const b of bits)if(b.visible){const u=b.userData;u.v.y-=20*dt;b.position.addScaledVector(u.v,dt);b.scale.setScalar(u.life*.4);if((u.life-=dt)<0)b.visible=false}};
