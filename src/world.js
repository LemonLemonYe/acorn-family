const Y=588,PLAYER=76,CRATE=54;let GOAL=6150,LENGTH=6530;
function level(){
 let ocean=null;
 const sky=skyMode(),blossoms=[],peaches=[];
 GOAL=sky?6620:6150;LENGTH=GOAL+380;
 const solids=[],coins=[],bugs=[],checkpoints=[1550,3200,5614],flowers=[];
 function ground(x,end){solids.push({x,r:end,y:Y,type:'land'})}
 function island(x,w,h){solids.push({x,r:x+w,y:Y-h,type:'island'})}
 function lineOf(x,y,n,gap=52){for(let i=0;i<n;i++)coins.push({x:x+gap*i,y,collected:false})}
 function arc(x,y,n,gap,rise){for(let i=0;i<n;i++)coins.push({x:x+i*gap,y:y-sin(i/(n-1)*PI)*rise})}
 function group(x,h,types){
  for(let i=0;i<types.length;i++){
   let u=x+i*CRATE;solids.push({x:u,r:u+CRATE,y:Y-h,type:'box',reward:types[i]==='?',bump:0})
  }
 }
 function bug(x,r,v){bugs.push({x:r-10,y:Y,left:x,right:r,v:-v,dead:false})}
 function decor(x,n,h=64){flowers.push({x,i:n,h})}
 if(sky){
  checkpoints.splice(0,checkpoints.length,1515,2720,4440);
  ground(-180,906);ground(1060,1850);ground(2650,3500);island(3650,194,0);island(3986,159,10);
  ground(4310,4980);ground(5150,5490);ground(5650,5910);makeTrail(7,solids,coins,bugs,checkpoints,flowers,6070);
  decor(33,6,88);decor(301,5,151);decor(578,7,57);
  lineOf(204,532,3,48);group(419,174,'#?#');lineOf(446,360,3,54);
  lineOf(616,533,3,48);
  blossoms.push(821,3424,4865);
  // Lotus arcs rise into the upper clouds. A normal jump still clears the lower path.
  island(938,266,238);peaches.push([1115,293]);
  for(const [x,y] of [[795,430],[850,330],[912,260],[973,239],[1033,258]])lineOf(x,y,1);
  lineOf(1100,531,3,50);bug(1250,1375,63);decor(1430,7,73);
  arc(1227,462,5,47,83);lineOf(1608,530,4,50);decor(1790,6,82);
  island(1965,200,95);island(2325,210,183);island(2207,170,0);
  arc(1818,459,4,48,85);lineOf(2000,434,3,54);lineOf(2244,534,3,49);
  arc(2157,370,4,48,86);lineOf(2358,351,2,54);peaches.push([2491,350]);
  arc(2545,364,4,43,47);
  decor(2684,5,98);bug(2820,3010,68);arc(2780,482,6,49,120);
  group(3090,169,'??');lineOf(3117,364,2,54);decor(3260,7,79);
  island(3550,255,238);island(3920,218,294);
  for(const [x,y] of [[3398,421],[3453,321],[3515,251],[3576,239],[3636,258]])lineOf(x,y,1);
  lineOf(3690,293,2);arc(3796,253,4,49,65);peaches.push([4024,233]);
  lineOf(3690,534,3,48);lineOf(4024,532,2,52);
  arc(4094,482,6,51,119);
  decor(4370,5,96);lineOf(4512,536,4);decor(4725,7,90);
  island(5000,258,226);
  for(const [x,y] of [[4845,425],[4902,325],[4965,253],[5022,240],[5088,270]])lineOf(x,y,1);
  lineOf(5185,530,4,58);arc(5441,479,6,52,109);
  decor(5707,7,65);arc(5871,480,6,47,100);
  for(const s of solids){
   if([1965,3550,5000].includes(s.x))Object.assign(s,{action:'rise',y0:s.y,x0:s.x,w:s.r-s.x,seed:s.x*.011});
   if([2207,3650,3986].includes(s.x))Object.assign(s,{action:'sink',y0:s.y});
   if(s.x===3920)Object.assign(s,{action:'slide',x0:s.x,y0:s.y,w:s.r-s.x,seed:1});
  }
  bugs.push({left:5170,right:5390,x:5330,v:-97,flying:true,y:Y-50,y0:Y});
  for(const s of solids){
   if(s.action==='lotus'||s.test?.lotus){
    const f=s.r-48;blossoms.push(f);
    for(const [dx,dy] of [[-19,158],[37,255],[98,322],[168,340],[228,313]])lineOf(f+dx,Y-dy,1)
   }
  }
  decor(GOAL-163,5,132);decor(GOAL+310,5,134);decor(GOAL+404,7,90);
 }else if(place===1){ocean=wreckCourse(solids,coins,checkpoints)}else if(place>0){makeTrail(place,solids,coins,bugs,checkpoints,flowers)}else{
 ground(-180,1240);ground(1380,2330);ground(2470,3660);ground(3810,4480);ground(4630,5340);ground(5540,5900);island(6085,194,68);island(6475,186,129);ground(6855,7840);GOAL=7420;LENGTH=7800;
 // Welcome path, with a safe place to try the first bonus block.
 decor(10,5,102);decor(72,6,89);decor(666,5,54);decor(722,7,57);decor(1190,6,72);
 lineOf(239,543,4,54);group(456,174,'#?#');lineOf(482,350,3,54);
 bug(780,973,60);arc(727,497,6,55,119);
 island(1030,157,122);lineOf(1064,411,3,47);
 arc(1209,490,5,51,107);decor(1440,5,57);
 // Orchard steps. Low and high routes rejoin before the water.
 lineOf(1615,537,3);
 island(1730,192,121);island(1994,190,257);
 lineOf(1762,418,3,58);lineOf(2031,272,3,58);
 bug(1840,2115,80);lineOf(2122,539,3);decor(2215,5,53);decor(2288,6,75);
 arc(2295,463,5,52,89);
 decor(2524,7,69);decor(2585,5,49);
 group(2655,174,'?#?#');lineOf(2680,359,4,54);bug(2988,3090,52);
 arc(2910,487,6,48,130);decor(3252,5,50);
 // A high path and two ropes of coins.
 lineOf(3314,542,3);island(3420,183,127);lineOf(3455,406,3);
 arc(3614,421,5,61,119);island(3850,168,137);
 lineOf(3883,395,3,49);
 bug(3945,4140,78);decor(4190,5,60);group(4250,168,'?#');
 lineOf(4278,363,2,54);arc(4456,463,5,50,94);
 decor(4685,7,74);decor(4741,5,58);lineOf(4900,541,3);
 island(5012,171,122);island(5260,158,240);
 lineOf(5041,414,3);lineOf(5288,289,3,50);
 bug(5090,5220,69);arc(5310,488,5,54,90);
 decor(5550,6,74);decor(5610,5,56);
 lineOf(5590,532,2,54);arc(5860,400,6,50,89);lineOf(6130,470,3,50);arc(6260,386,6,52,95);lineOf(6517,401,3,51);arc(6646,397,5,54,85);lineOf(6922,533,4);lineOf(7200,530,3);
 decor(6933,6,60);decor(7570,5,77);decor(7670,7,99);decor(7770,5,76);
 for(const s of solids){
  if(s.type==='island'&&s.x===3420)Object.assign(s,{action:'rise',x0:s.x,y0:s.y,seed:0,w:s.r-s.x});
  if(s.type==='island'&&s.x===5012)Object.assign(s,{action:'slide',x0:s.x,y0:s.y,seed:1,w:s.r-s.x});
 }
 }
 const homeY=ocean?441:solids[0].y;
 const circuits=installSwitches(solids,coins);
 return {runHeld:0,runDir:0,sprint:0,ocean,hunt:makeHunt(solids),circuits,sky,blossoms,peaches,fruit:0,bunnyWait:0,discovered:new Set(),goal:GOAL,length:LENGTH,p:{x:154,y:homeY,vx:0,vy:0,dir:1,ground:true,grace:.105,buffer:0,immune:0,stride:0},lives:3,count:0,total:coins.length+solids.filter(o=>o.reward).length,
 solids,coins,bugs,checkpoints,flowers,spawn:154,effects:[],cam:0,fade:0,message:'',note:0,clock:0,ending:0,bounce:0,flash:0};
}
function start(run=null){
 closeAtlas();world=level();world.index=place;world.cam=startCamera();
 world.run=run&&run.legs?.length===place&&isOrdered(run.legs)?run:null;
 beat=0;musicT=.2;state('play');trill([523,659,784],.07,.056)}
function burst(x,y,hue,n=10){
 for(let i=0;i<n;i++){let a=rand(TAU),v=65+rand(176);
 world.effects.push({x,y,vx:cos(a)*v,vy:sin(a)*v-90,f:rand(.19)+.29,r:rand(5)+3,col:hue[i%hue.length]})}
}
function jump(){if(mode==='play')world.p.buffer=.158}
function credit(x,y,bonus=false){
 let m=world;m.count++;if(m.count>best){best=m.count;save(highKey(),best)}
 burst(x,y,['#fffdec','#ffcc05','#ff8e0b'],bonus?16:9);
 if(bonus)m.effects.push({x,y,vx:0,vy:-375,f:.6,bonus:true});
 sound(bonus?'block':'coin')
}
function note(text,d=1.45){world.message=text;world.note=d}
function harm(fall){
 const m=world,p=m.p;
 if(m.fade>0||(!fall&&p.immune>0))return;
 stopSprint(m);
 if(m.shield){
  m.shield=false;p.immune=1.75;sound('check');note(place===5?'小雪人替你挡了一次':'星光替你挡了一次');
  if(fall){m.fade=.45;p.vx=0;p.vy=0}
  else{p.vy=-472;p.ground=false;p.grace=0}
  return
 }
 m.lives--;m.flash=.24;sound('hit');
 if(m.lives<=0){finishRun(m,false);state('lost');trill([392,330,262,196],.14);return}
 if(fall){m.fade=.47;p.vx=0;p.vy=0}
 else{p.immune=1.65;p.vy=-390;p.ground=false;p.grace=0;p.vx=-p.dir*150}
}
function update(dt){
 let m=world,p=m?.p;
 if(mode!=='play'&&mode!=='finish')return;
 if(mode==='play')m.clock+=dt;m.note=max(0,m.note-dt);m.flash=max(0,m.flash-dt);
 m.effects=m.effects.filter(a=>{a.f-=dt;a.x+=a.vx*dt;a.y+=a.vy*dt;a.vy+=(a.bonus?1100:490)*dt;return a.f>0});
 if(mode==='finish'){m.ending+=dt;if(m.ending>1.35)state('win');return}
 const maxCam=max(0,LENGTH-W);
 if(m.fade>0){
  m.fade=max(0,m.fade-dt);
  if(m.fade===0){
   for(const k of m.circuits)if(k.timer&&!k.cleared)resetCircuit(m,k);
   Object.assign(p,{x:m.spawn,y:flagY(m,m.spawn),standing:null,lotus:false,vx:0,vy:0,dir:1,ground:true,grace:.1,buffer:0,immune:1.4});
   m.cam=clamp(p.x-W*.29,startCamera(),maxCam);note(m.spawn>154?'从蓝旗继续':'再跳一次');
  }
  return
 }
 motion(m,dt);
 for(const s of m.solids)s.bump=max(0,(s.bump||0)-dt*6);
 let input=Number(keys.has('ArrowRight')||keys.has('KeyD')||held('right'))-Number(keys.has('ArrowLeft')||keys.has('KeyA')||held('left'));
 if(!input)input=stick.axis;
 advanceSprint(m,input,dt);
 let high=keys.has('Space')||keys.has('ArrowUp')||keys.has('KeyW')||held('jump')||m.ocean&&stick.dy<-.45;
 const old=p.y;
 if(m.ocean){swim(m,p,input,high,dt);if(mode!=='play')return}else{
 let accel=(input?(p.ground?2150:1710):(p.ground?(place===6?940:2800):1330))*dt;
 p.vx+=clamp(input*340-p.vx,-accel,accel);
 if(input)p.dir=Math.sign(input);
 p.immune=max(0,p.immune-dt);p.stride+=abs(p.vx)*dt;
 p.grace=p.ground?.112:max(0,p.grace-dt);
 if(p.buffer>0&&p.grace>0){
  sandLeap(m,p);p.grace=0;p.buffer=0;p.vy=-852;p.ground=false;
  sound('jump');burst(p.x,p.y,['#fff4c7','#fffdef'],4)
 }
 p.buffer=max(p.buffer-dt,0);
 p.vy=min(1130,p.vy+(p.vy<0&&!high&&!p.lotus?3050:1795)*dt);
 let goalX=clamp(p.x+travelSpeed(m)*dt,30,LENGTH-32);
 if(m.sprint>0)for(const k of m.circuits){
  if(!k.active&&!k.cleared&&m.runDir>0&&p.x<=k.deck.r+1&&goalX>k.deck.r){
   goalX=k.deck.r;stopSprint(m);p.vx=0
  }
 }
 for(const s of m.solids){
  if(s.type!=='box'||p.y<=s.y+.2||p.y-PLAYER>=s.y+CRATE-.2)continue;
  if(p.x+15<=s.x&&goalX+15>s.x){goalX=s.x-15;p.vx=0;stopSprint(m)}
  if(p.x-15>=s.r&&goalX-15<s.r){goalX=s.r+15;p.vx=0;stopSprint(m)}
 }
 p.x=goalX;
 const targetY=p.y+p.vy*dt;
 let base=Infinity,support=null,hit=null,delta=1e5;
 for(const s of m.solids){
  if(s.gone||s.locked||p.x+15<=s.x||p.x-15>=s.r)continue;
  if(p.vy>=0&&old<=s.y+1.9&&targetY>=s.y&&s.y<base){base=s.y;support=s}
  if(s.type==='box'&&p.vy<0&&old-PLAYER>=s.y+CRATE-.1&&targetY-PLAYER<=s.y+CRATE){
   const dif=abs(p.x-(s.x+s.r)*.5);
   if(dif<delta){delta=dif;hit=s}
  }
 }
 p.ground=false;p.standing=null;
 if(hit){
  p.y=hit.y+CRATE+PLAYER;p.vy=78;hit.bump=1;
  if(hit.reward){hit.reward=false;hit.empty=true;credit(hit.x+CRATE/2,hit.y-18,true)}
  else tone(164,.17,.09,'triangle',0,69);bonusBlock(hit);
 }else if(base!==Infinity){p.y=base;p.vy=0;p.ground=true;p.standing=support}
 else p.y=targetY;
 updateCircuits(m,p,dt);
 }
 meetSky(m,p,dt);findTreasure(m,p,dt);
 if(p.y>727){harm(true);return}
 for(const o of m.coins){
  if(place===1)pullCoin(m,p,o,dt);
  if(!o.collected&&abs(p.x-o.x)<36&&o.y<p.y+19&&o.y>p.y-PLAYER-20){o.collected=true;credit(o.x,o.y)}
 }
 for(const b of m.bugs){
  if(b.dead)continue;
  if(b.flying)b.y=b.y0-96-64*sin(m.clock*3+b.left);
  b.x+=b.v*dt;if(b.x<=b.left||b.x>=b.right){b.x=clamp(b.x,b.left,b.right);b.v*=-1}
  if(abs(p.x-b.x)<39&&p.y>b.y-41&&p.y<b.y+58){
   if(p.vy>0&&old<=b.y-20){b.dead=true;flyCelebration(m,b);p.y=b.y-40;p.vy=high?-707:-521;p.ground=false;p.grace=0;sound('bounce');burst(b.x,b.y-24,['#fffcd2','#ffa72d','#ed5218'],15)}
   else harm(false)
  }
 }
 if(mode!=='play')return;
 for(const x of m.checkpoints)if(p.x>=x&&m.spawn<x&&p.y<=flagY(m,x)+5){m.spawn=x;sound('check');note('已点亮蓝旗');onFamilyFlag(m,x);burst(x,m.ocean?waterPath(x):flagY(m,x)-128,['#65fbfc','#ffff94','#fff'],13)}
 let target=clamp(p.x-W*.315,startCamera(),maxCam);
 if(m.sky){
  // Keep the entire combination visible while the player moves between pads.
  const final=m.circuits.at(-1);
  if(!final.active){
   const [left,mid,right]=final.pads;
   const aim=mid.center-W*.5;
   const ahead=clamp((p.x-left.center+222)/222,0,1);
   let focus=aim+max(0,p.x-right.center)*2.1;
   if(p.x>=right.center)focus=min(focus,target);
   target=lerp(target,focus,ahead);
  }
 }
 m.cam=clamp(lerp(m.cam,target,1-Math.exp(-dt*11)),startCamera(),maxCam);
 if(p.x>=GOAL&&p.y<=flagY(m,GOAL)+3&&(!m.ocean||m.ocean.doors.every(q=>q.lit)&&abs(p.y-493)<93)){
  p.vx=0;p.y=m.ocean?387:flagY(m,GOAL);p.dir=1;p.ground=true;p.immune=0;m.note=0;
  if(place===4&&m.discovered.has(6))m.hunt.showAt=m.clock;m.cleared=true;recordClear(m);if(place===7)finishRun(m,true);state('finish');sound('win');burst(p.x,m.ocean?472:Y-139,['#ef5831','#50cbab','#ffda17','#fff','#eb72aa'],68)
 }
}
