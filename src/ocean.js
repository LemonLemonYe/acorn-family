// The center of the diving bell follows these bends in the hull. Wooden
// timbers are solid. The swimming critters are the only contact hazards.
const tides=[[143,385],[427,366],[762,238],[1020,245],[1420,469],[1630,457],
 [1990,282],[2210,326],[2590,365],[2820,391],[3220,234],[3530,234],[4030,486],[4330,476],
 [4730,243],[5010,241],[5490,463],[5640,479],[6060,407],[6200,361],[6570,224],
 [6790,231],[7250,484],[7400,476],[7780,256],[8030,236],[8400,455]];
function waterPath(x){
 for(let j=1;j<tides.length;j++){
  let [a,h]=tides[j-1],[b,v]=tides[j];
  if(x<=b)return lerp(h,v,clamp((x-a)/(b-a),0,1))
 }
 return 455
}
function wreckCourse(solids,coins,checkpoints){
 GOAL=8400;LENGTH=8870;
 checkpoints.splice(0,checkpoints.length,2210,4330,6200);
 solids.push({type:'sea',x:0,r:LENGTH,y:597});
 const ribs=[
 // x, collision width, open edge, ceiling, sprite, display width
 [813,77,339,0,0,236],[1400,152,324,1,2,356],
 [2560,166,246,1,2,309],[2560,203,491,0,1,345],
 [3370,225,355,0,3,258],[4050,157,351,1,2,283],
 [4780,97,367,0,0,194],[5540,150,329,1,2,302],
 [6570,213,347,0,1,353],[7240,152,346,1,2,310],[7840,175,379,0,3,231]
 ].map(([x,w,edge,top,art,width])=>({x,w,edge,top,art,width}));
 const reefs=[[1884,458,37,4],[3670,452,48,5],[5075,466,54,4],[6890,444,62,5],[7590,170,27,4]]
  .map(([x,y,amp,kind])=>({x,x0:x,y0:y,y,amp,kind}));
 const doors=[{x:5640,y:485,barrier:6005},{x:8030,y:223,barrier:8370}];
 for(let x=251;x<GOAL-112;x+=76){
  if(!doors.some(a=>abs(a.x-x)<76)&&!checkpoints.some(v=>abs(v-x)<49)&&abs(x-6005)>45)coins.push({x,y:waterPath(x)})
 }
 return {ribs,reefs,doors,stars:[{x:1707,y:205},{x:6980,y:515}],block:null}
}
function swim(m,p,input,high,dt){
 if(input)p.dir=Math.sign(input);
 p.ground=false;p.standing=null;p.grace=0;p.immune=max(0,p.immune-dt);
 p.vx+=clamp(300*input-p.vx,-1540*dt,1540*dt);
 if(p.buffer>0){if(!high||p.vy>0)p.vy=-175;p.buffer=0;tone(386,.132,.036,'sine',0,682)}
 const sink=keys.has('ArrowDown')||keys.has('KeyS')||stick.dy>.45;
 p.vy+=clamp((high?-282:sink?354:240)-p.vy,-1510*dt,1440*dt);
 const prev=p.x,sea=m.ocean;
 p.x=clamp(p.x+travelSpeed(m)*dt,50,GOAL);
 let y=clamp(p.y-38+p.vy*dt,139,559);
 if(y<=139||y>=559)p.vy=0;
 p.stride+=abs(p.vx)*dt;
 sea.block=null;
 for(const rib of sea.ribs){
  const bound=rib.w/2+29,edge=rib.edge+(rib.top?31:-31);
  if(abs(p.x-rib.x)>=bound||(rib.top?y>=edge:y<=edge))continue;
  if(abs(prev-rib.x)>=bound-.01){
   p.x=rib.x+(prev<rib.x?-1:1)*bound;p.vx=0;stopSprint(m);sea.block=rib
  }else {y=edge;p.vy=0}
 }
 p.y=y+38;
 for(let gate of sea.doors){
  if(gate.lit)continue;
  if(abs(p.x-gate.x)<66&&abs(y-gate.y)<(gate.y>400&&y>gate.y||gate.y<300&&y<gate.y?87:64)){
   gate.lit=true;gate.at=m.clock;burst(gate.x,gate.y,['#ffe774','#fff','#a7fffa'],25);
   trill([523,659,784,1046]);note(gate===sea.doors[0]?'船舱钥匙 · 闸门已开':'金钥匙到手 · 游向宝箱')
  }else if(p.x>=gate.barrier-58){p.x=gate.barrier-58;p.vx=0;stopSprint(m)}
 }
 for(let f of sea.reefs){
  f.x=f.x0+28*sin(m.clock*1.37+f.x0*.025);f.y=f.y0+sin(f.x0*.012+m.clock*1.86)*f.amp;
  if((p.x-f.x)**2+(y-f.y)**2<62**2&&p.immune<=0){
   harm(false);if(mode!=='play')return;
   p.vx=-120;p.vy=y<f.y?-120:120
  }
 }
 for(let a of sea.stars){
  if(a.taken||abs(p.x-a.x)>56||abs(y-a.y)>55)continue;
  a.taken=true;
  if(sea.stars.every(s=>s.taken)){
   m.hunt.koiUntil=m.clock+12;secret(3,'罗盘归位 · 吸引金币 12 秒',a.x,a.y)
  }else{burst(a.x,a.y,['#ffe788','#fffdee'],15);trill([523,784]);note('沉船罗盘  1 / 2')}
 }
}
function marine(id,x,y,w,flip=false,angle=0){
 const [a,b,r,d]=BOXES.marine[id],h=w*(d-b)/(r-a);
 c.save();c.translate(x,y);c.scale(flip?-1:1,1);c.rotate(angle);
 c.drawImage(pics.marine,a-2,b-2,r-a+4,d-b+4,-w/2,-h/2,w,h);c.restore()
}
function bubble(x,y,r,bright=false){
 c.save();
 const g=c.createRadialGradient(x-r*.19,y-r*.18,1,x,y,r);
 g.addColorStop(0,'#7df6ff03');g.addColorStop(.78,'#6ce7fd0a');g.addColorStop(1,bright?'#b5fbffad':'#a5fbff68');
 oval(x,y,r,r,g,bright?'#e3ffff':'#dbffffaa',bright?2.5:1.3);
 c.beginPath();c.arc(x,y,r*.82,3.75,4.43);paint(null,'#ffffffcc',bright?4:1.4);
 c.beginPath();c.arc(x,y,r*.91,.9,1.42);paint(null,'#ffeff8c2',bright?3:1.4);
 c.restore()
}
function currents(cam){
 for(let i=0;i<48;i++){
  const x=((i*1871.92-cam*.81+11*cos(t*1.22+i))%(W+40)+W+40)%(W+40)-20;
  const y=H-((i*487+t*(22+i%7*3))%(H+60));
  if(i%3===1)bubble(x,y,4+i%7);else oval(x,y,1.6,1.6,'#c8fffdbb')
 }
}
function swimmer(p){
 const y=p.y-38;
 for(let i=0;i<5;i++){
  let f=(t*.82+i/5)%1;
  bubble(p.x-p.dir*(39+44*f)+9*sin(5*f),y-116*f,3+5*f)
 }
 c.save();c.translate(p.x,y);c.rotate(p.dir*(.12+.16*clamp(p.vy/260,-1,1)));
 pose(hero,outfit,'jump',0,38,hero===1?73:81,p.dir);
 c.restore();bubble(p.x,y,49,true)
}
function wreckBackdrop(progress,menu){
 const pos=menu?0:progress*max(1,LENGTH-W)+(previewing?.5:.315)*W;
 const ease=v=>{v=clamp(v,0,1);return v*v*(3-2*v)};
 const enter=ease((pos-2270)/565),vault=ease((pos-5780)/660);
 const h=max(W/2.38,menu?min(893,H):720+clamp(offset,-55,165));
 const top=menu?(H-h)*.48:offset+(720-h)*.57;
 function layer(img,pan,alpha){
  const w=max(W,h*img.width/img.height),x=(W-w)*clamp(pan,0,1);
  c.save();c.globalAlpha=alpha;
  c.drawImage(img,x,top,w,h);
  c.restore()
 }
 rect(0,0,W,H,'#031c31');
 if(enter<1)layer(pics.sky1,menu?.59:.32+pos/4100,1);
 if(enter&&vault<1)layer(pics.hold,(pos-2320)/4020,enter);
 if(vault)layer(pics.vault,(pos-5920)/2480,vault);
 if(top>0)rect(0,top-1,W,201,grad(top-1,201,'#031c31','#031c3100'));
 const bottom=top+h;
 if(bottom<H+2)rect(0,bottom-130,W,132,grad(bottom-130,132,'#031c3100','#031c31'));
 rect(0,0,W,150,grad(0,150,'#00153470','#00153400'))
}
function wreckSprite(id,x,y,w,h=0,flip=false,angle=0){
 const [a,b,r,d]=BOXES.wreck[id];h=h||w*(d-b)/(r-a);
 c.save();c.translate(x,y);if(flip)c.scale(-1,1);if(angle)c.rotate(angle);
 c.drawImage(pics.wreck,a-1,b-1,r-a+2,d-b+2,-w/2,-h/2,w,h);
 c.restore()
}
function drawTimber(r){
 const {x,edge,art,width,top}=r;
 const flip=x===4780||x===4050||x===6570||x===7240;
 const [a,b,u,d]=BOXES.wreck[art];
 let h=top?edge+17+clamp(offset*.43,0,132):max(666-edge,width*(d-b)/(u-a)),off=art===0?-.144*width:art===2?.038*width:0;
 let y=top?edge-h*.5:edge+h*.5;
 c.save();c.shadowColor='#001427bb';c.shadowBlur=12;c.shadowOffsetY=5;
 wreckSprite(art,x+(flip?-off:off),y,width,h,flip);c.restore();
 if(!top){
  let base=edge+h;
  glow(x,base,width*.63,'#012139e0');
  if(base<704)oval(x,base-5,width*.51,12,'#00152980')
 }
}
function drawHatch(m){
 const d=m.ocean.doors[0],x=d.barrier,open=d.lit?clamp((m.clock-d.at)*1.9,0,1):0;
 c.save();c.translate(x,-678*open);
 for(let i=-1;i<=1;i++){
  let px=i*32;
  box(px-16,-174,32,817,6,grad(20,645,'#42211d','#9f5631','#4a2722'),'#341a10',2);
  for(let j=0;j<4;j++)line([px+j*7-12,30,px+j*7-9,269,px+j*7-13,547,px+j*7-11,629],'#4a231b66',2)
 }
 for(let y of [82,342,600]){
  box(-54,y-12,108,24,5,grad(y-12,24,'#ffc75c','#75451d','#ce8a37'),'#4a2515',3);
  for(let i of [-38,38])oval(i,y,5,5,'#e6b55f','#6d3c1f',2)
 }
 if(!open){
  glow(0,352,58,'#ffd3439c');
  box(-16,310,32,51,16,null,'#ffcb64',9);
  box(-28,335,56,44,11,grad(335,44,'#ffe79b','#ffaf15'),'#602d0f',3);
  oval(0,352,7,7,'#5a2c17');line([0,355,0,365],'#5a2c17',7)
 }
 c.restore()
}
function seaScenery(m,cam,show){
 const sea=m.ocean;
 for(const r of sea.ribs)if(r.x+220>cam&&r.x-220<cam+W)drawTimber(r);
 if(show(sea.doors[0].barrier))drawHatch(m);
 rect(cam,-max(180,offset), W,max(180,offset)+66,grad(-146,212,'#031c31','#031c31ce','#031c3100'));
 rect(cam,575,W,max(150,H-offset-575),grad(575,150,'#041a3100','#05192f66','#031c31'));
 for(const a of sea.stars)if(!a.taken&&show(a.x)){
  const y=a.y+6*sin(3*t);
  glow(a.x,y,61,'#69ffe5dc');bubble(a.x,y,35);wreckSprite(8,a.x,y,49,0,false,.18*sin(t*2));
  star(a.x-21,y-15,7+3*cos(3*t),'#fff9db')
 }
 for(const a of sea.doors)if(!a.lit&&show(a.x)){
  const y=a.y+5*sin(t*3.5);
  glow(a.x,y,87,'#ffc432e0');wreckSprite(4,a.x,y,80,0,false,.08*sin(3*t));
  star(a.x-26,y-13,9+5*cos(5*t),'#ffffe1');star(a.x+28,y-30,6+2*sin(5*t),'#ffffef')
 }
 for(const f of sea.reefs)if(show(f.x)){
  glow(f.x,f.y,54,'#ff6f4088');marine(f.kind,f.x,f.y,f.kind===4?71:89,false,.104*cos(t*2+f.x))
 }
 for(const [i,x] of m.checkpoints.entries())if(show(x)){
  const y=waterPath(x);
  line([x,625,x,y+22],'#cea05eb3',3);
  let on=m.spawn>=x;
  glow(x,y,68,on?'#d6ffaede':'#8af5ffaa');
  oval(x,y,30,30,on?'#07996e':'#157bd3','#fff3bd',4);
  if(on)line([x-14,y,x-4,y+10,x+14,y-11],'#fff',7);
  else {line([x-9,y-14,x-9,y+15],'#fff',3);path([x-8,y-14,x+16,y-7,x-8,y+2],'#fff')}
 }
 if(show(GOAL)){
  const x=GOAL+15;
  glow(x,478,m.cleared?211:143,m.cleared?'#fff699fd':'#ffba3fcc');
  wreckSprite(m.cleared?6:5,x,m.cleared?499:520,191);
  for(let j=0;j<10;j++)star(x+89*cos(j*9),497+92*sin(3*j+t*.8),6+3*sin(j+t*4),'#fff398');
  let ids=[0,1,2].filter(i=>i!==hero);
  ids.forEach((id,i)=>{let x=GOAL+139+i*103,y=396+sin(2*t+i)*9;family(id,outfit,x,y+40,id===1?70:82,id!==2);bubble(x,y,50,true)})
 }
}
function swimPrompt(m,mini){
 const {x,y}=m.p,sea=m.ocean;
 const gate=sea.doors.find(a=>!a.lit&&x>a.x-421);
 let txt='';
 if(gate){
  const first=gate===sea.doors[0],left=x>gate.x+60;
  const dy=gate.y-(y-38);
  const aim=abs(dy)<58?'':dy>0?'下':'上';
  const horizontal=left?'左':x<gate.x-60?'右':'';
  const dir=horizontal?'向'+horizontal+aim+(aim?'方':''):aim==='上'?'上浮':'下潜';
  txt=dir+'找'+(first?'船舱钥匙':'宝箱钥匙');
  if(left){
   const angle=Math.atan2(dy,gate.x-x);
   c.save();c.translate(x-m.cam,offset+y-38);c.rotate(angle);
   for(let shift of [61,77]){
    const a=shift+3*sin(t*5);
    const pts=[a,-11,a+10,0,a,11];line(pts,'#562b13',8);line(pts,'#ffed89',4)
   }
   c.restore()
  }
 }else if(x>GOAL-345)txt=y<400?'下潜到宝箱旁':y>580?'上浮到宝箱旁':'游近宝箱，开启宝藏';
 else if(sea.block)txt=sea.block.top?'松开下潜，从横梁下方穿过':'按住上浮，从上方绕过';
 else if(x<630)txt=isTouch?'按住上浮，松开下潜':'按住空格上浮，松开下潜';
 if(!txt||!gate&&m.note>0)return false;
 const py=mini?224:108;
 pill(W/2,py,txt.length*21+52,42,'dark');word(txt,W/2,py+1,20,'#fff5bb');return true
}
