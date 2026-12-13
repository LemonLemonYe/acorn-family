// A ranked leg owns only its own points. Only a win can pass a frozen
// snapshot to the next world. Practice and retries never inherit one.
const runTotal=(legs,key)=>legs.reduce((n,part)=>n+part[key],0);
function lap(m){
 return {index:m.index,hero,coins:m.count,eggs:[...m.discovered],score:points(m),ticks:round(m.clock*120)}
}
function isOrdered(legs){
 return legs.length<=8&&legs.every((r,i)=>r.index===i&&Number.isInteger(r.ticks)&&r.ticks>0&&r.score===r.coins*coinValue+r.eggs.length*eggValue)
}
function carryRun(m){
 const r=m?.run;
 if(!r||m.index!==place||m.index!==r.legs.length||!m.p.ground||m.p.x<m.goal||!m.cleared||mode!=='win'||place===7)return null;
 const legs=[...r.legs,lap(m)];
 if(!isOrdered(legs))return null;
 return {...r,legs}
}
function overall(m){return (m.run?runTotal(m.run.legs,'score'):0)+points(m)}
function elapsedTotal(m){return ((m.run?runTotal(m.run.legs,'ticks'):0)+round(m.clock*120))/120}
// Each player keeps their best single journey. Ties compare cleared legs,
// then active play time (ticks exclude pauses, menus and celebrations).
function compareRun(a,b){
 return b.score-a.score||b.clears-a.clears||a.ticks-b.ticks||a.at-b.at
}
function playerName(value){
 return Array.from(String(value||'').normalize('NFC').replace(/[\u0000-\u001f\u007f-\u009f\u202a-\u202e\u2066-\u2069]/g,'').trim().replace(/\s+/g,' ')).slice(0,12).join('')
}
function topRuns(all){
 const seen=new Set();
 return all.slice().sort(compareRun).filter(r=>{
  const key=r.name.toLowerCase();
  if(seen.has(key))return false;
  seen.add(key);return true
 }).slice(0,10)
}
function makeEntry(m,success){
 const r=m.run,legs=[...r.legs,lap(m)];
 if(m.index!==place||m.index!==r.legs.length||!isOrdered(legs))return null;
 return {name:r.name,legs,score:runTotal(legs,'score'),ticks:runTotal(legs,'ticks'),clears:legs.length-(success?0:1),at:Date.now()}
}
const boardKey='journeys_v1';
let volatileScores=null;
function loadRanks(){
 let all=volatileScores||load(boardKey,[]);
 if(!Array.isArray(all))return [];
 return topRuns(all.filter(r=>r&&typeof r.name==='string'&&playerName(r.name)&&Array.isArray(r.legs)&&r.legs.length>0&&r.legs.every(a=>a&&Number.isInteger(a.coins)&&a.coins>=0&&Array.isArray(a.eggs))&&isOrdered(r.legs)&&r.score>=0&&r.score===runTotal(r.legs,'score')&&r.ticks===runTotal(r.legs,'ticks')&&Number.isInteger(r.clears)&&[r.legs.length,r.legs.length-1].includes(r.clears)))
}
function finishRun(m,success){
 if(!m.run||m.verdict)return;
 const result=makeEntry(m,success);
 if(!result)return;
 const verdict=m.verdict={result,rank:0,updated:false};

 const prev=loadRanks(),top=topRuns([...prev,result]);
 const rank=top.indexOf(result);
 if(rank>=0){
  verdict.updated=true;verdict.rank=rank+1;
  try{localStorage.setItem(bucket(boardKey),JSON.stringify(top));volatileScores=null}
  catch{volatileScores=top}
  verdict.text='总分榜第 '+(rank+1)+' 名'
 }else{
  const best=prev.findIndex(a=>a.name.toLowerCase()===result.name.toLowerCase());
  verdict.text=best<0?'未入前十':'个人最佳第 '+(best+1)+' 名'
 }
}
function beginRanked(nick){
 const name=playerName(nick)||names[hero];
 save('nickname',name);setPlace(0);
 start({name,legs:[],flags:[]})
}
