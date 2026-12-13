// Discovery IDs 0..2 match existing offline saves. A run can earn the same
// gameplay reward again. Only the entry in the album is permanent.
const signers=new Set(load('familyFlags',[]));
const entries=[
 {id:0,stage:0,name:'星光护盾',clue:'第一个问号块变空后，头顶的星星还在等你。',how:'从下方连续顶第一个问号块三次。护盾能替你挡一次伤害，掉进水里也有效。'},
 {id:3,stage:1,name:'沉船罗盘',clue:'船长留下两只罗盘，一只浮在断桅后，一只沉在藏宝室里。',how:'从第一根横梁下方游过，立刻上浮。点亮第三面蓝旗后，越过龙纹船板再向下潜。集齐两只罗盘，灯笼鱼会帮你吸引金币 12 秒。'},
 {id:4,stage:2,name:'竹林鹤鸣',clue:'竹叶间藏了三枚风铃。有时，原地向上跳才听得见。',how:'长按跳跃，碰到起点上方、第一座高崖上方和第二座绳桥上方的风铃。三声铃响后，白鹤会结伴飞过。'},
 {id:5,stage:3,name:'倒流的沙',clue:'沙台将塌未塌时，脚下的沙漏会泛起金光。',how:'在任意下沉沙台上等到短条变红，再立刻跳起。接下来的沙台会多支撑 0.4 秒，机关倒计时不变。'},
 {id:6,stage:4,name:'满城花火',clue:'灯会缺一声响。试着借一双小翅膀往上弹。',how:'跳到任意一只带翅膀的小怪头上。烟花会在夜空中绽放，抵达终点时还会再放一次。'},
 {id:7,stage:5,name:'小雪人的心愿',clue:'问号块上有顶小帽子。雪人还缺一个橘色的鼻子。',how:'跳上起点的问号块，再跳高拿帽子。第一段升降木桥后的高地上方有胡萝卜。集齐后，小雪人会在蓝旗旁等你，还能挡一次伤害。'},
 {id:8,stage:6,name:'极光冰舞',clue:'出发前看一眼冰面的双向箭头。留下一个来回的冰痕。',how:'留在起点的第一块浮冰上，连续滑出右、左、右三个方向，或反过来。每段要滑出速度，中途别跳。极光会陪你滑到终点。'},
 {id:1,stage:7,name:'月宫来客',clue:'出发后留意第一棵桃树下的长耳朵。等它自己探头。',how:'在第一棵桃树下站稳约两秒。玉兔会蹦出来，一路跟你到天门。'},
 {id:2,stage:7,name:'蟠桃架彩虹',clue:'有三颗桃子藏在高处，低头跑就容易错过。',how:'踩第一朵莲花去拿第一颗，再爬上两层云阶拿第二颗。踩第二朵莲花跳到高处拿第三颗，让四道彩虹桥升起来。'},
 {id:9,stage:-1,name:'一家人的旅行',clue:'蓝旗记得每一位来过的家人。还有谁没出发？',how:'分别用栗爸、小栗、栗妈点亮至少一面蓝旗，可以分开玩，也可以选同一关。凑齐三人后，最后一人获得 500 分，并永久解锁合影。连续闯关时，在过关后换人接力，三人须在同一次挑战中集齐。'}
];
function onFamilyFlag(m,x){
 if(m.run){
  const ids=m.run.flags;
  if(ids.length>=3||ids.includes(hero))return;
  ids.push(hero);
  if(ids.length===3){
   for(let i of ids)signers.add(i);
   save('familyFlags',[...signers]);secret(9,'全家接力 · 解锁合影',x,flagY(m,x)-145)
  }
  return
 }
 if(m.discovered.has(9))return;
 if(signers.size===3)signers.clear();
 if(signers.has(hero))return;
 signers.add(hero);save('familyFlags',[...signers]);
 if(signers.size===3)secret(9,'全家到齐！彩蛋册已解锁合影',x,flagY(m,x)-145)
}
function makeHunt(solids){
 const h={markers:[],sides:0,slideDir:0,turns:0,koiUntil:0,cranesAt:-100,showAt:-100,notices:[]};
 const ground=solids.filter(s=>s.type==='terrain');
 const mark=(s,dy,symbol,px)=>h.markers.push({x:px??(s.x+s.r)/2,y:s.y-dy,symbol,taken:false});

 if(place===2){
  mark(ground[0],207,'bell',311);mark(ground[2],204,'bell');mark(ground[9],201,'bell')
 }
 if(place===5){
  mark(solids.find(s=>s.type==='box'&&s.reward),133,'cap');
  mark(ground[5],174,'carrot')
 }
 return h
}
function sandLeap(m,p){
 const s=p.standing;
 if(place!==3||s?.action!=='sink'||s.touched==null||m.discovered.has(5))return;
 if(m.clock-s.touched < s.param*.57)return;
 for(const tile of m.solids)if(tile.action==='sink'&&tile!==s)tile.param+=.4;
 secret(5,'时光倒流 · 沙台多撑 0.4 秒',p.x,p.y-57)
}
function flyCelebration(m,b){
 if(place!==4||!b.flying)return;
 m.hunt.showAt=m.clock;
 if(!m.discovered.has(6))secret(6,'满城花火 · 灯会开幕啦',b.x,b.y-70)
}
function findTreasure(m,p,dt){
 let h=m.hunt;
 if(place===2||place===5){
  for(const a of h.markers){
   if(a.taken||abs(p.x-a.x)>42||abs(p.y-37-a.y)>61)continue;
   a.taken=true;
   const score=h.markers.filter(o=>o.taken).length;
   if(score<h.markers.length){
    burst(a.x,a.y,['#f7e83c','#a8ffef','#fff9a1'],12);
    trill(score===1?[523,659]:[659,784],.095);
    note(place===2?'竹林风铃  '+score+' / 3':(a.symbol==='cap'?'捡到绒帽':'捡到胡萝卜')+'  1 / 2',1.75)
   }else if(place===2){h.cranesAt=m.clock;secret(4,'三声铃响 · 白鹤来啦',a.x,a.y)}
   else {m.shield=true;secret(7,'雪人护盾 · 抵挡一次伤害',a.x,a.y)}
  }
 }
 if(place===6&&!m.discovered.has(8)){
  if(p.standing!==m.solids[0]){h.turns=0;h.slideDir=0}
  else if(abs(p.vx)>270&&Math.sign(p.vx)!==h.slideDir){
   h.slideDir=Math.sign(p.vx);h.turns++;
   if(h.turns===3)secret(8,'极光冰舞 · 抬头看看天空',p.x,p.y-54);
   else {trill([523+131*h.turns],.1);burst(p.x,p.y-6,['#7eefff','#fffadd'],9)}
  }
 }
}
function pullCoin(m,p,o,dt){
 if(m.hunt.koiUntil<=m.clock||o.collected)return;
 const dx=p.x-o.x,dy=p.y-40-o.y;
 if(dx*dx+dy*dy<180*180){const f=1-Math.exp(-dt*13);o.x+=dx*f;o.y+=dy*f}
}
const coinValue=10,eggValue=500;
const points=m=>m.count*coinValue+m.discovered.size*eggValue;
const highScore=()=>load('points'+place,0);
function treasureToast(m,mini,circuit){
 let n=m.hunt.notices.find(v=>v.until>m.clock);
 if(!n)return false;
 const life=n.until-m.clock;
 c.save();c.globalAlpha=clamp(life*3,0,1);
 const x=W/2,y=(mini?226:m.sky&&W<1170?152:111)+(circuit?65:0)-max(0,life-2.4)*58;
 const w=max(270,n.label.length*20+149);
 box(x-w/2,y-26,w,54,26,'#15364bf5','#fff4b9',2.5);
 star(x-w/2+28,y,15,'#f9c333',-t*.6,5);
 word(n.label,x-25,y+1,19,'#fff9d0');pill(x+w/2-49,y,84,36,'gold');word('+'+eggValue,x+w/2-49,y+1,21,'#71300d');
 c.restore();return true
}
function koi(x,y,sz,dir=1,angle=0){
 c.save();c.translate(x,y);c.scale(sz*dir,sz);c.rotate(angle);
 const a='#88330d',b='#f87722';
 c.beginPath();c.moveTo(-16,0);c.quadraticCurveTo(-34,-19,-42,-15);c.lineTo(-36,0);c.quadraticCurveTo(-42,7,-40,16);c.quadraticCurveTo(-23,14,-16,0);paint(grad(-15,31,'#fff7bf',b,'#ffd881'),a,1.6);
 oval(-3,-12,14,7,'#f48030',a,1.6);
 oval(0,0,28,16,grad(-17,33,'#fffbe2','#fff3c2','#ffac46'),a,2);
 oval(11,-5,13,9,'#fa5221');oval(-13,0,6,11,b);oval(4,9,8,6,'#f65216');
 oval(-3,11,10,6,'#ffae4b',a,1.5);
 oval(16,-2,6,7,'#fff');oval(17,-2,4,5,'#431d20');oval(18,-4,1.6,1.7,'#fff');
 line([23,6,26,7,30,5],a,2);c.restore()
}
function trinket(symbol,x,y,z=1){
 c.save();c.translate(x,y);c.scale(z,z);
 if(symbol==='bell'){
  line([0,-27,0,32], '#8b440f',3);oval(0,-23,6,7,'#edc666','#805031',2);
  path([-1,9,9,11,6,36,-7,31],'#e74632','#792814',2);line([2,17,1,27],'#ffdf82',2);
  c.beginPath();c.moveTo(-21,6);c.bezierCurveTo(-12,-2,-24,-22,0,-22);c.bezierCurveTo(24,-22,11,-2,21,6);c.closePath();paint(grad(-23,31,'#efffd1','#44d6a1','#077e6a'),'#084839',2.6);
  oval(-8,-12,4,6,'#ffffd5');box(-22,2,44,9,4,'#ffcc52','#8c450d',2);
  oval(0,13,5,6,'#ffc54f','#9b450d',1.8);
 }else if(symbol==='cap'){
  oval(0,-3,23,21,grad(-26,45,'#ffae74','#ef3031','#9d192c'),'#7e2930',2);
  for(let i=-2;i<=2;i++)line([i*5,-17,i*8,6],'#ff8769',2.3);
  box(-26,4,52,15,7,'#fffdef','#344971',2);
  oval(0,-26,10,9,'#fffceb','#426b85',2);star(0,-5,8,'#ffdf54',0,5)
 }else if(symbol==='carrot'){
  c.rotate(.49);
  for(let i of [-1,0,1]){c.save();c.rotate(i*.63);oval(0,-21,6,13,'#82cb3d','#176745',2);c.restore()}
  c.beginPath();c.moveTo(-14,-6);c.quadraticCurveTo(-13,-24,14,-10);c.quadraticCurveTo(17,-5,0,28);c.quadraticCurveTo(-7,32,-14,-6);paint(grad(-15,42,'#ffbf31','#ff7a13','#ea5018'),'#a3481a',2);
  line([-12,-3,-4,-3],'#d45311',2);line([4,6,10,6],'#c44912',2);
 }else if(symbol==='sand'){
  for(let i of [-1,1]){
   c.save();c.scale(1,i);path([-15,-18,15,-18,12,-9,0,2,-12,-9],'#d2ffff','#643313',2);
   path([-11,-12,11,-12,0,0],'#ff9d15');
   box(-20,-24,40,7,3,'#ffc541','#863b1b',2);c.restore()
  }
  line([0,-4,0,15],'#ee8d15',2)
 }
 c.restore()
}
function snowy(x,y,z=1){
 c.save();c.translate(x,y);c.scale(z,z);
 for(let side of [-1,1]){c.save();c.scale(side,1);c.translate(18,-33);c.rotate(.2*sin(t*4));line([0,8,21,-9,26,-20],'#734120',4);line([21,-9,30,-11],'#734120',4);c.restore()}
 oval(0,-23,29,25,grad(-49,51,'#f8fcff','#e6feff','#7ec3e7'),'#446fad',2);
 oval(0,-60,23,22,'#fffeef','#4f7fab',2);trinket('cap',0,-80,.9);
 for(let i of [-1,1]){oval(9*i,-61,3,4,'#422934');oval(15*i,-53,5,3,'#ffb191');oval(0,-22+i*6,3,3,'#2e4263')}
 path([-4,-58,15,-54,-4,-51],'#ff980a','#bf4c15',1.5);
 box(-22,-46,44,10,5,'#eb4740','#9a2316',1.5);box(7,-42,10,21,4,'#e43332','#a83929',1.4);
 c.restore()
}
function crane(x,y,z,phase){
 c.save();c.translate(x,y);c.scale(z,z);line([-6,2,-44,4,-60,8],'#692e1b',2);
 for(let k of [-1,1]){
   let end=sin(phase)*35+10*k;
   c.beginPath();c.moveTo(-9,4);c.quadraticCurveTo(-28,end*.45,-27,end);c.quadraticCurveTo(-9,end+2,8,-2);c.closePath();paint('#fffced','#265273',1.6);
   path([-27,end,-18,end*.87,-26,end*.46],'#244556');
   if(k<0){oval(0,2,18,7,'#fff','#253758',1.6);line([11,0,26,-10,30,-20,40,-20],'#2b485c',6);line([11,0,26,-10,30,-20,40,-20],'#fff',3.4);oval(40,-21,6,4,'#e63c28');path([43,-20,67,-19,43,-17],'#c97311')}
 }
 c.restore()
}
function firework(x,y,r,age,col){
 if(age<=0||age>=1)return;
 c.save();c.translate(x,y+49*age*age);c.globalAlpha=1-age**2;
 let d=r*(1-(1-age)**3);glow(0,0,72,col+'77');
 for(let j=0;j<21;j++){
  c.rotate(TAU/21);let u=d*(j%2?.68:1);
  line([0,u*.67,0,u],col,2.6);oval(0,u,2.5,2.5,'#fffddb');
  if(j%3===0)star(0,u,5,'#fff0af',t)
 }
 c.restore()
}
function treasureSky(m){
 if(previewing)return;
 const h=m.hunt,time=m.clock+(m.ending||0);
 if(place===6&&m.discovered.has(8)){
  c.save();const d=offset*.67;
  rect(0,0,W,410+d,grad(0,410+d,'#102561d1','#3c4a9663','#278bb000'));
  for(let j=0;j<2;j++){
   const color=j?'#c7a0ff':'#59ffe1';
   const edge=x=>{const a=x*.0065+time*.53+j*3;return d+157+38*sin(a)+28*cos(a*1.8+j)+j*40};
   c.save();c.beginPath();c.moveTo(-5,-5);c.lineTo(W+5,-5);
   for(let x=W+6;x>=-7;x-=4)c.lineTo(x,edge(x));
   c.closePath();c.clip();
   rect(0,d-45,W,350,grad(d-45,350,color+'00',color+'37',color+'cf'));
   for(let x=0;x<W;x+=7){
    const y=edge(x),ht=131+33*sin(.014*x+j*3+time*.4);
    const alpha=clamp(.3+.22*sin(x*.046+time*.97)+.19*cos(x*.014-time),0,1);
    c.globalAlpha=alpha;
    rect(x,y-ht,7,ht+4,grad(y-ht,ht,color+'00',color+'77',color+'c3'));
   }
   c.restore();
   c.beginPath();for(let x=-5;x<W+6;x+=4)c.lineTo(x,edge(x));
   c.shadowColor=color;c.shadowBlur=11;paint(null,color+'ce',4);c.shadowBlur=0;paint(null,'#ffffff82',1.35);
  }
  for(let i=0;i<30;i++)star((i*171)%W,d+53+(i*43)%180,2+1.8*sin(i+t*3),'#fff',t*.9);c.restore()
 }
 if(place===2&&time-h.cranesAt<=7.8){
  const u=(time-h.cranesAt)/7;
  for(let i=0;i<5;i++)crane((W+365)*u-93-Math.abs(i-2)*110,offset+181+(i-2)*42+sin(time*2+i)*12,.84+.06*i,t*5+i*.6)
 }
 if(place===4&&time-h.showAt<6.6){
  for(let i=0;i<10;i++)firework((.14+.7*((i*.61+.62)%1))*W,offset+131+(i*63)%162,77+24*(i%3),(time-h.showAt-i*.53)/1.53,['#ffcb32','#ff637a','#9dfffc','#ffd98a'][i%4])
 }
}
function treasureStage(m,show){
 const h=m.hunt;
 for(let a of h.markers)if(!a.taken&&show(a.x)){
  let y=a.y+sin(3*t+a.x)*4;
  glow(a.x,y,52,'#ffde4eee');trinket(a.symbol,a.x,y,.88);
  for(let i=0;i<4;i++)star(a.x+33*cos(i*PI/2+t),y+34*sin(i*PI/2+t),4+sin(t*4+i)*3,'#fffdeb')
 }
 if(place===3){
  for(let s of m.solids)if(s.action==='sink'&&!s.gone&&!s.locked&&show(s.x)){
   const x=(s.x+s.r)/2,y=s.y+55;
   const lit=m.discovered.has(5)||s.touched!=null&&m.clock-s.touched>=s.param*.57;
   if(lit)glow(x,y,52,'#fff18efa');
   trinket('sand',x,y,lit?.76:.53)
  }
 }
 if(place===5&&m.discovered.has(7)){
  for(let x of [...m.checkpoints,GOAL])if(show(x))snowy(x-51,flagY(m,x)+1,.86)
 }
 if(place===6&&!m.discovered.has(8)&&show(338)){
  for(let i=0;i<3;i++){
   const x=211+i*66,y=609;oval(x,y,23,15,i<h.turns?'#079c84':'#2b649c','#fafffa',2);
   arrow(x,y,11,h.slideDir?((h.turns+i)%2===1?h.slideDir<0:h.slideDir>0):i===1,i<h.turns?'#ffef6b':'#f8ffff')
  }
 }
}
function treasureBuddy(m,p){
 if(m.fade)return;
 const h=m.hunt;
 if(h.koiUntil>m.clock){
  const x=p.x-p.dir*66,y=p.y-42+10*sin(5*t);
  glow(x,y,49,'#fff59ebf');wreckSprite(7,x,y,67,0,p.dir<0,.1*sin(t*5));
  c.beginPath();c.arc(x,y,32,-PI*.5,-PI*.5+TAU*(h.koiUntil-m.clock)/12);paint(null,'#fff3a2',3)
 }
 if(place===6&&m.discovered.has(8)&&abs(p.vx)>60){
  for(let i=0;i<8;i++)star(p.x-p.dir*(8*i+10),p.y-9+sin(t*9+i)*8,7-i*.7,i%2?'#b2fff9':'#fffcca',i+t)
 }
}
