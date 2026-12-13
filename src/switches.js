// A switch has a visible symbol as well as a color. The pads go from left
// to right in map order. Sequence order is shown separately while playing.
function gate(order,span=2,timer=0,lotus=false){
 const layout=order.length===3?'日月星':order.length===2?'日月':order;
 return {order,layout,span,timer,lotus,deck:450+(layout.length-1)*221+(lotus?175:0)}
}
const locks=[
 [],
 [null,gate('日'),null],
 [gate('月'),null,gate('星')],
 [gate('日',2,5.6),null,gate('月')],
 [gate('星'),gate('日月'),gate('月日')],
 [gate('月',3,6.1),gate('星'),gate('日月',3,5.9)],
 [gate('日'),gate('月日'),gate('日月',4,9.2)],
 [gate('月日',2,0,true),gate('日月'),gate('月日',4,8.3),gate('星日月',3,0,true)]
];
function installSwitches(solids,coins){
 const gates=[];
 if(place===0){
  const s=solids.find(s=>s.x===5540);
  s.test=gate('日');
 }
 const floors=solids.filter(s=>s.type!=='box'&&s.type!=='rainbow').sort((a,b)=>a.x-b.x);
 for(const deck of floors){
  if(!deck.test)continue;
  let {layout,order,span,timer,lotus}=deck.test;
  const n=floors.indexOf(deck),boards=floors.slice(n+1,n+span+1),safe=floors[n+span+1],id=gates.length;
  const pads=[...layout].map((icon,i)=>{
   const center=deck.r-128-(lotus?174:0)-(layout.length-i-1)*221;
   const h=layout.length===1?108:[94,145,100][i];
   const key={x:center-62,r:center+62,y:deck.y-h,center,icon,type:'pad',circuit:id};
   solids.push(key);return key
  });
  const k={id,order,timer,lotus,deck,pads,boards,safe,riddle:order.length===3,mistakes:0,progress:0,active:false,cleared:false,warn:0,lit:-9,expire:0};
  gates.push(k);
  for(let s of boards){s.locked=true;s.circuit=id}
 }
 return gates
}
function resetCircuit(m,k){
 k.progress=0;k.expire=0;k.active=false;
 for(const s of k.boards){
  s.locked=true;
  if(s.action==='sink'){s.gone=false;s.y=s.y0;s.touched=null}
 }
}
function updateCircuits(m,p,dt){
 const stand=p.standing;
 for(const k of m.circuits){
  if(k.active&&!k.cleared){
   if(p.ground&&p.x>=k.safe.x-15&&p.standing?.circuit!==k.id){k.cleared=true;continue}
   if(k.timer&&m.clock>=k.expire){
    resetCircuit(m,k);k.warn=m.clock+1.5;k.expired=true;trill([392,294],.12,.06);
    if(p.ground&&k.boards.includes(stand)){p.ground=false;p.grace=0}
   }
  }
 }
 const pad=stand?.type==='pad'?stand:null;
 if(m.holdPad!==pad){m.holdPad=pad;m.holdTime=0}
 if(pad&&place===6)m.holdTime=abs(p.vx)<44?m.holdTime+dt:0;
 const press=pad&&(place!==6||m.holdTime>=.32);
 if(press&&m.lastPad!==stand){
  const k=m.circuits[stand.circuit];
  if(!k.active){
   // Already lit keys can be used as steps on the way back.
   if(k.order[k.progress]===stand.icon){
    ++k.progress;k.warn=0;k.expired=false;
    burst(stand.center,stand.y-10,['#fffda2','#00f7e3','#ffe883'],15);
    trill([523,659,784].slice(k.progress-1),.083,.086);
    if(k.progress===k.order.length){
     k.active=true;k.lit=m.clock;k.expire=m.clock+k.timer;
     for(const tile of k.boards){
      tile.locked=false;
      burst((tile.x+tile.r)*.5,tile.y-18,['#ffffef','#ffce2e','#ff99ae','#5afcec'],12)
     }
     trill([784,1046,1318],.087,.075)
    }
   }else if(!k.order.slice(0,k.progress).includes(stand.icon)){
    k.mistakes++;k.progress=0;k.warn=m.clock+1.36;trill([392,294],.12,.075);
    burst(stand.center,stand.y-8,['#ff985d','#fa5962'],8)
   }
  }
 }
 m.lastPad=press?pad:null
}
const gemTone={'日':['#ffde4c','#ec6818','#913405'],'月':['#88f7ff','#368deb','#1c3d8b'],'星':['#ffabe6','#a25ceb','#54147c']};
function sigil(x,y,h,key,lit=false){
 const v=gemTone[key];
 c.save();c.translate(x,y);c.scale(h/24,h/24);
 if(lit)glow(0,0,39,'#fff692cb');
 oval(0,2,24,24,'#724215','#52270e',2);
 oval(0,0,23,23,grad(-24,48,...(lit?['#fffbad','#ffbc27','#e88914']:['#fff7c0','#eda345','#b4620e'])),'#fff3b1',1.6);
 oval(0,0,18.5,18.5,grad(-20,40,...(lit?['#69ebad','#068579','#044654']:v)),v[2],1.6);
 const ink='#fff8e6';
 if(key==='日'){
  for(let j=0;j<8;j++){c.rotate(PI/4);line([0,10,0,14],ink,2.7)}
  oval(0,0,7,7,ink)
 }else if(key==='月'){
  c.beginPath();c.arc(0,0,13,-1.9,.38,true);c.bezierCurveTo(-1,7,-7,-2,-4.2,-12.3);c.fillStyle=ink;c.fill();
  star(6,-6,5,ink)
 }else star(0,0,15,ink,0,5);
 c.restore()
}
function padArt(s,k,m){
 let center=s.center,lit=k.order.slice(0,k.progress).includes(s.icon),y=s.y,base=k.deck.y;
 const body=lit?['#53ebac','#108273','#124e51']:gemTone[s.icon];
 c.save();c.translate(center,0);
 oval(0,base,42,6,'#421e4063');
 for(let i of [-1,1]){
  box(23*i-5,y+22,10,base-y-24,5,'#b16a26','#6d3918',2);
  line([i*23-2,y+29,i*23-2,base-9],'#ffde8f',2)
 }
 box(-36,base-9,72,10,5,'#f6b541','#764523',2);
 box(-54,y+4,108,32,12,grad(y,40,...body),'#6f351d',3);
 box(-62,y-2,124,13,6,grad(y-3,15,'#fffed2','#ffda45','#df8418'),'#884622',2.3);
 for(let i of [-1,1])for(let j=0;j<3;j++)oval((30+j*8)*i,y+22,2.8,2.8,'#ffed9d');
 sigil(0,y+32,24,s.icon,lit);
 if(!lit&&place===6&&m.holdPad===s){
  c.beginPath();c.arc(0,y+32,26,-PI/2,-PI/2+TAU*clamp((m.holdTime||0)/.32,0,1));
  paint(null,'#5bffe2',5)
 }
 if(!lit){
  const ty=y-20+sin(5*t+s.center*.02)*4;
  line([-10,ty-6,0,ty+2,10,ty-6],'#7b370e',8);
  line([-10,ty-6,0,ty+2,10,ty-6],'#fff893',4)
 }else{for(let i=0;i<3;i++)star(-37+i*37,y-8-11*abs(sin(t*2+i)),5,'#fff8a6')}
 c.restore()
}
function missingRoad(s,m){
 const k=m.circuits[s.circuit],w=s.r-s.x,mid=s.x+w/2,y=s.y;
 c.save();
 c.setLineDash([10,8]);c.globalAlpha=.86;
 box(s.x,y,w,31,14,'#19485aa6','#673913',5);
 box(s.x,y,w,31,14,null,'#fff4ac',2.7);
 c.setLineDash([]);c.globalAlpha=1;
 glow(mid,y+15,29,'#ffd66ca3');
 c.beginPath();c.arc(mid,y+12,8,PI,2*PI);c.strokeStyle='#ffe27c';c.lineWidth=4;c.stroke();
 box(mid-12,y+11,24,16,4,'#ffcf50','#794624',1.9);oval(mid,y+18,3,4,'#744620');
 c.restore()
}
function motionMarks(s,m){
 const x=(s.x+s.r)/2,y=s.y;
 if(s.action==='sink'&&s.touched!=null){
  const f=clamp(1-(m.clock-s.touched)/(s.param||.89),0,1);
  box(x-45,y+20,90,8,4,'#662d23','#fff7dd',1.4);
  box(x-44,y+21,88*f,6,3,f<.43?'#ff593b':'#ffe83f')
 }else if(s.type==='island'&&(s.action==='slide'||s.action==='rise')){
  c.save();c.translate(x,y+18);if(s.action==='rise')c.rotate(PI/2);
  line([-14,0,14,0],'#615154',7);line([-14,0,14,0],'#fffbe0',3);arrow(-14,0,7,true,'#605563');arrow(14,0,7,false,'#605563');c.restore()
 }
}
function circuitHud(m,mini){
 const k=m.circuits.find(k=>m.p.x>k.deck.x-179&&m.p.x<(k.active?k.safe.x+60:k.deck.r+165)&&!k.cleared);
 if(!k)return false;
 let x=W/2,y=mini?224:113;
 const first=place===0,expired=k.warn>m.clock,live=k.active;
 if(live&&!k.timer&&m.clock-k.lit>1.7)return false;
 const puzzle=k.riddle&&k.mistakes<3;
 const title=live?(k.timer?'限时通行':k.lotus?'踩莲花上云':'道路已开启'):expired?(k.expired?'超时，重新踩亮':'顺序不对，重试'):puzzle?'月亮最后，太阳在星星之后':place===6?(k.order.length>1?'依次站稳':'站稳踏板'):k.order.length>1?'依次踩亮':first?'跳上太阳踏板':'跳上踏板';
 if(m.sky&&!mini&&W<1170)y=153;
 const w=live?(k.timer?240:200):(title.length*21+59*k.order.length+69);
 c.save();
 box(x-w/2,y-26,w,54,27,'#062c4070');
 box(x-w/2,y-29,w,54,27,expired?'#993127':live?'#09574af5':'#132f48f5',expired?'#ffb095':'#fff2ad',2.5);
 if(live){
  if(k.timer){
   const remain=max(0,k.expire-m.clock);
   word(title,x-57,y-5,19,'#ffeca2');
   word(remain.toFixed(1)+' 秒',x+56,y-5,21,remain<2?'#ffd297':'#fffde7');
   box(x-91,y+11,182,6,3,'#002c32');
   box(x-91,y+11,182*remain/k.timer,6,3,remain<2?'#ff9056':'#ffe277');
  }else word(title,x,y,20,'#fff8ce')
 }else{
  word(title,x-w/2+24+title.length*10.5,y-1,20,'#fff8cf');
  for(let i=0;i<k.order.length;i++){
   const u=x+w/2-40-59*(k.order.length-i-1);
   if(i>0)arrow(u-30,y-2,9,false,'#ffe9a1');
   if(puzzle&&i>=k.progress){oval(u,y-2,17,17,'#132940','#ffdc96',2);word('?',u,y-1,19,'#ffdc96')}
   else sigil(u,y-3,19,k.order[i],i<k.progress);
   if(i<k.progress){oval(u+14,y+9,9,9,'#028657','#ffe792',1.6);line([u+10,y+9,u+13,y+12,u+18,y+6],'#fff',2)}
  }
 }
 c.restore();return true
}
