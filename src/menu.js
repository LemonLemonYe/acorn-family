function logo(x,y,s){
 c.save();c.translate(x,y);c.scale(s,s);
 const chars=[...'橡果一家'];
 chars.forEach((a,i)=>{
  c.save();c.translate((i-1.5)*89,[8,-2,0,7][i]);c.rotate([-.12,-.055,.04,.105][i]);font(86,800);
  c.strokeStyle='#672e0f';c.lineWidth=5;c.strokeText(a,0,0);
  c.fillStyle=i<2?grad(-37,74,'#fffdb7','#ffe647','#ffaf19'):grad(-37,74,'#ffffff','#fffcec','#ffdd8e');
  c.fillText(a,0,0);c.restore()
 });
 c.save();c.translate(-176,-23);c.rotate(-.53);
 for(let i of [-1,1]){
 c.save();c.scale(i,1);c.beginPath();c.moveTo(0,0);c.bezierCurveTo(-5,-24,14,-37,22,-36);c.bezierCurveTo(36,-18,23,-2,0,0);paint(grad(-32,32,'#c9f258','#53b413'),'#396621',3);line([0,-1,14,-22],'#5a9518',2);c.restore()
 }
 c.restore();
 c.save();c.translate(178,-27);c.rotate(.5);
 oval(0,4,15,20,grad(-16,40,'#ffe573','#ee7715'),'#793c15',3);
 box(-18,-16,36,15,8,grad(-16,15,'#ca7539','#91401b'),'#733213',3);
 line([0,-17,1,-24,4,-27],'#783913',5);
 oval(-6,7,3,5,'#fff3ae');c.restore();
 star(206,5,10+sin(t*4)*2,'#fffad2');star(-206,22,7+cos(t*3)*2,'#fffbd9');
 c.restore()
}
function shirt(x,y,k,s){
 c.save();c.translate(x,y);c.scale(s,s);
 const [a,b]=colors[k];path([-6,-12,-14,-9,-18,-1,-11,3,-9,0,-9,13,9,13,9,0,11,3,18,-1,14,-9,6,-12,0,-8],a,'#653b2d',1.7);
 line([-6,-11,-3,-7,2,-7,6,-11],b,3.6);
 path([-9,6,9,6,9,10,-9,10],b);star(2,-1,4.4,'#fff7d1');c.restore()
}
function menu(){
 const list=[],cx=W/2,narrow=W<1010,portrait=H>1040,scale=clamp(H/720,.88,1.12),cols=4;
 const hBtn=portrait?75:62,ctaY=H-(portrait?97:61);
 const menuGap=narrow?72:58,skinY=ctaY-(portrait?119:87);
 const floorY=skinY-(narrow?137:107), spacing=min(W*.295,278),foot=floorY-7;
 const hTitle=portrait?H*.128:75*scale,sub=portrait?hTitle+116:hTitle+87*scale;
 backdrop(0,true);drift();
 const hAdult=min(floorY-sub-50,spacing*1.5,335)*.985;
 const under=H-floorY;
 // Soft-focus edge planting separates the play area from distant hills.
 for(let flip of [0,1]){
 c.save();if(flip){c.translate(W,0);c.scale(-1,1)}
 let d=clamp((W-740)/420,.39,1.15);
 if(place===1){wreckSprite(flip?5:3,78*d,floorY-(flip?49:73)*d,147*d);c.restore();continue}
 if(place<3||place>=5)prop(5,17*d,floorY+5,151*d,94*d);
 if((!flip||place<5)&&place<2)prop(7,90*d,floorY+2,60*d,55*d);
 else if(place>=5)prop(7,105*d,floorY+1,64*d,83*d);
 if(place===0||place===1)prop(5,131*d,floorY+3,85*d,49*d);
 c.restore()
 }
 if(place===2||place===3||place===4||place===6){
  rect(0,floorY+28,W,under,place===4?'#58312b':place===6?'#216593':'#864820');
  const mat=[null,null,'cliff','sand','roof',null,'floe'][place],tiles=Math.ceil(W/620);
  for(let i=0;i<tiles;i++)landmark(mat,W*i/tiles-7,floorY,W/tiles+14,141)
 }else if(place===1)rect(0,floorY-5,W,under+6,grad(floorY-5,under,'#308798a6','#023554','#042439'));else turf(-60,floorY,W+120,under+300);
 rect(0,floorY+35,W,H-floorY-35,grad(floorY+35,147,...(place>=5||place===1?['#17497e00','#1f527fe0','#113766ff']:['#4d260100','#4e210de0','#401d0cff'])));
 logo(cx,hTitle,(portrait?1.19:scale));
 pill(cx,sub,202,42,'green');
 word('0'+(place+1)+'  ·  '+sites[place],cx,sub+1,22,'#fffbe0');
 circleBtn('prev','上一关',cx-140,sub,()=>changeSite(-1),list,21.5);
 circleBtn('next','下一关',cx+140,sub,()=>changeSite(1),list,21.5);
 const rad=portrait?32:24;
 circleBtn('help','玩法说明',W-rad*4.55,rad+23,()=>state('help'),list,rad);
 circleBtn('sound',muted?'开启声音':'关闭声音',W-rad*1.94,rad+23,toggle,list,rad);
 const backX=portrait?109:105;
 action(list,'map','返回地图',backX,rad+23,portrait?174:164,portrait?58:54,openMap,false);
 for(let i=0;i<3;i++){
  const hl=i===hero,key='hero'+i,x=cx+(i-1)*spacing,y=foot,h=hAdult*(i===1?.76:1)*(hl?1.05:1),hot=hover===key;
  let r=min(spacing*.43,hAdult*.404),pop=max(0,1-(t-anim)*2.75);
  if(hl){
    glow(x,y-h*.45,h*.85,'#fff6abdf');
    glow(x,y-h*.32,h*.67,'#fff897ab');
    for(let k=0;k<7;k++){let ang=k/7*TAU;
     star(x+cos(ang)*r*.92,y-h*.46+sin(ang)*h*.49,6+sin(t*4+k)*3,'#fffede')
    }
  }
  oval(x,y+6,r+6,r*.185,place>=5?'#3c69913b':'#47500e44');
  if(hl){oval(x,y,r,r*.199,'#fce250ad','#fff7af',4);oval(x,y,r-6,r*.16,0,'#ffbf22',2.6)}
  oval(x,y,r*.78,r*.118,place>=5?'#163d691f':'#48320f44');
  const y0=y-(hot?6:0)-(hl?12*sin(pop*PI):0);
  family(i,outfit,x,y0,h+sin(t*2.8+i)*1.5);
  if(hl){
   let yy=y0-h-18+sin(t*4)*3;
   path([x-13,yy-5,x+13,yy-5,x,yy+8],'#ffc228','#80511b',5);
   path([x-12,yy-5,x+12,yy-5,x,yy+8],'#ffda37','#fff9c2',2)
  }
  let cy=y+45;
  pill(x,cy,hl?138:111,41,hl?'gold':'green',hot);
  word(names[i],x+(hl?11:0),cy+(hot?-2:1),23,hl?'#733010':'#fffbe8');
  if(hl){let yy=cy-(hot?3:0);oval(x-33,yy,12,12,'#287952');line([x-39,yy,x-34,yy+5,x-26,yy-5],'#fffec6',3.5)}
  list.push([key,'选择'+names[i],x-spacing*.42,y-h-12,spacing*.84,h+85,()=>select(i)])
 }
 const cell=min((W-28)/cols,narrow?206:187),bh=narrow?63:49;
 for(let i=0;i<looks.length;i++){
  const k='look'+i,x=cx+(i%cols-(cols-1)*.5)*cell,y=skinY+floor(i/cols)*menuGap,sel=i===outfit,hot=hover===k,sz=clamp((cell-55)/4,17,narrow?22:20);
  if(sel){box(x-cell/2+1,y-bh/2-5,cell-2,bh+14,bh*.46,'#fff096','#fff5b2',1)}
  pill(x,y,cell-10,bh,sel?'gold':'white',hot);
  let cy=y-(hot?3:0);shirt(x-looks[i].length*sz*.5-5,cy,i,narrow?.95:.89);word(looks[i],x+16,cy+1,sz,'#60311e');
  list.push([k,'换装 · '+looks[i],x-cell/2+3,y-bh/2,cell-6,bh+6,()=>wear(i)])
 }
 action(list,'go',place===0?'挑战总分榜':'开始练习',cx,ctaY,portrait?299:288,hBtn,startFromMenu);
 const separation=portrait?237:min(W*.355,274),labelHeight=portrait?55:45;
 action(list,'route','得分提示',cx-separation,ctaY,portrait?141:143,labelHeight,showScoring,false);
 action(list,'hints','彩蛋线索',cx+separation,ctaY,portrait?141:143,labelHeight,showHints,false);
 if(dirty&&mode==='menu')buttons(list)
}
function overlay(){
 const help=mode==='help',lose=mode==='lost',win=mode==='win',list=[],cx=W/2,cy=H/2;
 rect(0,0,W,H,'#05293988');
 let w=min(542,W-46),h=help?475:534;
 c.save();c.shadowColor='#27110870';c.shadowBlur=38;c.shadowOffsetY=15;
 box(cx-w/2,cy-h/2,w,h,36,'#ffedbe','#763813',6);c.restore();
 box(cx-w/2+8,cy-h/2+8,w-16,h-16,30,grad(cy-h/2,h,'#fffcdf','#ffedc9'),'#e6aa56',3);
 pill(cx,cy-h/2+8,292,65,'green');
 word(({help:'怎么玩',win:place===7?'天宫团圆！':'顺利过关！',lost:world?.run?'挑战结束':'再试一次',pause:sites[place]})[mode],cx,cy-h/2+10,32,'#fffbe2');
 if(help){
 const rows=place===1?[['游动',isTouch?'摇杆控制方向，按住上浮，松开下潜':'左右移动，按住空格上浮，松开下潜'],['机关','收集钥匙，探索船舱'],['躲避','绕开断桅和横梁，小心水母和河豚'],['计分','金币每枚 10 分，彩蛋每个 500 分'],['终点','穿过藏宝室，游到宝箱旁和家人会合']]:[['移动',isTouch?'向左右拖动摇杆，轻推就能慢走':'按 ← → 或 A D 左右移动'],['跳跃',isTouch?'点右侧跳跃键，长按跳得更高':'按空格或 ↑ 跳跃，长按跳得更高'],['机关',place===6?'按图案顺序跳上踏板，松开方向键站稳':place===7?'读线索，踩亮踏板。踩错可以重新来':'跳上踏板让路显现，按上方顺序点亮'],['计分','金币每枚 10 分，发现彩蛋另加 500 分'],['终点',skyMode()?'蓝旗是复活点，进入天门和家人会合':'蓝旗是复活点，到橙旗和家人会合']];
 rows.splice(place===1?1:2,0,['冲刺',isTouch?'同向推满 1 秒自动冲刺，轻推结束':'按住同一方向 1 秒冲刺，松开结束']);
 rows.forEach(([a,b],i)=>{let y=cy-152+i*50;box(cx-w/2+26,y-18,75,36,15,'#f3c977');word(a,cx-w/2+64,y+1,19,'#763e19');word(b,cx+41,y+1,19,'#63351c')});
 action(list,'return','返回选人',cx,cy+162,245,60,enterMenu)
 }else if(world.run){
  runOverlay(world,list,cx,cy)
 }else{
 if(win){
 for(let i of [0,2,1])family(i,outfit,cx+(i-1)*96,cy-72,i===1?94:125)
 for(let i=0;i<5;i++)star(cx+176*cos(i*1.43),cy-138+60*sin(i*2+t*2),7+i,'#fbb91f');
 }else {
  family(hero,outfit,cx,cy-72,129)
 }
 const pb=load('elapsed'+place,0),hi=highScore();
 const eggCount=world.discovered.size;
 box(cx-213,cy-60,426,121,21,'#ffecbb','#efbe69',2);
 word((win&&world.newHigh?'新高分  ':'本局得分  ')+points(world),cx,cy-30,29,'#8b4013');
 line([cx-187,cy-6,cx+187,cy-6],'#efc780',1.8);
 for(const [idx,label,amt,rate] of [[0,'金币',world.count,coinValue],[1,'彩蛋',eggCount,eggValue]]){
  let x=cx-103+206*idx;
  word(label+'  '+amt+' × '+rate,x,cy+11,16,'#90521c');
  word('+'+(amt*rate),x,cy+39,24,idx?'#007775':'#a95615')
 }
 word('用时  '+duration(world.clock)+(win&&world.newTime?'   新纪录':''),cx,cy+85,20,'#6e3512');
 word('过关最高分  '+(hi||'—')+'      最快  '+(pb?duration(pb):'—'),cx,cy+113,17,'#905522');
 if(mode==='pause')pauseActions(list,cx,cy);else action(list,'again',mode==='pause'?'继续冒险':win?(place<7?'进入下一关':'关卡地图'):'重新挑战',cx,cy+162,307,54,primaryOutcome);
 action(list,'home',win&&place===7?'返回选人':'关卡地图',cx+93,cy+222,166,44,win&&place===7?enterMenu:openMap,false);
 action(list,'retry',mode==='win'?'重玩本关':'返回选人',cx-93,cy+222,166,44,mode==='win'?start:enterMenu,false)
 }
 if(dirty)buttons(list)
}
