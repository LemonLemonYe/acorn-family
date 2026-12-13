let tuning=null;
function pauseActions(list,cx,cy){
 action(list,'again','继续冒险',cx-88,cy+163,239,54,primaryOutcome);
 action(list,'settings','按键设置',cx+129,cy+163,166,54,openTuning,false)
}
function openTuning(){
 if(mode!=='pause'&&mode!=='map')return;
 saveMapPosition();const previous=mode;
 closeAtlas();state('tuning');buttons([]);nav.hidden=true;
 const sample=previous==='pause'?world:level();
 const el=document.createElement('section');
 tuning={previous,sample,el};
 el.id='preferences';
 el.setAttribute('role','dialog');el.setAttribute('aria-labelledby','settingsTitle');el.setAttribute('aria-modal','true');
 const slider=(k,title,low,high,forWho)=>'<label class="slideRow"><span>'+title+'</span><input aria-label="'+forWho+title+'" type="range" min="'+low+'" max="'+high+'" step="5" id="'+k+'"><output for="'+k+'"></output></label>';
 const group=(k,title)=>'<div class="padGroup"><h3>'+title+'</h3>'+slider(k+'Scale','大小',60,140,title)+slider(k+'Clear','透明度',0,95,title)+'</div>';
 el.innerHTML='<div class="tuneCard"><header><button id="savePads">返回</button><h2 id="settingsTitle">按键设置</h2><button id="restorePads">恢复默认</button></header>'+
 '<div class="tuneGroups">'+group('stick','左侧摇杆')+group('jump','跳跃 / 上浮')+'</div>'+
 '<p>同向推满 1 秒自动冲刺，松手、轻推或转向即可结束。</p></div>';
 document.body.appendChild(el);
 const sliders=Array.from(el.querySelectorAll('input'));
 function sync(){
  for(let control of sliders){
   const n=prefs[control.id];
   control.value=n;
   control.nextElementSibling.textContent=n+'%';
   control.style.setProperty('--level',((n-Number(control.min))/(Number(control.max)-Number(control.min))*100)+'%');
   control.setAttribute('aria-valuetext',n+'%')
  }
  dirty=true
 }
 sync();
 for(const input of sliders)input.oninput=()=>{
  prefs[input.id]=Number(input.value);sync();save(prefKey,prefs)
 };
 el.querySelector('#restorePads').onclick=()=>{Object.assign(prefs,defaults);save(prefKey,prefs);sync()};
 el.querySelector('#savePads').onclick=closeTuning;
 drawTuning()
}
function drawTuning(){
 if(!tuning)return;
 const {sample,previous}=tuning;
 const oldWorld=world,oldPreview=previewing;
 try{
  previewing=true;world=sample;
  if(previous==='map')sample.cam=H<1040?-167:0;
  c.lineJoin=c.lineCap='round';
  scene();
  touchDeck(sample,[]);
  dirty=false
 }finally{world=oldWorld;previewing=oldPreview}
}
function closeTuning(){
 if(!tuning)return;
 const {previous,el}=tuning;tuning=null;el.remove();
 nav.hidden=false;
 if(previous==='map')openMap();
 else state('pause')
}
