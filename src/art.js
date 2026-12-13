let place=load('place',0);
const sites=['风车山谷','沉船寻宝','云上竹海','流金沙海','元宵灯夜','初雪山谷','蓝冰海湾','九霄仙境'];
function changeSite(d){setPlace((place+d+8)%8);sound('select');dirty=true}
function paint(fill,line,width=1){if(fill){c.fillStyle=fill;c.fill()}if(line){c.lineWidth=width;c.strokeStyle=line;c.stroke()}}
function grad(y,h,...colors){let g=c.createLinearGradient(0,y,0,y+h);colors.forEach((v,i)=>g.addColorStop(i/(colors.length-1),v));return g}
function rect(x,y,w,h,f){c.fillStyle=f;c.fillRect(x,y,w,h)}
function box(x,y,w,h,r,f,l,b){c.beginPath();c.roundRect(x,y,w,h,r);paint(f,l,b)}
function oval(x,y,w,h,f,l,b){c.beginPath();c.ellipse(x,y,w,h,0,0,TAU);paint(f,l,b)}
function path(v,fill,stroke,width,open=false){c.beginPath();for(let i=0;i<v.length;i+=2)c.lineTo(v[i],v[i+1]);if(!open)c.closePath();paint(fill,stroke,width)}
function line(v,col,w){path(v,0,col,w,true)}
function font(s,b=800){c.font=b+' '+s+'px "PingFang SC","Microsoft YaHei",system-ui,sans-serif';c.textBaseline='middle';c.textAlign='center'}
function word(a,x,y,s,f='#fff',outline,b=3,weight){font(s,weight);if(outline){c.strokeStyle=outline;c.lineWidth=b;c.strokeText(a,x,y)}c.fillStyle=f;c.fillText(a,x,y)}
function star(x,y,r,color='#fff9af',rot=0,n=4){
 let pts=[];for(let i=0;i<n*2;i++){let a=rot+PI*i/n,s=i%2?r*(n===4?.33:.54):r;pts.push(x+sin(a)*s,y-cos(a)*s)}
 path(pts,color)
}
function glow(x,y,r,col){let g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,col);g.addColorStop(1,col.slice(0,7)+'00');rect(x-r,y-r,r*2,r*2,g)}
function prop(i,x,y,w,h){const icy=(place===5||place===6)&&i>=5,atlas=place===7?'skyart':icy?'ice':'art';if(place===7&&i>=5)w=h*[1.28,.8,.8][i-5];
 if(icy){w=h*[1.28,1,.84][i-5]}
 let [l,u,r,d]=BOXES[atlas][i];c.drawImage(pics[atlas],l-1,u-1,r-l+2,d-u+2,x-w/2,y-h,w,h)}
function backdrop(progress=0,menu=false){
 if(place===1)return wreckBackdrop(progress,menu);
 const a=pics['sky'+place]||pics.bg;
 let h=max((menu?H*.87:720+offset),W/2.42), w=max(W,h*2.36);
 let bottom=menu?H*.87:offset+715;
 if(H>960){h=menu?H*.73:860+offset*.53;bottom=menu?H*.74:786+offset}
 if(menu&&place!==1){
  h=min(733,min(W/1.94,H*.778));
  w=max(W+5,min(h*2.4,W*1.054));
  bottom=max(h,H-(H>1040?298:211)+h*.14);
  if(W<970){h=min(815,H*.66);w=h*2.36;bottom=H-(H>1040?297:206)+77}
 }
 if(bottom<h)bottom=h;
 const y=bottom-h,px=(W-w)*(menu?.5+.024*sin(t*.24):clamp(progress,0,1));
 if(y>0)c.drawImage(a,0,0,a.width,2,px,0,w,y+1);
 c.drawImage(a,px,y,w,h);
 if(bottom<H){
   c.drawImage(a,0,a.height-4,a.width,4,px,bottom-1,w,H-bottom+2);
   let dark=['#193b3e','#017d8a','#307987','#8e401f','#120c42','#3970af','#206daa','#6354ae'][place];
   rect(0,bottom-1,W,H-bottom+2,grad(bottom-1,H-bottom+2,dark+'10',dark+'cb',dark))
 }
 if(!menu)rect(0,0,W,H,place===4?'#100c421a':'#ffffed16')
}
function drift(dx=0){
 if(place===1)return currents(dx);
 let petal=place===7;
 for(let i=0;i<(place>=5?75:24);i++){
  let x=((i*1723.61+t*(16+(i%6)*4)-dx*(.2+i%4*.11))%(W+150)+W+150)%(W+150)-70,y=((i*223+t*(11+i%5*4))%(H*.8+80))-36+12*sin(i+t),r=2+i%5;
  c.save();c.translate(x,y);c.rotate(i+t*.7);
  if(place===5||place===6){oval(0,0,r*.6,r*.6,"#ffffffdf")}else if(place===4){glow(0,0,r*2,'#ffba3888');oval(0,0,r*.42,r*.42,'#fff3a9')}
  else if(i%3===1)star(0,0,r,'#fffcd6cc');
  else oval(0,0,r*.54,r,petal?'#ffc1c7ce':place===3?'#ffdd84ad':'#fffec694');
  c.restore()
 }
}
function turf(x,y,w,depth,small=false){
 const ice=place>=5&&place<7,height=small?76:188,scale=height/235,top=y-67*scale,edge=small?19:47;
 if(depth>height*.67&&place!==7){
  rect(x+6,y+height*.48,w-12,depth-height*.48,grad(y+height*.48,depth-height*.48,...(ice?['#459ede','#286998','#04345b']:['#93461d','#642710','#4a2214'])));
 }
 const total=w-2*edge,tiles=max(1,round(total/(1330*scale))),tw=total/tiles;
 const blit=(l,n,left,wid)=>c.drawImage(place===7?pics.skyart:ice?pics.ice:pics.art,l,16,n,237,left,top,wid,height);
 blit(14,65,x,edge+.5);
 for(let i=0;i<tiles;i++)blit(79,round(min(1377,tw/scale)),x+edge+i*tw,tw+.7);
 blit(1456,65,x+w-edge,edge)
}
function family(id,look,x,y,h,flip=false){
 const key='family'+look,[a,b,r,d]=BOXES[key][id],s=h/(d-b);
 c.save();c.translate(x,y);c.scale(flip?-s:s,s);c.translate(-(a+r)/2,-d);
 // Atlas gutters track the free space between each pair of silhouettes.
 const [left,right]=BOXES['gap'+look];
 const reverse=v=>{let o=[];for(let i=v.length-2;i>=0;i-=2)o.push(v[i],v[i+1]);return o};
 let contour=id===0?[0,0,...left,0,1030]:id===1?[...left,...reverse(right)]:[...right,1540,1030,1540,0];
 path(contour);c.clip();c.drawImage(pics[key],a-2,b-2,r-a+4,d-b+4,a-2,b-2,r-a+4,d-b+4);c.restore()
}
function pose(id,look,state,x,y,h,face){
 const poseRow=[1,3,0,3][look],key=(look>=2?'cn':'')+state;
 const b=BOXES[key]?.[poseRow*3+id];
 if(!b||state==='idle'){family(id,look,x,y,h,(face<0)!==(id===2));return}
 let [l,u,r,d]=b, ww=h*(r-l)/(d-u);
 c.save();c.translate(x,y);c.scale(face,1);
 c.drawImage(pics[key],l,u,r-l,d-u,-ww/2,-h,ww,h);c.restore()
}
function coin(x,y,size,spin=true){
 let v=spin?.26+.74*abs(cos(t*3.4+x*.004)):1;
 if(spin){glow(x,y,size*.86,'#ffce2870');oval(x+1,y+1,size*v/2,size/2,'#b36313','#fff2a5',1.8)}
 prop(2,x,y+size/2,size*v,size);
 if(spin&&sin(t*3+x*.03)>.58)star(x-size*v*.22,y-size*.28,6,'#fff')
}
function pill(x,y,w,h,kind='white',hot=false){
 let palette={white:['#fffefa','#ffefc9','#c97932','#7b431f','#fff'],green:['#38cdae','#07867d','#065657','#084d4e','#90ebcb'],gold:['#ffe969','#ffa30f','#d4620f','#893709','#fff9b1'],dark:['#22515ee6','#113e4aec','#092b39','#092b39','#6ca7a6']}[kind];
 const [a,b,d,e,f]=palette;
 c.save();c.translate(x,y-(hot?3:0));c.shadowColor='#35201240';c.shadowBlur=8;c.shadowOffsetY=4;
 box(-w/2,-h/2+4,w,h,h*.43,d,e,2.6);c.shadowColor='transparent';
 box(-w/2,-h/2,w,h,h*.43,grad(-h/2,h,a,b),e,2.6);
 box(-w/2+3,-h/2+3,w-6,h-7,h*.4,0,f,2);
 c.restore()
}
function arrow(x,y,size,flip=false,col='#fff'){let a=flip?-size:size;line([x-a*.35,y-size*.72,x+a*.38,y,x-a*.35,y+size*.72],col,size*.41)}
function circleBtn(key,label,x,y,fn,list,r=24){
 const hit=hover===key;list.push([key,label,x-r-3,y-r-3,r*2+6,r*2+6,fn]);
 c.save();c.translate(x,y-(hit?2:0));c.scale(r/24,r/24);
 oval(0,3,23,23,'#075772');oval(0,0,23,23,grad(-23,48,'#40c9d4','#057998'),'#fffbe2',3);
 const a='#fffceb';
 if(key==='sound'){
 path([-13,-5,-8,-5,0,-12,0,12,-8,5,-13,5],a);
 if(muted){line([5,-5,14,5],a,3);line([5,5,14,-5],a,3)}
 else for(let k of [7,13]){c.beginPath();c.arc(-.5,0,k,-.77,.77);paint(0,a,3)}
 }else if(key==='pause'){for(let k of [-6,6])box(k-3,-10,6,20,2,a)}
 else if(key==='help')word('?',0,.3,29,a);
 else if(key==='prev'||key==='next')arrow(0,0,12,key==='prev',a);
 else if(key==='exit'){line([-7,-7,7,7],a,4);line([7,-7,-7,7],a,4)}
 c.restore()
}
function action(list,key,label,x,y,w,h,fn,main=true){
 const hot=hover===key;pill(x,y,w,h,main?'gold':'white',hot);
 let cy=y+(hot?-2:1),s=h*.435;
 if(main){let l=x-label.length*s*.5-18;path([l-6,cy-10,l-6,cy+10,l+10,cy],'#843008','#843008',3)}
 if(key==='map')arrow(x-w/2+25,cy,11,true,'#723b17');
 word(label,x+(main?14:key==='map'?10:0),cy,s,main?'#792b0f':'#624024');
 list.push([key,label,x-w/2,y-h/2,w,h+5,fn])
}
