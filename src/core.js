let cv=document.querySelector('canvas'),c=cv.getContext('2d',{alpha:false}),nav=document.querySelector('main'),pics={};
const PI=Math.PI, TAU=PI*2, {sin,cos,abs,max,min,floor,round}=Math, clamp=(v,a,b)=>max(a,min(v,b)),lerp=(a,b,t)=>a+(b-a)*t,rand=(n)=>Math.random()*n;
const names=['栗爸','小栗','栗妈'], looks=['水手服','星月装','粉色古装','橘色古装'];
const colors=[['#1748a7','#ff5436'],['#7543b4','#ffcd58'],['#ff96ad','#c93c64'],['#fb7728','#008775']];
const bucket=k=>'acorn_v1_'+(/^(clear1|elapsed1|points1|stageBest1)$/.test(k)?'wreck_':'')+(/^(elapsed|clear|best|stageBest)/.test(k)?'switches_':'')+k;
const save=(k,v)=>{try{localStorage.setItem(bucket(k),JSON.stringify(v))}catch{}},load=(k,v)=>{try{return JSON.parse(localStorage.getItem(bucket(k)))??v}catch{return v}};
let W,H,D,offset=0,t=0,mode='loading',hero=load('hero',1),outfit=load('outfit',2),muted=load('muted',false),best=load('best',0),since=0,anim=0,hover='',isTouch=matchMedia('(pointer:coarse)').matches,dirty=true;
let keys=new Set(),touches=new Map(),controls={},world,ac,musicT=0,beat=0;
function resize(){
 const r=innerWidth/innerHeight;
 W=clamp(r*720,1050,1940);
 if(r<1.18)W=clamp(r*910,640,1050);
 H=W/r;
 if(H<655){H=655; W=H*r}
 D=clamp(devicePixelRatio*innerWidth/W,.85,2.3);
 cv.width=Math.round(W*D);cv.height=Math.round(H*D);
 c.setTransform(cv.width/W,0,0,cv.height/H,0,0);
 offset=(H-720)*(H>720?.53:.8);
 dirty=true;
}
function wake(){try{if(!ac)ac=new (window.AudioContext||window.webkitAudioContext)();if(ac.state==='suspended')ac.resume()}catch{}}
function tone(hz,dur=.14,vol=.08,type='sine',delay=0,end){
 if(!ac||muted)return;
 let at=ac.currentTime+delay,o=ac.createOscillator(),g=ac.createGain();
 o.type=type;o.frequency.setValueAtTime(hz,at);if(end)o.frequency.exponentialRampToValueAtTime(end,at+dur*.85);
 g.gain.setValueAtTime(.0001,at);g.gain.exponentialRampToValueAtTime(vol,at+.008);g.gain.exponentialRampToValueAtTime(.0001,at+dur);
 o.connect(g).connect(ac.destination);o.start(at);o.stop(at+dur+.01)
}
function trill(notes,step=.09,volume=.09){notes.forEach((f,i)=>tone(f,.36,volume,'sine',i*step))}
function sound(id){
 if(id==='jump')tone(335,.19,.08,'triangle',0,830);
 if(id==='coin'){tone(1050,.09,.085);tone(1575,.29,.075,'sine',.057)}
 if(id==='block'){tone(180,.14,.11,'triangle',0,88);tone(1320,.37,.075,'sine',.09)}
 if(id==='hit')tone(246,.35,.12,'triangle',0,60);
 if(id==='bounce')tone(450,.23,.1,'triangle',0,980);
 if(id==='select')trill([720,960],.063,.06);
 if(id==='check')trill([523,659,784,1046]);
 if(id==='win')trill([523,659,784,1046,880,1046,1318,1568],.13,.11)
}
function music(dt){
 if(mode!=='play'||!ac||muted)return;
 musicT-=dt;if(musicT>0)return;musicT+=.192;
 const m=skyMode()?[74,78,81,86,0,83,81,78,74,0,69,71,74,76,78,0,81,83,86,90,88,0,86,81,83,81,78,0,76,0,74,0]:[72,76,79,0,81,79,76,0,74,76,79,0,74,0,67,0,69,72,76,79,81,0,79,76,74,0,67,69,72,0,0,0];
 const hz=i=>440*2**((i-69)/12);
 if(m[beat])tone(hz(m[beat]),.33,.023,'sine');
 if(beat%4===0)tone(hz([48,52,55,50,53,57,55,48][beat/4]),.56,.033,'triangle');
 if(beat%4===2)tone(hz([60,64,59,62,60,65,62,64][floor(beat/4)]),.2,.013,'sine');
 beat=(beat+1)%32;
}
function buttons(list){
 const exist=new Set();
 for(const [key,label,x,y,w,h,fn,press] of list){
   exist.add(key);let e=controls[key];
   if(!e){
     e=document.createElement('button');controls[key]=e;e.dataset.key=key;nav.append(e);
     e.onpointerenter=()=>{hover=key};e.onpointerleave=()=>{if(hover===key)hover=''};
     e.onpointerdown=ev=>{ev.preventDefault();wake();if(e.press){e.setPointerCapture(ev.pointerId);touches.set(ev.pointerId,key);e.fire(ev)}};
     e.onlostpointercapture=e.onpointercancel=e.onpointerup=ev=>{touches.delete(ev.pointerId);releaseStick(ev.pointerId)};
     e.onclick=ev=>{wake();if(!e.press||ev.detail===0&&key!=='stick')e.fire()};
   }
   e.setAttribute('aria-label',label);e.fire=fn;e.press=!!press;e.style.cssText='left:'+x/W*100+'%;top:'+y/H*100+'%;width:'+w/W*100+'%;height:'+h/H*100+'%';
 }
 for(const k of Object.keys(controls))if(!exist.has(k)){controls[k].remove();delete controls[k];if(k===hover)hover=''}
 dirty=false
}
const held=k=>[...touches.values()].includes(k);
function state(next){stopSprint(world);releaseStick();mode=next;since=0;dirty=true;keys.clear();touches.clear();hover=''}
function select(i){hero=(i+3)%3;save('hero',hero);sound('select');anim=t;dirty=true}
function wear(i){outfit=(i+looks.length)%looks.length;save('outfit',outfit);sound('select');anim=t;dirty=true}
function toggle(){muted=!muted;save('muted',muted);sound('select');dirty=true}
function pause(){if(mode==='play')state('pause');else if(mode==='pause')state('play')}
function enterMenu(){closeAtlas();state('menu');anim=t}
function keyboard(e){
 const k=e.code;
 if(mode==='tuning'){if(k==='Escape'){e.preventDefault();closeTuning()}return}
 if(mode==='map'||mode==='guide'){
  if(k==='Escape'){e.preventDefault();dismissAtlas()}
  if(mode==='map'&&document.activeElement.tagName!=='BUTTON'&&(k==='Enter'||k==='Space')){e.preventDefault();chooseStage(place);return}
  if(mode==='map'&&/^Digit[1-8]$/.test(k))chooseStage(Number(k.slice(-1))-1);
  return
 }
 if(k==='Tab'||e.metaKey||e.ctrlKey||e.altKey)return;
 if(['Space','Enter'].includes(k)&&document.activeElement.tagName==='BUTTON'&&mode!=='play')return;
 if(['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','Enter','Space','KeyA','KeyD','KeyW','KeyS','Escape','KeyP','KeyM','KeyR','KeyQ','KeyE'].includes(k))e.preventDefault();else return;
 if(e.repeat)return;
 wake();keys.add(k);
 if(k==='KeyM')return toggle();
 if(mode==='menu'){
   if(k==='Escape')return openMap();
   if(k==='KeyM')return;
   if(k==='KeyQ'||k==='KeyE')changeSite(k==='KeyQ'?-1:1);
   if(['ArrowLeft','KeyA'].includes(k))select(hero-1);
   if(['ArrowRight','KeyD'].includes(k))select(hero+1);
   if(['ArrowUp','KeyW'].includes(k))wear(outfit-1);
   if(['ArrowDown','KeyS'].includes(k))wear(outfit+1);
   if(['Space','Enter'].includes(k))startFromMenu()
 }else if(mode==='play'){
   if(['ArrowUp','Space','KeyW'].includes(k))jump();
   if(['Escape','KeyP'].includes(k))pause()
 }else if(mode==='help'){if(['Escape','Enter','Space'].includes(k))enterMenu()}
 else if(mode==='pause'){
   if(['Enter','Escape','KeyP','Space'].includes(k))pause();
   if(k==='KeyR'&&!world.run)start()
 }else if(mode==='win'||mode==='lost'){
   if(k==='Escape'){if(world.run&&!world.verdict)confirmLeaving();else if(world.run)openMap();else enterMenu()}if(k==='Enter'||k==='Space')primaryOutcome()
 }
}
window.addEventListener('resize',resize);
window.addEventListener('keydown',keyboard);
window.addEventListener('keyup',e=>keys.delete(e.code));
window.addEventListener('blur',()=>{keys.clear();touches.clear();releaseStick();if(mode==='play')pause()});
window.addEventListener('pointerdown',e=>{if(e.pointerType==='touch'&&!isTouch){isTouch=true;dirty=true}});
document.addEventListener('visibilitychange',()=>{if(document.hidden&&mode==='play')pause()});
document.addEventListener('contextmenu',e=>e.preventDefault());
