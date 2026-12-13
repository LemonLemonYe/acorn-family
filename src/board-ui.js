const trophy='<svg class="cup" viewBox="0 0 56 56" aria-hidden="true"><g stroke="#8c470c" stroke-width="2.6" stroke-linejoin="round"><path fill="#ffcf39" fill-rule="evenodd" d="M13 10H2Q1 29 19 32L18 26Q9 24 8 16H15ZM43 10H54Q55 29 37 32L38 26Q47 24 48 16H41Z"/><path fill="#ffb31a" d="M23 31H33V41L40 45V48H16V45L23 41Z"/><path fill="#ffda3d" d="M11 7H45C45 25 39 36 28 36S11 25 11 7Z"/><rect x="9" y="3" width="38" height="7" rx="3" fill="#ffe87a"/><rect x="12" y="45" width="32" height="8" rx="3" fill="#c17330"/></g><path fill="#fff19a" d="M14 12H19Q18 29 29 33Q16 32 14 12Z"/><path fill="#fffce4" stroke="#dd7607" stroke-width="1.4" d="M28 12L31 18L38 19L33 24L34 30L28 27L22 30L23 24L18 19L25 18Z"/><rect x="20" y="47" height="4" width="16" rx="1" fill="#ffe075"/></svg>';
function boardArt(el){
 const old=c;
 try{
  c=el.getContext('2d',{willReadFrequently:true});c.lineJoin=c.lineCap='round';
  for(let i of [0,2,1]){
   const x=300+(i-1)*169;oval(x,294,86,13,'#81552f44');
   family(i,outfit,x,292,i===1?209:280)
  }
  for(let [x,y,r] of [[21,121,13],[216,41,18],[302,37,23],[392,45,15],[560,85,16],[576,180,8]])star(x,y,r,'#ffb110',x,5)
 }finally{c=old}
}
function boardHeader(title,exit){
 return '<header class="boardHead"><h1 class="mapTitle scoreTitle">'+trophy+title+'</h1><button class="loz" id="closeBoard">'+exit+'</button></header>'
}
function formatTicks(ticks){
 const cs=round(ticks*100/120);
 return floor(cs/6000)+':'+('0'+floor(cs/100)%60).slice(-2)+'.'+('0'+cs%100).slice(-2)
}
function scoreRow(r,i,latest){
 const el=document.createElement('details');
 if(latest)el.className='latest';
 const step=r.clears===8?'八关全通':r.legs.length>r.clears?'到达第 '+r.legs.length+' 关':'通过第 '+r.clears+' 关';
 el.innerHTML='<summary class="rankline"><span class="num medal'+(i+1)+'">'+(i+1)+'</span><span><strong></strong><small>'+step+'</small></span><b>'+r.score+'</b><time>'+formatTicks(r.ticks)+'</time><i></i></summary><div class="lapGrid">'+r.legs.map(s=>'<div>'+('0'+(s.index+1))+' · '+sites[s.index]+'<b>'+s.score+' 分</b>'+s.coins+' 金币 · '+s.eggs.length+' 彩蛋<br>'+formatTicks(s.ticks)+'</div>').join('')+'</div>';
 el.querySelector('strong').textContent=r.name;return el
}
function showBoard(latest=null){
 backPage='map';
 const ranks=loadRanks();
 const info=volatileScores?'浏览器无法保存，成绩仅在本页有效':'本机 Top 10';
 const results=ranks.length?'<div class="ranking"><div class="rankline ranklabels"><span>名次</span><span>玩家 / 进度</span><span>总分</span><span>总用时</span></div></div>':'<div class="emptyBoard"><canvas class="boardArt" width="600" height="320"></canvas><h2>第一名，等你来拿！</h2><p>从风车山谷出发，连续闯关，累积金币和彩蛋分。</p></div>';
 showSheet('guide','<div class="board">'+boardHeader('闯关总分榜','关卡地图')+'<article class="boardBox"><div class="preamble"><span class="region">'+info+'</span>同一昵称只留最佳成绩，同分时通关更多、用时更短者优先。</div>'+results+
 '<p class="boardNote">从第 1 关连续挑战，耗尽爱心也计分。选关练习和中途退出不上榜。</p><div class="boardFoot"><button class="loz rankButton" id="challenge">'+trophy+'从第 1 关挑战</button></div></article></div>',true);
 if(ranks.length){
  const list=panel.querySelector('.ranking');
  ranks.forEach((r,i)=>list.append(scoreRow(r,i,latest?.updated&&r.at===latest.result.at&&r.name===latest.result.name)))
 }else boardArt(panel.querySelector('.boardArt'));
 document.getElementById('closeBoard').onclick=openMap;
 document.getElementById('challenge').onclick=()=>chooseStage(0)
}
function startFromMenu(){
 if(place!==0)return start();
 backPage='menu';
 showSheet('guide','<div class="board rankSetup">'+boardHeader('连续闯关','返回选人')+'<article><form id="journey"><label class="nameField">上榜昵称<input id="nick" maxlength="12" type="text" inputmode="text" enterkeyhint="go" autocomplete="off"></label><p class="boardNote">从风车山谷开始，每关有三颗心。通关后点「进入下一关」，金币和彩蛋分会一直累加。</p><p class="boardNote">通关八关或耗尽爱心后自动结算。中途退出不计入本机总分榜。</p><div class="boardFoot"><button type="submit" class="loz rankButton" id="enterRun">'+trophy+'开始第 1 关</button><button type="button" class="loz" id="practice">只练本关</button></div></form></article></div>',false);
 const nick=document.getElementById('nick');
 nick.placeholder='留空使用「'+names[hero]+'」';nick.value=playerName(load('nickname',''));
 document.getElementById('journey').onsubmit=e=>{e.preventDefault();wake();beginRanked(nick.value)};
 document.getElementById('practice').onclick=()=>start();
 document.getElementById('closeBoard').onclick=enterMenu
}
function confirmLeaving(){
 const prev=mode;
 backPage='resume';
 const resume=()=>{closeAtlas();state(prev)};
 showSheet('guide','<div class="board rankSetup">'+boardHeader('结束挑战','继续挑战')+'<article><h2>要放弃本次挑战吗？</h2><p class="boardNote">当前累计 '+overall(world)+' 分。回到地图后本次分数不会上榜，已保存的纪录不受影响。</p><div class="boardFoot"><button id="continueRun" class="loz uiGreen">继续挑战</button><button id="leaveRun" class="loz">放弃并返回地图</button></div></article></div>');
 document.getElementById('continueRun').onclick=document.getElementById('closeBoard').onclick=resume;
 document.getElementById('leaveRun').onclick=openMap
}
function runOverlay(m,list,cx,cy){
 const won=mode==='win',done=!!m.verdict;
 const sh=m.nextHero??hero;
 const secs=formatTicks(runTotal(m.run.legs,'ticks')+round(m.clock*120));
 const small=done?m.verdict.text:'第 '+(place+1)+' / 8 关';
 family(sh,outfit,cx-139,cy-73,115);
 word(m.run.name,cx+48,cy-161,Math.min(21,257/m.run.name.length),'#85511f');
 word('总分  '+overall(m),cx+48,cy-120,32,'#00756c');
 word(done&&mode==='lost'?'第 '+(place+1)+' 关  ·  '+small:small,cx+48,cy-85,19,'#a45211');
 box(cx-218,cy-56,436,117,20,'#ffebba','#e7b45d',2);
 word('此前 '+runTotal(m.run.legs,'score')+' 分     本关 +'+points(m)+' 分',cx,cy-28,18,'#693213');
 line([cx-189,cy-5,cx+189,cy-5],'#efc57b',2);
 word('金币  '+m.count+' × 10',cx-101,cy+12,16,'#80551c');
 word('彩蛋  '+m.discovered.size+' × 500',cx+101,cy+12,16,'#80551c');
 word('+'+m.count*10,cx-101,cy+39,22,'#aa510c');
 word('+'+m.discovered.size*500,cx+101,cy+39,22,'#087869');
 word('本关 '+formatTicks(round(m.clock*120))+'    总用时 '+secs,cx,cy+87,19,'#6d3519');
 word(done?(m.verdict.updated?(volatileScores?'成绩仅在本页有效':'已记录到本机总分榜'):'本机只保留每人最高的一次'):won?'下一关 · '+sites[place+1]:'暂停期间不计时',cx,cy+114,17,'#8c5529');
 if(mode==='pause')pauseActions(list,cx,cy);else action(list,'again',done?'查看总分榜':won?'进入下一关':'继续冒险',cx,cy+163,312,55,primaryOutcome);
 action(list,'home','返回地图',cx+98,cy+222,170,44,done?openMap:confirmLeaving,false);
 if(done)action(list,'retry','从第 1 关再来',cx-98,cy+222,187,44,()=>chooseStage(0),false);
 else if(won)action(list,'relay','换人 · '+names[sh],cx-98,cy+222,177,44,()=>{m.nextHero=(sh+1)%3;dirty=true;sound('select')},false);
 else word('连续闯关',cx-98,cy+222,19,'#895020')
}
