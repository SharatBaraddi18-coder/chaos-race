const geo={ball:new T.SphereGeometry(.5,14,10),cap:new T.CapsuleGeometry(.5,1,4,10),cyl:new T.CylinderGeometry(.5,.5,1,14),cone:new T.ConeGeometry(.5,1,9)};
const part=(p,g,c,x,y,z,sx,sy,sz)=>{const m=mesh(c,p);if(g)m.geometry=geo[g];m.position.set(x,y,z);m.scale.set(sx,sy,sz);return m};
function runner(c,hat=0){const g=new T.Group(),b=new T.Group();g.add(b);
 part(b,'cap',c,0,.95,0,.65,.42,.5);part(b,'ball',0xffd9b3,0,1.62,0,.58,.55,.55);
 for(const x of[-.12,.12])part(b,'ball',0x1b1464,x,1.67,.25,.09,.12,.06);
 if(hat==0)part(b,'ball',c,0,1.82,-.02,.62,.32,.6);else if(hat==1)part(b,'cone',0xffd166,0,2.1,0,.4,.5,.4);else if(hat==2)for(const x of[-.2,.2])part(b,'cap',0xffffff,x,2.1,0,.14,.25,.1);
 const limb=(x,y,col,len)=>{const q=new T.Group();q.position.set(x,y,0);b.add(q);part(q,'cap',col,0,-len/2,0,.2,len/2,.2);return q};
 g.body=b;g.legs=[limb(-.18,.65,0x2b2d6e,.62),limb(.18,.65,0x2b2d6e,.62)];g.arms=[limb(-.42,1.28,c,.6),limb(.42,1.28,c,.6)];S.add(g);return g}
function pose(o,time,dt){const p=o.p,g=o.g,run=Math.hypot(p.vx,p.vz),air=p.y>.15||p.y<-.15,k=Math.min(1,dt*14),dash=p.cd>1.6;
 g.position.set(p.x,p.y+(!air&&run>1?Math.abs(Math.sin(time*13))*.08:0),p.z);
 const ease=(q,a,v)=>q.rotation[a]+=(v-q.rotation[a])*k;
 g.legs.forEach((l,i)=>ease(l,'x',dash?-1.3:air?(i?.8:-.5):Math.sin(time*13+i*Math.PI)*Math.min(1,run/6)));
 g.arms.forEach((a,i)=>{ease(a,'x',p.done?-2.9:air?-2.2:-Math.sin(time*13+i*Math.PI)*Math.min(1,run/6));ease(a,'z',(i?1:-1)*(air?.6:.15))});
 ease(g.body,'x',p.stun>0?-.7:dash?-1:run>1?.18:0);
 if(run>1){let d=Math.atan2(p.vx,p.vz)-g.rotation.y;g.rotation.y+=Math.atan2(Math.sin(d),Math.cos(d))*k}}
const sky=new T.Mesh(new T.SphereGeometry(200,24,12),new T.ShaderMaterial({side:T.BackSide,depthWrite:false,uniforms:{a:{value:new T.Color()},b:{value:new T.Color()}},
 vertexShader:'varying float h;void main(){h=normalize(position).y;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
 fragmentShader:'uniform vec3 a;uniform vec3 b;varying float h;void main(){gl_FragColor=vec4(mix(b,a,clamp(h*2.+.15,0.,1.)),1.);}'}));
const seaGeo=new T.PlaneGeometry(400,400,60,60).rotateX(-Math.PI/2),sea=new T.Mesh(seaGeo,new T.MeshPhongMaterial({flatShading:true,shininess:60}));
const N=250,dots=new T.BufferGeometry();dots.setAttribute('position',new T.BufferAttribute(new Float32Array(N*3).map((_,i)=>(Math.random()-.5)*(i%3==1?20:40)),3));
const motes=new T.Points(dots,new T.PointsMaterial({size:.18,transparent:true,opacity:.8}));
S.add(sky,sea,motes);let decor,shown=-1;
function scene(m){if(shown==m)return;shown=m;if(decor)S.remove(decor);decor=new T.Group();S.add(decor);
 const M=C.MAPS[m],st=M.look?M.look[6]:m,[top,low,water,mote]=M.look||[[0x2f7df6,0xcdeeff,0x3aa7e0,0xffffff],[0x160609,0x9a2a0a,0xff4d00,0xffb347],[0x0b5d6b,0xbfe8a0,0x1f8a70,0xfff275]][m];
 sky.material.uniforms.a.value.set(top);sky.material.uniforms.b.value.set(low);S.fog=new T.Fog(low,45,140);S.background=null;
 sea.material.color.set(water);sea.material.emissive.set(st==1?0x992200:0);motes.material.color.set(mote);
 for(let z=-20,i=0;z<C.len(m)+40;z+=9,i++){const s=i%2?1:-1,x=s*(14+i*7%9);
  if(st==0){part(decor,'cone',0xa06a4a,x,-4,z,7,8,7).rotation.x=Math.PI;part(decor,'cyl',0x6ccf5a,x,.3,z,7,.8,7);part(decor,'cone',i%3?0xef476f:0x9b5de5,x,3,z,2,5,2);
   for(let j=0;j<3;j++)part(decor,'ball',0xffffff,-x*1.6+j*2,10+i%4*2,z+j,4,2.4,3)}
  if(st==1){part(decor,'cyl',0x4a4450,x,-1,z,3,14+i%3*4,3);part(decor,'cyl',0xff7b00,x,5+i%3*2,z,3.3,.6,3.3);part(decor,'ball',0x555058,x,9+i%3*2,z,4,3,4);part(decor,'cone',0x2d2327,-x*1.4,-4,z,9,12,9)}
  if(st==2){part(decor,'cyl',0x6b4423,x,-1,z,1.4,16,1.4);for(let j=0;j<3;j++)part(decor,'cone',j%2?0x2d9c4b:0x52b788,x,5+j*2,z,8-j*2,3,8-j*2);part(decor,'ball',0x2d6a4f,-x,-5,z,7,5,7)}}
 decor.traverse(o=>o.castShadow=false)}
function fxTick(time,at){sky.position.copy(cam.position);const v=seaGeo.attributes.position;
 for(let i=0;i<v.count;i++)v.setY(i,Math.sin(v.getX(i)*.3+time*1.5)*.5+Math.cos(v.getZ(i)*.25+time)*.5);v.needsUpdate=true;
 sea.position.set(0,-13,at.z);motes.position.set(at.x,4+Math.sin(time*.7),at.z+8);motes.rotation.y=time*.05}
// Original looping tunes, generated in code
let beat=0;const TUNES=[[0,4,7,12,7,4,9,7],[0,0,3,0,6,5,3,-2],[0,5,7,10,12,10,7,5]];
function note(f,d,vol,type){if(!ac)return;const o=ac.createOscillator(),g=ac.createGain(),n=ac.currentTime;o.type=type;o.frequency.value=f;g.gain.setValueAtTime(vol,n);g.gain.exponentialRampToValueAtTime(.001,n+d);o.connect(g).connect(ac.destination);o.start();o.stop(n+d)}
setInterval(()=>{if(!ac||!save.music||document.hidden)return;const m=Math.max(0,shown),M=C.MAPS[m],s=TUNES[M.look?M.look[6]:m][beat%8]+(M.world||0)%5;
 note(220*2**((s+[0,2,-3][M.look?M.look[6]:m])/12),.2,.03,'triangle');if(beat%4==0)note(55*2**((beat%16<8?0:5)/12),.5,.07,'sine');beat++},200);
addEventListener('pointerdown',()=>{ac=ac||new AudioContext();window.adOn||ac.resume()});
addEventListener('blur',()=>{for(const k in keys)keys[k]=0;joy.x=joy.z=0});
quality();menu();
