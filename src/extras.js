const found=new Set(load('keepsakes',[]));
const skyMode=()=>place===7;
const highKey=()=>place===0?'best':'stageBest'+place;
let lastValley=load('valley',0);
function setPlace(id){
 if(id!==7){lastValley=id;save('valley',id)}
 place=id;save('place',id);best=load(highKey(),0);dirty=true
}
function secret(k,label,x,y){
 const m=world;
 if(m.discovered.has(k))return;
 m.discovered.add(k);found.add(k);save('keepsakes',[...found]);
 m.hunt.notices.push({label,k,until:max(m.clock,m.hunt.notices.at(-1)?.until||0)+2.65});trill([523,784,987,1046,1318,1568],.092,.097);
 burst(x,y,['#fd7998','#fff4ed','#f9c736','#61ffe4'],31)
}
function bonusBlock(s){
 const m=world;
 if(place!==0||s.x!==510||m.discovered.has(0))return;
 s.taps=(s.taps||0)+1;
 if(s.taps===3){
  m.shield=true;
  secret(0,'星光护盾 · 可以抵挡一次伤害',s.x+27,s.y-20)
 }
}
function dormantLotus(m,x){
 return m.circuits.some(k=>k.lotus&&!k.active&&k.deck.r-48===x)
}
function meetSky(m,p,dt){
 if(!m.sky)return;
 for(const f of m.blossoms){
  if(abs(p.x-f)<59&&p.ground&&p.y===Y&&!dormantLotus(m,f)){
   p.vy=-1059;p.y-=4;p.buffer=0;p.ground=false;p.grace=0;p.lotus=true;
   burst(f,Y-12,['#ff99af','#fff5ae','#f985dc'],13);
   trill([523,784,1046],.064,.07);
  }
 }
 if(p.ground)p.lotus=false;
 if(!m.friend){
  let near=p.ground&&p.y===Y&&abs(p.x-301)<82;
  m.bunnyWait=near&&abs(p.vx)<4?m.bunnyWait+dt:0;
  if(m.bunnyWait>=1.8){
   m.friend={x:301,y:Y-10};secret(1,'玉兔出发！它会陪你到终点',301,Y-75)
  }
 }else{
  const b=m.friend;
  b.x=lerp(b.x,p.x-p.dir*58,1-Math.exp(-dt*8));b.y=lerp(b.y,p.y-8,1-Math.exp(-dt*6))
 }
 for(const a of m.peaches){
  if(!a[2]&&abs(p.x-a[0])<46&&p.y>=a[1]-24&&p.y<=a[1]+PLAYER+22){
   a[2]=true;m.fruit++;trill([659,988,1318],.076);burst(a[0],a[1],['#ffd4cd','#ff929e','#ffeb6a'],19);
   if(m.fruit===3){
    for(const [x,r] of [[4132,4318],[4972,5158],[5482,5658],[5902,6078]]){
     m.solids.push({x,r,y:Y,type:'rainbow'})
    }
    secret(2,'三桃聚齐 · 彩虹桥出现了',p.x,p.y-45)
   }else note('收到了蟠桃  '+m.fruit+' / 3')
  }
 }
}
function relic(n,x,y,w,h,flipped=false){
 let [l,u,r,d]=BOXES.gifts[n];
 c.save();c.translate(x,y);if(flipped)c.scale(-1,1);
 c.drawImage(pics.gifts,l-1,u-1,r-l+2,d-u+2,-w/2,-h,w,h);c.restore()
}
function rainbow(s){
 let w=s.r-s.x,h=s.y;
 c.save();c.translate(s.x,h);c.beginPath();c.roundRect(0,-2,w,46,12);c.clip();
 for(let [i,col] of ['#fff7d6','#ff7697','#ffc14f','#fff486','#58e3b6','#6abdfd','#bd91ff'].entries()){
 c.fillStyle=col;c.fillRect(-1,i*6.5-2,w+2,7)
 }
 c.restore();
 for(let i=0;i<6;i++)star(s.x+16+i*28,h-8-9*sin(i+t*3),5+sin(i*2+t*4)*3,'#fffdf1')
}
function skyDecor(m,show){
 if(!m.sky){if(place!==0)return;
  const a=m.solids.find(v=>v.x===510);
  if(a?.empty&&!m.discovered.has(0)&&show(530)){
    for(let i=0;i<3;i++)star(518+i*19,a.y-17+3*sin(t*3+i),7,i<a.taps?'#ffdb3b':'#fffdf4',0,5);
  }
  return
 }
 for(let f of m.blossoms)if(show(f)){
  if(!previewing&&dormantLotus(m,f)){
   c.save();c.globalAlpha=.71;relic(2,f,Y+13,96,46);c.restore();
   c.beginPath();c.arc(f,Y-29,8,PI,2*PI);c.strokeStyle='#ffe275';c.lineWidth=4;c.stroke();
   box(f-12,Y-30,24,17,4,'#ffce47','#794624',1.9);oval(f,Y-22,3,4,'#744620');continue
  }
  glow(f,Y-20,63,'#ffda79aa');relic(2,f,Y+19,120,65);
  for(let j=0;j<2;j++){let y=Y-70-13*j+5*cos(t*4);
   line([f-9,y,f,y-7,f+9,y],'#994939',6);line([f-9,y,f,y-7,f+9,y],'#fff5ad',3.2)}
 }
 for(let [x,y,taken] of m.peaches)if(show(x)&&!taken){
  let py=y+sin(t*3)*5;glow(x,py,51,'#ffb8cdde');relic(0,x,py+22,57,53);
  star(x-22,py-18,7+cos(t*3)*3,'#fff5ae')
 }
 if(!m.friend&&show(301)){
  let z=m.bunnyWait/1.8;
  if(z>0){c.beginPath();c.arc(301,Y-172,17,-PI/2,-PI/2+TAU*z);paint(0,'#fff1a8',5)}
  for(let i=0;i<3;i++)star(265+i*32,Y-132+i%2*16+sin(3*t+i)*4,5+2*sin(i+t*4),'#fffadb')
  if(z>.32||sin(t*3)>.15){
   c.save();c.beginPath();c.rect(255,Y-82,84,79);c.clip();relic(1,295,Y+27-z*23,37,48);c.restore()
  }
 }
 if(show(GOAL)){
   glow(GOAL,Y-120,160,'#ffd668aa');relic(3,GOAL,Y+4,203,242);
   for(let i=0;i<8;i++)star(GOAL+60*cos(i*2.3+t),Y-113+70*sin(i*2.3+t),5+3*cos(t*4+i),'#fffad5')
 }
}
function hiddenFx(m,p){
 if(m.fade)return;
 if(m.friend){
  let b=m.friend;relic(1,b.x,b.y-abs(sin(t*6))*12,41,51,p.dir<0);
  for(let i=0;i<3;i++)star(b.x-22*p.dir-i*8*p.dir,b.y-12+6*sin(i+6*t),4-i,'#fff6bc')
 }
 if(m.shield){
  oval(p.x,p.y-42,51,53,'#ffce341c','#fff495',2.4);
  for(let i=0;i<3;i++){let a=t*3+i*TAU/3;star(p.x+cos(a)*52,p.y-42+sin(a)*53,9,'#ffec50',a,5)}
 }
}
