// Poki SDK (https://sdk.poki.com/html5.html) and device handling
const P=()=>window.PokiSDK;let playing=false,loaded=false;window.adOn=false;
const overlay=(text,z)=>{const d=document.createElement('div');d.style.cssText=`position:fixed;inset:0;z-index:${z};display:none;place-items:center;background:#000d;text-align:center;padding:20px`;d.textContent=text;document.body.append(d);return d};
const shield=overlay('Advertisement',30),rotate=overlay('Turn your device sideways to play',25);
function ready(){if(loaded)return;loaded=true;$('loading').remove();P()?.gameLoadingFinished()}
P()?P().init().then(ready).catch(ready):ready();setTimeout(ready,5000);
function adStart(){window.adOn=true;shield.style.display='grid';for(const k in keys)keys[k]=0;joy.x=joy.z=0;ac?.suspend()}
function adEnd(){window.adOn=false;shield.style.display='none';ac?.resume()}
let asking=false;
async function adBreak(type){if(!P()||asking)return false;asking=true;
 if(playing){P().gameplayStop();playing=false}
 try{return await P()[type](adStart)}catch{return false}finally{adEnd();asking=false}}
// Commercial break before each campaign race (Poki decides whether an ad shows)
const playNow=play;play=function(k,n){if(asking||n>unlocked(k))return;if(!P())return playNow(k,n);adBreak('commercialBreak').then(()=>playNow(k,n))};
// Optional rewarded ad on the level-complete screen
const shown0=results;results=function(){shown0();if(!P()||!G?.level||!G.over||!$('next')||$('reward'))return;
 const b=document.createElement('button');b.id='reward';b.textContent='Watch an ad: +50 coins';$('next').before(b);
 b.onclick=async()=>{b.disabled=true;if(await adBreak('rewardedBreak')){save.coins+=50;keep();b.textContent='+50 coins added'}else b.textContent='No ad available'}};
addEventListener('keydown',e=>{if(window.adOn||asking){e.stopImmediatePropagation();e.preventDefault();return}
 if(/^(Space|Arrow)/.test(e.code)&&!/INPUT|SELECT/.test(e.target.tagName))e.preventDefault()},true);
addEventListener('wheel',e=>{if(G)e.preventDefault()},{passive:false});
addEventListener('touchmove',e=>{if(G&&!$('ui').contains(e.target))e.preventDefault()},{passive:false});
addEventListener('gesturestart',e=>e.preventDefault());
const pb=document.createElement('button');pb.id='pausebtn';pb.textContent='II';pb.style.cssText='position:fixed;top:8px;left:50%;width:48px;height:48px;z-index:5;display:none';document.body.append(pb);pb.onclick=()=>{if(G&&!G.over)pause()};
const stick=$('joy'),move=stick.onpointermove;
stick.onpointerdown=e=>{stick.setPointerCapture(e.pointerId);move(e)};
stick.onpointermove=e=>{if(!e.buttons)return;move(e);const l=Math.max(1,Math.hypot(joy.x,joy.z));joy.x/=l;joy.z/=l};
document.addEventListener('visibilitychange',()=>{if(document.hidden){if(G&&G.skill&&!paused&&!G.over)pause();ac?.suspend()}else if(!window.adOn)ac?.resume()});
// One place reports gameplay start and stop
setInterval(()=>{const want=!!(G&&G.t>0&&!G.over&&!paused&&!asking&&!document.hidden);
 if(want!=playing){playing=want;want?P()?.gameplayStart():P()?.gameplayStop()}
 const touch=matchMedia('(pointer:coarse)').matches;pb.style.display=touch&&G&&!G.over?'block':'none';rotate.style.display=touch&&innerHeight>innerWidth?'grid':'none'},100);
addEventListener('error',()=>{if($('crash'))return;const b=document.createElement('button');b.id='crash';b.textContent='Something went wrong. Tap to reload';b.style.cssText='position:fixed;bottom:8px;left:30%;z-index:40';b.onclick=()=>location.reload();document.body.append(b)});
