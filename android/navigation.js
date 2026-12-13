window.acornSuspend=()=>{
 keys.clear();touches.clear();
 if(mode==='play')pause();
 if(ac&&ac.state==='running')ac.suspend().catch(()=>{});
};
window.acornBack=()=>{
 if(mode==='tuning')closeTuning();
 else if(mode==='play'||mode==='pause'){wake();pause()}
 else if(mode==='menu')openMap();
 else if(mode==='help')enterMenu();
 else if(mode==='guide')dismissAtlas();
 else if(mode==='win'||mode==='lost'){
   if(world.run&&!world.verdict)confirmLeaving();
   else if(world.run)openMap();
   else enterMenu()
 }else if(mode!=='finish')return false;
 return true
};
