const forms={
 rope:[1,0,.675,82],arch:[1,1,.086,147],bamboo:[1,2,.099,59],
 roof:[2,0,.216,129],sand:[2,1,.291,109],boat:[2,2,.383,76],
 log:[3,0,.392,82],floe:[3,1,.105,115],cliff:[3,2,.368,151]
};
function landmark(kind,x,y,w,ht){
 const [sheet,n,dy,base]=forms[kind],k='terrain'+sheet,[a,b,r,d]=BOXES[k][n];
 const h=ht||clamp(w*.34,base*.7,base*1.26);
 c.drawImage(pics[k],a-1,b-1,r-a+2,d-b+2,x-3,y-dy*h,w+6,h)
}
function horizon(m,cam){
 if(place===7||place===2)return;
 if(place===4){
  for(let i=floor(cam/109);i<=(cam+W)/109;i++){
   const x=i*109-20,yy=624+cos(i*41)*23;
   rect(x,yy,110,360,grad(yy,240,'#24244f','#0c1237'));
   landmark('roof',x-4,yy,121,48);
   for(let j=0;j<3;j++)box(x+16+j*31,yy+42,17,32,2,'#ffb14a','#7f3234',2)
  }return
 }
 const wy=[670,631,724,687,744,715,643][place];
 if(place===3||place===5){
  for(let i=floor(cam/190);i*190<cam+W+190;i++){
   const x=i*190,y=wy+sin(i*1.9)*14;
   oval(x,y+37,147,48,place===3?'#e9a456':'#cee6ff')
  }
  rect(cam,wy+40,W,max(0,H-offset-wy+70),place===3?'#c57534':'#c1e1f6');return
 }
 const shades=place===6?['#98faff','#4bafe8','#1e5bb2']:['#7cf5f0','#16acb6','#156277'];
 rect(cam,wy,W,max(0,H-offset-wy+3),grad(wy,144,...shades));
 for(let i=floor(cam/49);i*49<cam+W+60;i++){
  oval(i*49,wy+sin(t*3+i)*3,32,7,'#a4f7f7','#eafff5',2);
  for(let j=0;j<5;j++){let x=i*49+22*cos(i+j+t),y=wy+18+j*37+8*sin(i*j*3+t);
  line([x-8,y,x+19,y],'#c5fffb66',3)}
 }
}
function piece(s,m){
 const w=s.r-s.x,mid=(s.x+s.r)/2,mat=s.mat;
 let y=s.y;
 if(s.action==='sink'&&s.touched!=null){c.save();c.translate(2*sin(m.clock*41),0);c.globalAlpha=clamp(1.42-(m.clock-s.touched)/(s.param||.89),.38,1)}
 if(mat==='snow'||mat==='bank')turf(s.x,y,w,H-offset-y+250);
 else{
  const h=forms[mat][3];
  if(mat==='sand'||mat==='cliff'||mat==='roof'){
   const b=y+33;
   if(mat==='roof'){
   box(s.x+17,b-9,w-34,550,10,grad(b,186,'#421429','#ca6431','#501d2a'));
    for(let x=s.x+37;x<s.r-36;x+=49){
     box(x-7,b+5,13,243,3,grad(b,160,'#611629','#b22927','#501524'),'#6c1d26',1);glow(x+22,b+69,40,'#ffab455c');
     box(x+6,b+40,30,60,2,'#ffcc6f','#61232a',3);
     line([x+21,b+40,x+21,b+98],'#873327',3);line([x+6,b+70,x+35,b+70],'#873327',3)
    }
   }else{
    const cliff=mat==='cliff',src=cliff?pics.terrain3:pics.terrain2;
    const ht=clamp(w*.34,h*.7,h*1.26),base=y+ht*(cliff?.49:.53);
    c.save();
    let wd=w-36;
    c.beginPath();c.moveTo(s.x+19,y+35);c.lineTo(s.r-19,y+35);
    for(let j=1;j<=8;j++)c.lineTo(s.r-22-j*5-10*cos(j*2),y+36+j*59);
    for(let j=8;j>0;j--)c.lineTo(s.x+20+j*5+9*cos(j*2),y+36+j*59);
    c.closePath();c.clip();
    for(let j=0;j<6;j++)c.drawImage(src,cliff?113:105,cliff?1007:632,1025,cliff?76:49,s.x+15,base-7+95*j,w-30,96);
    rect(s.x,y+30,w,520,grad(y+30,230,'#34151433','#1c0e1c9e','#201b2ed9'));c.restore();
   }
  }
  landmark(mat,s.x,y,w);
 }
 if(s.action==='sink'){
  const alert=s.touched!=null;
  for(let a of [-1,0,1]){let x=mid+a*23;
   line([x-6,y+10,x,y+16,x+6,y+10],alert?'#f44331':'#874138',6);
   line([x-6,y+10,x,y+16,x+6,y+10],alert?'#fff77d':'#ffea9b',2)
  }
  if(alert)c.restore()
 }else if(s.action==='slide'||s.action==='rise'){
  c.save();c.translate(mid,y+17);if(s.action==='rise')c.rotate(PI/2);
  line([-15,0,15,0],'#194653',7);line([-15,0,15,0],'#e0fffd',3);
  arrow(-14,0,8,true,'#183d47');arrow(14,0,8,false,'#183d47');c.restore()
 }
}
function foreground(m){
 if(previewing)return;
 const dx=m.cam*1.26;
 for(let i=floor(dx/545);i*545<dx+W+210;i++){
  let x=i*545-dx,y=H+30;
  c.save();
  if(place===4){
   let y0=12+sin(i*5)*16;
   c.translate(x,y0);c.rotate(.09*sin(t+i));line([0,-26,0,118],'#b43c25',4);glow(0,99,75,'#ffbf3577');
   let [l,u,r,d]=BOXES.skyart[7];c.drawImage(pics.skyart,l,u,r-l,d-u,-28,64,56,72)
  }else if(place===2){
   c.translate(x,y);c.rotate(.22*sin(i*8));
   for(let j=0;j<3;j++){
    c.translate(23,3);c.rotate(.14);
    line([0,0,0,-110-13*j],'#216447',10);
    for(let k=1;k<4;k++){
     line([-4,-30*k,4,-30*k],'#95c858',3);
     c.save();c.translate(0,-30*k);c.rotate(j*.6-k);oval(11,-7,23,5,k===1?'#26884a':'#449a41');c.restore()
    }
   }
  }else if(place===1){
   oval(x,y-56,67,18,'#539852');relic(2,x+16,y-48,89,57)
  }else if(place===3){
   oval(x,y,182,61,grad(y-67,85,'#ffd47b','#c06a32'))
  }else if(place===7){
   for(let j=0;j<3;j++)oval(x+53*j,y,77,j===1?76:55,'#fffaffc9')
  }else prop(5,x,y,226,106);
  c.restore()
 }
}
const duration=sec=>floor(sec/60)+':'+('0'+floor(sec%60)).slice(-2)+'.'+('0'+floor((sec%1)*100)).slice(-2);
function recordClear(m){
 const key='elapsed'+place,prev=load(key,0);
 m.newTime=!prev||m.clock<prev;
 if(m.newTime)save(key,m.clock);
 save('clear'+place,true);
 m.newHigh=points(m)>highScore();
 if(m.newHigh)save('points'+place,points(m));
}
function runHud(m,mini){
 let x=mini?97:W-253,y=mini?160:47;
 pill(x,y,mini?158:142,42,'dark');word(m.run?formatTicks(runTotal(m.run.legs,'ticks')+round(m.clock*120)):duration(m.clock),x,y+1,21,'#fff8d7');
 const sx=mini?265:97,sy=mini?160:109;
 pill(sx,sy,152,40,'gold');word(m.run?'总分  '+overall(m):'练习  '+points(m),sx,sy+1,20,'#693112');
 if(m.run){
  const stageX=mini?(m.sky?545:414):W-93;
  pill(stageX,sy,mini?109:133,39,'green');word('第 '+(m.index+1)+' / 8 关',stageX,sy+1,17,'#fffbed')
 }
 if(m.sky){const fx=mini?416:251;pill(fx,sy,118,40,'dark');relic(0,fx-30,sy+16,37,34);word(m.fruit+' / 3',fx+19,sy+1,20)}
}
