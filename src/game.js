function flag(x,finish,on){
 const h=finish?229:145,py=Y-h,y=py+(on?15:42),w=finish?87:63;
 box(x-6,py,12,h,5,'#f3b048','#ab5c19',2);line([x-3,py+3,x-3,Y-2],'#fff0b2',3);
 oval(x,py,12,12,grad(py-12,23,'#fffdb2','#ff9504'),'#ac5d12',2);
 if(on)glow(x,py,28,'#ffda3b70');
 const base=finish?'#f45626':on?'#08bacb':'#2287d7';
 let fl=sin(t*4)*5;
 path([x+5,y,x+w,y+fl-4,x+w*.77,y+24+fl,x+w,y+50+fl,x+5,y+51],base,'#fffbce',3);
 if(finish)star(x+34,y+26,17,'#fff6bf',0,5);
 else if(on)line([x+15,y+25,x+24,y+34,x+39,y+15],'#fff',5);
 else star(x+25,y+25,12,'#fff');
 if(place===0||place===5||place===6||place===7)prop(5,x,Y+4,79,45)
}
function heart(x,y,on){
 c.save();c.translate(x,y);c.beginPath();c.moveTo(0,14);c.bezierCurveTo(-34,-5,-11,-25,0,-12);c.bezierCurveTo(11,-25,34,-5,0,14);
 paint(on?grad(-14,30,'#ffa189','#ff4438','#da1643'):'#082e40',on?'#fff1d1':'#67959a',2);
 if(on)oval(-8,-7,3.8,3,'#fff7dc');c.restore()
}
function hud(m){
 const list=[],mini=W<1050,y=47;
 pill(97,y,152,49,'dark');coin(45,y,32,false);word(m.count+' / '+m.total,115,y+1,m.count>=100?19:21,'#fff9dc');
 pill(260,y,145,49,'dark');for(let i=0;i<3;i++)heart(219+41*i,y+2,i<m.lives);
 let j=mini?W*.5:W*.51,len=mini?W-82:min(W*.24,373),yy=mini?110:y,prog=clamp((m.p.x-154)/(GOAL-154),0,1);
 box(j-len/2,yy-7,len,14,7,'#1e6367','#fffde1',2);
 box(j-len/2+2,yy-5,max(9,(len-4)*prog),10,5,grad(yy-5,10,'#fff652','#ff9918'));
 for(let x of m.checkpoints){let u=j-len/2+(x-154)/(GOAL-154)*len;oval(u,yy,5,5,x<=m.spawn?'#ffd437':'#1ee2ed','#fffcd2',2)}
 const mark=j+len*.5;
 line([mark,yy+11,mark,yy-23],'#593a19',4);path([mark,yy-23,mark+23,yy-16,mark,yy-7],'#fb5622','#fff',2);
 star(j-len/2+len*prog,yy,15,'#794316',0,5);star(j-len/2+len*prog,yy,12,'#ffe14b',0,5);
 c.save();if(isTouch)c.globalAlpha=.69;
 circleBtn('sound',muted?'开启声音':'关闭声音',W-111,y,toggle,list,24);
 circleBtn('pause','暂停',W-47,y,pause,list,24);c.restore();
 if(mode==='play'||mode==='finish')runHud(m,mini);
 const switching=(mode==="play"&&(m.ocean?swimPrompt(m,mini):circuitHud(m,mini)));
 if(!treasureToast(m,mini,switching)&&m.note>0&&!switching){c.save();c.globalAlpha=min(1,m.note*4);pill(W*.5,mini?216:146,max(226,m.message.length*22+44),42,'green');word(m.message,W*.5,(mini?216:146)+1,20);c.restore()}
 if(!isTouch&&m.clock<6&&m.p.x<630&&mode==='play'){
  let yy=H-46;c.save();c.globalAlpha=min(1,(6-m.clock)*2,(630-m.p.x)/100);
  box(W*.5-251,yy-22,502,44,22,place>=5?'#113963d9':'#482615ba',place>=5?'#d9f6ffca':'#ffdb9f8c',1.5);
  word(m.ocean?'←  →   游动       空格   上浮   同向 1 秒冲刺   Esc 暂停':'←  →   移动       空格   跳跃   同向 1 秒冲刺   Esc 暂停',W*.5,yy+1,18,'#fff3da');c.restore()
 }
 if(isTouch&&mode==='play')touchDeck(m,list);
 if(mode==='play'&&dirty)buttons(list)
}
function scene(){
 const m=world,p=m.p,cam=round(m.cam),show=x=>x>cam-145&&x<cam+W+145;
 backdrop(m.cam/max(1,LENGTH-W));treasureSky(m);drift(cam);
 c.save();c.translate(-cam,offset);
 // Water and foam remain below the landing line.
 if(m.ocean)seaScenery(m,cam,show);else horizon(m,cam);
 for(let {x,i,h,y} of m.flowers)if(show(x))prop(i,x,(y??Y)+6,h*[0,0,0,0,0,1.62,.98,1.135][i],h);
 for(let s of m.solids){
  if(s.x>cam+W+85||s.r<cam-85)continue;
  if(s.gone)continue;
  if(s.type==='pad'){padArt(s,m.circuits[s.circuit],m);continue}
  if(s.locked&&!previewing){missingRoad(s,m);continue}
  if(s.type==='terrain')piece(s.x===0&&isTouch&&!previewing?{...s,x:-210}:s,m);
  if(s.type==='rainbow')rainbow(s);
  if(s.type==='land')turf(s.x,s.y,s.r-s.x,H-offset-Y+350);
  if(s.type==='island'){if(!m.sky&&(s.x===1030||s.x===1730||s.x===3850))landmark('rope',s.x,s.y,s.r-s.x);else turf(s.x,s.y,s.r-s.x,44,true);
    if(s.action==='sink'){
      const mid=(s.x+s.r)/2;
      for(let k of [-1,0,1]){let x=mid+k*22;line([x-6,s.y+10,x,s.y+15,x+6,s.y+10],s.touched!=null?'#c22648':'#c27624',4)}
    }
  }
  motionMarks(s,m);
  if(s.type==='box'){
   let x=s.x+CRATE*.5,y=s.y+CRATE-sin(s.bump*PI)*13;
   if(s.reward){glow(x,y-26,45,'#ffcf4382');prop(3,x,y,55,55);star(x+15,y-44,5+2*cos(t*4),'#fff')}
   else if(s.empty){box(x-26,y-53,52,52,7,grad(y-52,52,'#b36f3d','#8b4a2b'),'#704020',2);for(let i of [-18,18])for(let j of [-17,17])oval(x+i,y-27+j,3.4,3.4,'#603a20')}
   else prop(4,x,y,55,55)
  }
 }
 skyDecor(m,show);treasureStage(m,show);
 for(let x of m.checkpoints)if(!m.ocean&&show(x)){c.save();c.translate(0,flagY(m,x)-Y);flag(x,false,x<=m.spawn);c.restore()}
 if(!m.ocean&&show(GOAL)){
  c.save();c.translate(0,flagY(m,GOAL)-Y);if(!m.sky)flag(GOAL,true,true);
  let ids=[0,1,2].filter(i=>i!==hero);
  ids.forEach((id,i)=>family(id,outfit,GOAL+123+i*86,Y-abs(sin(t*4+i*2))*12,id===1?68:87,id!==2));c.restore()
 }
 for(let b of m.bugs)if(!b.dead&&show(b.x)){
  oval(b.x,(b.y0??b.y)+1,30,6,'#55270744');
  c.save();c.translate(b.x,b.y);c.scale(b.v<0?1:-1,1);
  if(b.flying){for(let i of [-1,1]){c.save();c.translate(i*24,-27);c.rotate(-i*(.5+sin(t*18)*.42));oval(i*9,-1,17,9,'#f2ffff','#8ecddd',1.6);c.restore()}}
  prop(1,0,-abs(sin(t*10))*3,62,51);c.restore()
 }
 for(let a of m.coins)if(!a.collected&&show(a.x))coin(a.x,a.y+sin(t*3.5+a.x*.014)*3,36);
 let ground=10000;for(let s of m.solids)if(!s.gone&&!s.locked&&p.x>=s.x&&p.x<=s.r&&s.y>=p.y-.1)ground=min(ground,s.y);
 if(!m.ocean&&ground-p.y<310)oval(p.x,ground+2,26-(ground-p.y)*.051,5,'#49200949');
 let z=hero===1?78:87;
 let moving=abs(p.vx)>34,k=!p.ground?'jump':moving?(floor(p.stride/32)%2?'step':'run'):'idle';
 sprintTrail(m,p);
 if(!m.fade&&(p.immune<=0||floor(p.immune*13)%3!==0))m.ocean?swimmer(p):pose(hero,outfit,k,p.x,p.y-(k==='run'?5:0)-(mode==='finish'?abs(sin(t*6))*16:0),z+(k==='idle'?sin(t*4):0),p.dir);
 hiddenFx(m,p);treasureBuddy(m,p);
 for(let a of m.effects){
  c.save();c.globalAlpha=clamp(a.f*4,0,1);
  if(a.bonus)coin(a.x,a.y,36);
  else star(a.x,a.y,a.r,a.col,a.f*6);c.restore()
 }
 c.restore();if(!m.ocean)foreground(m);if(!previewing)hud(m);
 if(m.flash>0)rect(0,0,W,H,'rgba(255,54,13,'+(m.flash*.8)+')');
 if(m.fade>0)rect(0,0,W,H,'rgba(255,255,240,'+(sin(m.fade/.47*PI)*.85)+')')
}
function draw(){
 if(mode==='tuning'){if(dirty)drawTuning();return}
 if(mode==='map'||mode==='guide'||mode==='loading')return;
 c.lineJoin=c.lineCap='round';c.imageSmoothingEnabled=true;c.imageSmoothingQuality='medium';
 if(mode==='menu'||mode==='help')menu();else scene();
 if(['win','lost','pause','help'].includes(mode))overlay();
 if(mode==='finish'&&dirty)buttons([])
}
let stamp=0,acc=0;
function frame(now){
 let dt=clamp((now-stamp)/1000,0,.065);stamp=now;
 if(mode==='tuning'){if(dirty)drawTuning();requestAnimationFrame(frame);return}
 if(mode==='map'||mode==='guide'){requestAnimationFrame(frame);return}
 if(mode!=='pause'&&mode!=='help')t+=dt;
 since+=dt;acc+=dt;music(dt);
 while(acc>=1/120){update(1/120);acc-=1/120}
 draw();requestAnimationFrame(frame)
}
async function init(){
 resize();
 await Promise.all(Object.entries(IMGS).map(async ([id,src])=>{let image=new Image();image.src=src;await image.decode();pics[id]=image}));
 document.getElementById('loading').remove();best=load(highKey(),0);openMap();requestAnimationFrame(frame)
}
init().catch(err=>{document.getElementById('loading').textContent='资源加载失败，请用新版浏览器打开';console.error(err)});
