const fs=require('fs'), {PNG}=require('pngjs');
function group(path,threshold=100,contours=false){
 const {width:w,height:h,data}=PNG.sync.read(fs.readFileSync(path)); const q=new Int32Array(w*h);let boxes=[],spans=[];
 for(let j=0;j<h*w;j++){
 if(data[j*4+3]<threshold) continue;
 let tail=1,head=0,x1=w,x2=0,y1=h,y2=0; q[0]=j;data[j*4+3]=0;
 while(head<tail){
 const i=q[head++],x=i%w,y=Math.floor(i/w);
 x1=Math.min(x1,x);x2=Math.max(x2,x);y1=Math.min(y1,y);y2=Math.max(y2,y);
 for(let k of [i+1,i-1,i+w,i-w]){
 if(data[k*4+3]>=threshold){data[k*4+3]=0;q[tail++]=k}
 }}
 if(contours&&tail>75000){
  const low=Array(h).fill(w),high=Array(h).fill(-1);
  for(let k=0;k<tail;k++){let x=q[k]%w,y=Math.floor(q[k]/w);low[y]=Math.min(low[y],x);high[y]=Math.max(high[y],x)}
  spans.push({x1,low,high});
 }
 if(tail>=150)boxes.push([x1,y1,x2+1,y2+1,tail])
 }
 spans.sort((a,b)=>a.x1-b.x1);
 let splits=[];
 if(spans.length===3)for(let i of [0,1]){
  let pts=[];for(let y=0;y<=h;y+=8){
   let start=Math.max(...spans[i].high.slice(Math.max(0,y-12),y+13));
   let end=Math.min(...spans[i+1].low.slice(Math.max(0,y-12),y+13));
   if(start>=end)console.warn('TIGHT',path,start,end,y);
   pts.push(Math.floor((start+end)/2),y)
  }splits.push(pts)
 }
 return {w,h,splits,boxes:boxes.sort((a,b)=>b[4]-a[4])}
}
module.exports=group;
if(require.main===module)for (const path of process.argv.slice(2)){let {w,h,boxes}=group(path);console.log(path,w,h,JSON.stringify(boxes.slice(0,26)))}
