const panel=document.getElementById('atlas');
const lines=['跨过小溪，踩亮太阳','绕过断桅，潜入船舱','搭升降竹筏登高崖','限时穿越下沉沙台','躲过飞怪，按序踩灯','赶在雪桥断裂前连跳','滑上浮冰，刹停解锁','解日月星谜，莲花登天'];
let mapScroll=0,albumScroll=0;
function saveMapPosition(){if(mode==='map')mapScroll=panel.scrollTop}
function installPageHeader(){
 // Only the content below the back button scrolls. The game keeps its own gestures.
 const wrap=panel.firstElementChild,head=wrap.querySelector('header');
 const back=head.querySelector('button'),label=head.querySelector('h1');
 back.classList.add('goBack');
 if(back.id==='closeSheet')back.onclick=dismissAtlas;
 if(back.textContent==='关卡地图')back.textContent='返回地图';
 if(back.id==='toBook')back.textContent='返回彩蛋册';
 head.replaceChildren(back,label);head.className='sheetHead';
 const shell=document.createElement('div'),pane=document.createElement('div');
 shell.className='subPage';pane.className='scrollPane';pane.tabIndex=0;
 pane.setAttribute('aria-label',label.textContent);
 shell.append(head,pane);pane.append(wrap);panel.append(shell)
}
let previewing=false,backPage='map';
function closeAtlas(){panel.hidden=true;panel.innerHTML='';nav.hidden=false}
function showSheet(name,html,reading=false){
 saveMapPosition();state(name);buttons([]);nav.hidden=true;panel.hidden=false;
 panel.style.setProperty('--wall','url("'+IMGS.bg+'")');
 panel.innerHTML='<div class="wrap'+(reading?' reading':'')+'">'+html+'</div>';
 if(name==='guide')installPageHeader();
 panel.scrollTop=name==='map'?mapScroll:0
}
function openMap(){
 let total=sites.filter((_,i)=>load('clear'+i,false)).length;
 const cards=sites.map((s,i)=>{
 const dt=load('elapsed'+i,0),hi=load('points'+i,0),rank=Math.floor(i/2);
 return '<button class="tile" data-stage="'+i+'" aria-label="第'+(i+1)+'关 '+s+'，难度 '+(i+1)+' 级"><div class="art"><img alt="" id="image'+i+'"><b class="n">0'+(i+1)+'</b>'+(dt?'<b class="done">✓ '+duration(dt)+'</b>'+(hi?'<b class="high">最高 '+hi+' 分</b>':''):'')+'</div><div class="caption"><strong>'+s+'<em data-r="'+rank+'">难度<i style="--n:'+((i+1)*12.5)+'%"></i></em></strong><span>'+lines[i]+'</span></div></button>'
 }).join('');
 showSheet('map','<header><h1 class="mapTitle"><b>橡果</b>一家<small>云游八境</small></h1><button class="loz" id="adjustControls">按键设置</button><div class="cluster mapTools"><span class="loz counter">已通关 '+total+' / 8</span><button class="loz rankButton" id="leaderboard">'+trophy+'总分榜</button><button class="loz" id="hints">彩蛋册  '+found.size+' / '+entries.length+'</button></div></header><div class="tiles">'+cards+'</div><div class="bottom"><span>从第 1 关连续挑战总分榜，其他关卡可单独练习</span></div>');
 panel.querySelectorAll('[data-stage]').forEach((b,i)=>{b.querySelector('img').src=IMGS['sky'+i]||IMGS.bg;b.onclick=()=>chooseStage(i)});
 document.getElementById('adjustControls').onclick=openTuning;
 document.getElementById('leaderboard').onclick=()=>showBoard();
 document.getElementById('hints').onclick=showHints
}
function chooseStage(i){saveMapPosition();wake();setPlace(i);sound('select');enterMenu()}
function dismissAtlas(){
 if(panel.querySelector('#continueRun'))return document.getElementById('continueRun').click();
 if(panel.querySelector('#memory'))return renderBook();
 if(mode==='map')enterMenu();
 else if(backPage==='map')openMap();
 else enterMenu()
}
function guideHead(title){
 return '<header><h1 class="mapTitle">'+title+'</h1><div class="cluster"><button class="loz" id="closeSheet">'+(backPage==='map'?'关卡地图':'返回选人')+'</button></div></header>'
}
function showHints(){
 albumScroll=0;backPage=mode;renderBook()
}
function renderBook(){
 const completed=found.size;
 const ordered=entries.slice();
 if(backPage==='menu')ordered.sort((a,b)=>(b.stage===place)-(a.stage===place));
 const rows=ordered.map(e=>{
  const done=found.has(e.id),familyPage=e.id===9;
  const tag=familyPage?'全家挑战':'0'+(e.stage+1)+' · '+sites[e.stage];
  const progress=familyPage?'<div class="signers">'+names.map((v,i)=>'<b class="'+(signers.has(i)?'lit':'')+'">'+(signers.has(i)?'✓ ':'')+v+'</b>').join('')+'</div>':'';
  return '<details class="stamp '+(done?'unlocked':'')+'" data-entry="'+e.id+'"><summary><canvas class="badge" width="140" height="140"></canvas><span class="entryName"><small>'+tag+'</small>'+e.name+'</span><span class="stampPoints">'+(done?'✓ 已发现':'+500 分')+'</span></summary><div class="unfold"><p>'+e.clue+'</p>'+progress+'<details><summary>查看触发方式</summary><p>'+e.how+'</p></details>'+(familyPage?(done?'<button class="loz photo" data-photo>拍全家福</button>':''):'<button class="loz enter" data-visit="'+e.stage+'">前往'+sites[e.stage]+'</button>')+'</div></details>'
 }).join('');
 showSheet('guide',guideHead('彩蛋册')+'<article class="book"><div class="bookTop"><strong>已发现 '+completed+' / '+entries.length+'</strong><span>每个彩蛋额外加 500 分，同一局只算一次。</span>'+(found.has(9)?'<button data-photo class="loz photo">拍全家福</button>':'')+'</div><div class="bookGrid">'+rows+'</div></article>',true);
 const pane=panel.querySelector('.scrollPane');pane.scrollTop=albumScroll;
 panel.querySelectorAll('[data-entry]').forEach(el=>{
  const id=Number(el.dataset.entry);
  drawBadge(el.querySelector('canvas'),id);
  el.addEventListener('toggle',e=>{
   if(!el.open||e.target!==el)return;
   for(const other of panel.querySelectorAll('.stamp[open]'))if(other!==el)other.open=false;
   requestAnimationFrame(()=>{
    if(!el.open||!el.isConnected)return;
    const r=el.getBoundingClientRect(),view=pane.getBoundingClientRect();
    if(r.top<view.top+3||r.height>view.height-6)pane.scrollTop+=r.top-view.top-5;
    else if(r.bottom>view.bottom-4)pane.scrollTop+=r.bottom-view.bottom+7
   })
  })
 });
 panel.querySelectorAll('[data-visit]').forEach(btn=>btn.onclick=()=>chooseStage(Number(btn.dataset.visit)));
 panel.querySelectorAll('[data-photo]').forEach(btn=>btn.onclick=()=>photoBooth());
}
function drawBadge(el,id){
 const old=c;
 try{
  c=el.getContext('2d',{willReadFrequently:true});c.scale(2,2);c.translate(35,35);c.lineJoin=c.lineCap='round';c.textAlign='center';c.textBaseline='middle';
  oval(0,1,33,33,'#99531d');
  oval(0,0,32,32,grad(-32,64,'#fff6c0','#f9b72c'),'#d37b27',1.5);
  let color=['#1f77ae','#5767bc','#cf7593','#2082ab','#118980','#c25b25','#40348f','#348bc2','#365382','#11836f'][id];
  oval(0,0,27,27,grad(-27,54,color,'#173754'),'#fff7b4',1.7);
  if(id===0){oval(0,0,20,20,'#ffee6922','#fff793',2);star(0,0,17,'#ffda48',0,5)}
  if(id===1)relic(1,0,21,32,44);
  if(id===2)relic(0,0,18,44,40);
  if(id===3)wreckSprite(8,0,0,41);
  if(id===4)trinket('bell',0,-3,.71);
  if(id===5)trinket('sand',0,0,.8);
  if(id===6){for(let i=0;i<12;i++){c.rotate(PI/6);line([0,-7,0,-16],i%2?'#ffc835':'#ff87b0',2);oval(0,-20,1.7,1.7,'#fff2b4')}star(0,0,7,'#ffffad')}
  if(id===7)snowy(0,22,.437);
  if(id===8){for(let i=0;i<3;i++){c.beginPath();c.moveTo(-20,1+i*6);c.bezierCurveTo(-5,-24+i*4,10,9+i*6,21,-12+i*6);paint(null,['#92fff4','#57fdb3','#f398ff'][i],3)}star(0,-16,5)}
  if(id===9){for(let j of [0,2,1])family(j,2,(j-1)*14,15,j===1?21:29)}
  star(-19,-16,4.5,'#fffdda');star(19,13,3.5,'#ffffda')
 }finally{c=old}
}
function photoBooth(){
 albumScroll=panel.querySelector('.scrollPane').scrollTop;
 let sceneId=place,suit=outfit;
 showSheet('guide','<header><h1 class="mapTitle">旅行合影</h1><button class="loz" id="toBook">彩蛋册</button></header><article class="booth"><canvas id="memory" width="1280" height="720"></canvas><div class="photoBar"><button class="loz" id="photoScene"></button><button class="loz" id="photoSuit"></button><button class="loz uiGreen" id="savePic">保存照片</button></div></article>',true);
 const el=panel.querySelector('#memory'),sc=panel.querySelector('#photoScene'),su=panel.querySelector('#photoSuit');
 function paintPhoto(){
  sc.textContent='换景 · '+sites[sceneId];su.textContent='换装 · '+looks[suit];
  const old={c,W,H,offset,place};
  try{
   c=el.getContext('2d',{willReadFrequently:true});W=1280;H=720;offset=0;place=sceneId;
   c.lineJoin=c.lineCap='round';c.textAlign='center';c.textBaseline='middle';
   backdrop(.5,place===1);
   if(place===4){rect(0,619,1280,103,'#602320');for(let i=0;i<3;i++)landmark('roof',i*441-12,622,448,124)}
   else if(place===3){rect(0,630,1280,102,'#c27944');for(let i=0;i<3;i++)landmark('sand',i*439-12,622,445,115)}
   else if(place===1){currents(0);wreckSprite(0,107,433,245);wreckSprite(6,1112,530,187);wreckSprite(7,175,339,132)}
   else turf(-20,622,1320,195);
   for(let i of [0,2,1]){const x=640+(i-1)*217;oval(x,626,107,15,'#3027384d');family(i,suit,x,626,i===1?274:389)}
   for(let j=0;j<25;j++){
    let x=58+(j*137)%1160,y=80+(j*113)%486;if(x>256&&x<1015&&y>205||y<146&&x<388)continue;
    star(x,y,5+j%7,'#fff99c',j*.7)
   }
   box(16,16,1248,688,24,null,'#fff7d5',10);box(27,27,1226,666,17,null,'#d29138',2.7);
   pill(178,90,230,58,'green');word(sites[sceneId],178,91,32,'#fff8cd');
   for(let x of [54,1226]){star(x,54,15,'#fff1ae');star(x,666,15,'#fff1ae')}
   pill(640,661,388,48,'white');word('橡果一家  ·  云游八境',640,662,26,'#894416')
  }finally{c=old.c;W=old.W;H=old.H;offset=old.offset;place=old.place}
 }
 sc.onclick=()=>{sceneId=(sceneId+1)%sites.length;paintPhoto()};
 su.onclick=()=>{suit=(suit+1)%looks.length;paintPhoto()};
 panel.querySelector('#savePic').onclick=()=>{let a=document.createElement('a');a.href=el.toDataURL('image/png');a.download='橡果一家-'+sites[sceneId]+'-'+looks[suit]+'.png';a.click()};
 panel.querySelector('#toBook').onclick=renderBook;paintPhoto()
}
function showScoring(){
 backPage='menu';
 const hint=['长按跳得更远。','按住上浮，松开下潜。','留意竹筏的升降。','沙台会下沉，别停太久。','留意灯上的图案。','雪桥会断，准备连跳。','冰面很滑，提前松手。','留意云上的线索。'][place];
 showSheet('guide',guideHead('得分提示')+
  '<article class="scoreCard"><div class="placeHint"><img alt=""><div><b>0'+(place+1)+' · '+sites[place]+'</b><p>'+hint+'</p></div></div>'+
  '<div class="prizes"><div><canvas width="140" height="140" aria-hidden="true"></canvas><span>每枚金币<strong>+'+coinValue+' 分</strong></span></div>'+
  '<div><canvas width="140" height="140" aria-hidden="true"></canvas><span>每个彩蛋<strong>+'+eggValue+' 分</strong></span></div></div>'+
  '<p class="scoreNote">同一个彩蛋，每局只加一次分。</p></article>',true);
 panel.querySelector('.placeHint img').src=IMGS['sky'+place]||IMGS.bg;
 const [money,gift]=panel.querySelectorAll('.prizes canvas'),prev=c;
 try{
  c=money.getContext('2d',{willReadFrequently:true});coin(70,70,126,false);
  c=gift.getContext('2d',{willReadFrequently:true});c.lineCap=c.lineJoin='round';
  oval(70,70,61,61,grad(9,122,'#2bd4b1','#046879'),'#06495d',5);
  oval(70,70,54,54,null,'#91fce9',3);word('?',70,73,83,'#fffadd',null,0,800);
  star(23,28,15,'#ffd737');star(116,93,10,'#fff8ac')
 }finally{c=prev}
}
function primaryOutcome(){
 if(mode==='pause')return pause();
 if(!['lost','win'].includes(mode))return;
 if(world.run){
  if(world.verdict)return showBoard(world.verdict);
  const next=carryRun(world);
  if(!next)return;
  if(world.nextHero!=null)select(world.nextHero);
  setPlace(place+1);return start(next)
 }
 if(mode==='win'&&place===7)return openMap();
 if(mode==='win')setPlace(place+1);
 start()
}
