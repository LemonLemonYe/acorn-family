// Touch preferences are shared by every stage and kept separate from scores.
const startCamera=()=>typeof isTouch!=='undefined'&&isTouch&&H<1040?-167:0;
const stick={id:null,x:0,y:0,dx:0,dy:0,axis:0};
const defaults={stickScale:90,stickClear:60,jumpScale:90,jumpClear:60};
const prefs={...defaults};
const prefKey='touch_layout_v2';
for(const [k,v] of Object.entries(load(prefKey,{})||{})){
 if(Object.keys(defaults).includes(k)&&Number.isFinite(v))
   prefs[k]=k.endsWith('Scale')?clamp(v,60,140):clamp(v,0,95)
}
function padGeometry(){
 const r=(W<770?90:98)*prefs.stickScale/100;
 return {x:max(W<770?120:136,r+29),y:H-r-32,r}
}
function jumpGeometry(){
 const r=(W<770?72:78)*prefs.jumpScale/100;
 return {x:W-max(r+34,W<770?92:102),y:H-max(r+34,96),r}
}
function stopSprint(m){
 if(m){m.runDir=0;m.runHeld=0;m.sprint=0}
}
function releaseStick(id){
 if(id!=null&&id!==stick.id)return;
 if(stick.id!=null&&world)stopSprint(world);
 stick.id=null;stick.dx=stick.dy=stick.axis=0
}
function dragStick(e,start=false){
 if(mode!=='play'||!e)return;
 const {x,y,r}=padGeometry(),px=e.clientX*W/innerWidth,py=e.clientY*H/innerHeight;
 if(start){
  if(stick.id!==null&&stick.id!==e.pointerId)return;
  stick.id=e.pointerId;
  const close=Math.hypot(px-x,py-y)<r*1.35;
  stick.x=close?x:clamp(px,r+12,min(W*.36,330));
  stick.y=close?y:clamp(py,H-r*2.28,H-r-15)
 }
 if(stick.id!==e.pointerId)return;
 const dx=px-stick.x,dy=py-stick.y,lim=r*.59;
 const len=Math.hypot(dx,dy),s=min(1,lim/max(len,.001));
 stick.dx=dx*s/lim;stick.dy=dy*s/lim;
 const horizontal=abs(stick.dx);
 stick.axis=horizontal<.15?0:Math.sign(stick.dx)*clamp((horizontal-.1)*1.28,.18,1);
 if(abs(stick.axis)<.96||world.runDir!==Math.sign(stick.axis))stopSprint(world)
}
window.addEventListener('pointermove',e=>dragStick(e),{passive:true});
window.addEventListener('resize',()=>{releaseStick();touches.clear();stopSprint(world)});
window.addEventListener('keyup',e=>{
 if(world&&mode==='play'&&stick.id===null&&['ArrowLeft','ArrowRight','KeyA','KeyD'].includes(e.code)){
  if(world.runDir===(e.code==='KeyA'||e.code==='ArrowLeft'?-1:1))stopSprint(world)
 }
});
// Count continuous input in simulation time. No burst impulse survives a
// release. Normal ice friction, jumps and water buoyancy still apply.
function advanceSprint(m,input,dt){
 if(abs(input)<.96){stopSprint(m);return}
 const dir=Math.sign(input);
 if(m.runDir!==dir){stopSprint(m);m.runDir=dir}
 m.runHeld=min(1.28,m.runHeld+dt);
 if(m.runHeld>=1-1e-8){
  const ramp=clamp((m.runHeld-1+dt)/.28,0,1);
  m.sprint=ramp*(2-ramp)
 }
}
function travelSpeed(m){
 const v=m.p.vx;
 return v*m.runDir>0?v*(1+m.sprint*(m.ocean?.28:.35)):v
}
function sprintTrail(m,p){
 if(!m.sprint||mode!=='play'||p.vx*m.runDir<110)return;
 c.save();c.translate(p.x,p.y-37);c.scale(m.runDir,1);
 c.globalAlpha=.76*m.sprint;
 for(let i=-1;i<=1;i++){
  const x=-17-abs(i)*10,y=i*10;
  const len=(70-abs(i)*19)*(1+.13*sin(m.clock*25+i));
  const g=c.createLinearGradient(x-len,y,x,y);g.addColorStop(0,'#00cbea00');g.addColorStop(.67,'#82fcfca6');g.addColorStop(1,'#ffffff');
  line([x-len,y,x,y],g,5-abs(i))
 }
 if(m.ocean)bubble(-71,-13,5);else star(-55,-15,4,'#fff9ae');
 c.restore()
}
// Flatten first so drawing multiple overlapping strokes doesn't increase
// the configured opacity. Cache the reusable control art between frames.
const buttonArt=new Map();
function decal(id,x,y,r,alpha,render){
 if(!buttonArt.has(id)){
  const layer=document.createElement('canvas');layer.width=layer.height=360;
  const dest=c;
  try{
   c=layer.getContext('2d');c.translate(180,180);c.scale(2,2);c.lineJoin=c.lineCap='round';
   render()
  }finally{c=dest}
  buttonArt.set(id,layer)
 }
 c.save();c.globalAlpha=alpha;
 const size=2.4*r;
 c.drawImage(buttonArt.get(id),x-size/2,y-size/2,size,size);c.restore()
}
function drawJoystick(m,list){
 const pad=padGeometry(),active=stick.id!==null;
 const x=active?stick.x:pad.x,y=active?stick.y:pad.y,r=pad.r,alpha=1-prefs.stickClear/100;
 decal('base',x,y,r,alpha,()=>{
  oval(0,0,75,75,'#07345185','#072637cd',5);
  oval(0,0,75,75,null,'#fff',2.9);
  oval(0,0,67,67,null,'#c0f7ff99',1.3);
  for(let side of [-1,1]){
   c.save();c.scale(side,1);
   line([48,-11,59,0,48,11],'#0a354e',8);line([48,-11,59,0,48,11],'white',5);c.restore()
  }
 });
 if(active&&m.runHeld>0){
  c.save();c.globalAlpha=alpha;
  c.beginPath();c.arc(x,y,r-2,-PI*.5,-PI*.5+TAU*min(1,m.runHeld));paint(null,m.sprint?'#fff28c':'#7cffff',4);
  c.restore()
 }
 decal('thumb',x+stick.dx*r*.57,y+stick.dy*r*.57,r*.41,alpha,()=>{
  oval(0,0,74,74,grad(-74,148,'#e5fcffac','#68d5edd1','#156881cc'),'#092b46cc',10);
  oval(0,0,74,74,null,'#ffffff',6);
  c.beginPath();c.arc(0,0,58,3.6,5.46);paint(null,'#ffffffba',5)
 });
 const h=max(208,r*2.9);
 list.push(['stick','方向摇杆',0,H-h,min(W*.47,max(276,pad.x+r*1.5)),h,e=>dragStick(e,true),true])
}
function jumpControl(m,list){
 const {x,y,r}=jumpGeometry(),hit=max(r+9,44*W/innerWidth),active=held('jump');
 const label=m.ocean?'上浮':'跳跃';
 list.push(['jump',label,x-hit,y-hit,hit*2,hit*2,jump,true]);
 decal(label,x,y,r*(active?.92:1),1-prefs.jumpClear/100,()=>{
  oval(0,0,75,75,grad(-75,150,'#ffdd7960','#ffb125a6','#bd5205bf'),'#593215cb',6);
  oval(0,0,75,75,null,'#fff9de',3.4);
  oval(0,0,67,67,null,'#ffefa4ae',1.7);
  path([-35,-13,0,-44,35,-13,15,-13,15,6,-15,6,-15,-13],'#fffcde','#743307',3.1);
  if(m.ocean){for(let j of [-1,1])oval(31*j,1,5,5,null,'#fffefa',3)}
  else line([-10,13,10,13],'#fffde0',4);
  word(label,0,36,25,'#ffffff','#6d3407',4.8)
 })
}
function touchDeck(m,list){drawJoystick(m,list);jumpControl(m,list)}
