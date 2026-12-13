// Each row is [landing width, gap, elevation, surface, behavior, travel or lifetime].
// A row ending in flag is a rest stop. Every stretch gives one mechanic room to breathe.
const trails=[
 [],
 [
  [600,0,0,'bank','box'],[289,135,40,'arch'],[250,156,10,'boat','slide',54],[273,164,68,'arch'],[355,161,0,'bank','flag'],
  [235,177,32,'boat','slide',72],[201,169,113,'arch'],[242,205,32,'boat','slide',69],[355,158,0,'bank','bug'],[360,168,36,'arch','flag'],
  [200,179,16,'boat','slide',79],[214,168,100,'arch'],[207,210,25,'boat','slide',85],[197,184,98,'arch'],[362,191,4,'bank','flag'],
  [203,195,35,'boat','slide',92],[190,175,128,'arch'],[189,223,50,'boat','slide',94],[197,194,75,'arch'],[217,213,12,'boat','slide',94],[614,200,0,'bank','end']
 ],
 [
  [510,0,8,'cliff'],[240,150,88,'bamboo','rise',52],[206,165,204,'cliff'],[215,208,102,'bamboo','slide',75],[285,192,42,'rope','bug'],[370,164,19,'cliff','flag'],
  [190,176,78,'bamboo','rise',78],[198,154,222,'cliff'],[189,227,96,'bamboo','slide',83],[293,198,44,'rope'],[186,204,106,'bamboo','rise',73],[362,154,224,'cliff','flag'],
  [172,231,128,'bamboo','slide',89],[212,228,20,'cliff'],[182,181,76,'bamboo','rise',87],[196,168,225,'cliff'],[186,229,97,'bamboo','slide',90],[380,225,39,'rope','flag'],
  [180,206,77,'bamboo','rise',91],[172,175,235,'cliff'],[183,237,136,'bamboo','slide',97],[176,211,53,'cliff'],[165,191,81,'bamboo','rise',97],[610,173,236,'cliff','end']
 ],
 [
  [640,0,0,'sand','box'],[305,172,75,'sand','bug'],[210,192,112,'sand','sink',.91],[199,204,37,'sand','sink',.88],[222,187,107,'sand'],[388,214,27,'sand','flag'],
  [181,185,99,'sand','sink',.83],[181,183,172,'sand','sink',.81],[185,246,65,'sand'],[203,201,88,'sand','rise',80],[177,174,223,'sand'],[174,237,105,'sand','sink',.78],[372,232,43,'sand','flag'],
  [300,178,111,'sand','bug'],[164,212,141,'sand','sink',.74],[172,250,57,'sand','sink',.71],[165,203,110,'sand','sink',.7],[164,195,175,'sand','sink',.7],[202,252,48,'sand'],[365,225,25,'sand','flag'],
  [182,216,61,'sand','rise',78],[170,184,210,'sand'],[162,254,121,'sand','sink',.68],[160,238,57,'sand','sink',.65],[162,210,109,'sand','sink',.65],[150,192,176,'sand','sink',.64],[150,244,108,'sand','sink',.64],[630,255,20,'sand','end']
 ],
 [
  [542,0,12,'roof'],[296,177,90,'roof','bug'],[185,182,180,'roof'],[358,227,78,'roof','fly'],[191,202,126,'roof'],[175,236,36,'roof'],[380,196,20,'roof','flag'],
  [167,193,112,'roof'],[203,199,186,'roof'],[345,252,88,'roof','fly'],[176,206,145,'roof'],[168,191,220,'roof'],[171,266,72,'roof'],[361,231,30,'roof','flag'],
  [174,185,118,'roof'],[151,196,191,'roof'],[174,263,82,'roof'],[334,214,94,'roof','fly'],[159,217,142,'roof'],[167,261,40,'roof'],[317,222,81,'roof','bug'],[367,218,16,'roof','flag'],
  [168,184,115,'roof'],[153,202,181,'roof'],[317,244,107,'roof','fly'],[157,259,31,'roof'],[156,196,103,'roof'],[151,208,163,'roof'],[334,252,70,'roof','fly'],[640,236,12,'roof','end']
 ],
 [
  [558,0,12,'snow','box'],[184,195,79,'log','sink',.76],[160,205,139,'log','sink',.73],[328,252,65,'snow','bug'],[181,205,111,'log','rise',75],[164,172,231,'snow'],[155,264,134,'log','sink',.69],[372,251,23,'snow','flag'],
  [166,201,89,'log','sink',.68],[160,208,142,'log','sink',.66],[149,251,58,'log','sink',.66],[313,213,102,'snow','fly'],[169,215,98,'log','rise',91],[168,170,240,'snow'],[151,261,136,'log','sink',.63],[382,265,24,'snow','flag'],
  [170,219,59,'log','slide',91],[170,204,99,'snow'],[149,210,171,'log','sink',.62],[141,266,65,'log','sink',.62],[153,210,129,'log','sink',.62],[162,193,209,'snow'],[146,267,103,'log','sink',.6],[365,255,22,'snow','flag'],
  [148,206,87,'log','sink',.61],[145,206,155,'log','sink',.6],[133,266,52,'log','sink',.6],[154,210,118,'snow'],[165,246,78,'log','rise',92],[160,177,233,'snow'],[143,265,139,'log','sink',.58],[145,260,62,'log','sink',.58],[134,221,107,'log','sink',.58],[183,264,16,'snow'],[158,224,48,'log','slide',105],[155,202,106,'snow'],[144,215,166,'log','sink',.56],[135,269,71,'log','sink',.56],[642,254,8,'snow','end']
 ],
 [
  [560,0,18,'floe'],[200,207,68,'floe','slide',91],[170,205,123,'floe'],[173,252,43,'floe','rise',75],[160,175,184,'floe'],[157,252,110,'floe','sink',.64],[165,242,65,'floe','slide',94],[151,210,96,'floe'],[410,255,20,'floe','flag'],
  [177,220,71,'floe','rise',89],[154,177,215,'floe'],[142,266,111,'floe','sink',.62],[153,256,37,'floe','sink',.61],[170,207,88,'floe'],[158,243,45,'floe','slide',107],[151,211,64,'floe'],[146,219,127,'floe','sink',.6],[414,268,15,'floe','flag'],
  [158,215,65,'floe','slide',108],[145,221,90,'floe'],[141,213,155,'floe','sink',.59],[144,267,58,'floe','sink',.59],[146,215,120,'floe'],[167,240,80,'floe','rise',91],[152,170,238,'floe'],[141,278,126,'floe','sink',.58],[392,279,20,'floe','flag'],
  [152,238,47,'floe','slide',111],[144,224,70,'floe'],[134,214,141,'floe','sink',.58],[131,271,48,'floe','sink',.57],[145,218,110,'floe'],[157,249,73,'floe','rise',94],[144,179,232,'floe'],[152,279,123,'floe','slide',101],[143,252,52,'floe'],[134,225,105,'floe','sink',.55],[152,262,21,'floe'],[152,222,60,'floe','slide',111],[144,214,86,'floe'],[129,212,148,'floe','sink',.53],[647,279,18,'floe','end']
 ] ,
 // The rainbow secret covers the old four gaps. The cloud trials start beyond it.
 [
  [624,0,0,'cloud','flag'],[188,155,234,'cloud'],[155,257,140,'cloud','sink',.66],[150,257,61,'cloud','sink',.61],[162,224,81,'cloud','slide',102],[161,204,116,'cloud'],[136,241,47,'cloud','sink',.61],[390,239,0,'cloud','flag'],
  [166,207,58,'cloud','rise',94],[145,173,220,'cloud'],[143,251,149,'cloud','sink',.62],[137,274,50,'cloud','sink',.58],[270,239,0,'cloud','lotus'],[175,175,239,'cloud'],[146,263,141,'cloud','sink',.56],[404,276,0,'cloud','flag'],
  [144,205,86,'cloud','sink',.58],[136,215,147,'cloud','sink',.57],[132,276,40,'cloud','sink',.55],[140,211,110,'cloud','sink',.55],[151,202,184,'cloud'],[162,276,64,'cloud','rise',91],[145,175,225,'cloud'],[137,267,138,'cloud','sink',.55],[411,278,0,'cloud','flag'],
  [151,175,237,'cloud'],[148,271,140,'cloud','slide',104],[147,224,120,'cloud'],[141,231,50,'cloud'],[146,229,79,'cloud','rise',102],[140,176,241,'cloud'],[133,273,145,'cloud','sink',.54],[129,271,64,'cloud','sink',.54],[137,220,124,'cloud','sink',.54],[820,279,0,'cloud','end']
 ]
];
function makeTrail(stage,solids,coins,bugs,flags,flowers,entry=0){
 let end=entry,prev=Y;if(!entry)flags.splice(0);
 for(const [w,gap,rise,mat,action,param] of trails[stage]){
  const test=action==='flag'?locks[stage][flags.length-(entry?3:0)]:null;
  let x=end+gap,y=Y-rise,r=x+(test?test.deck:w),mid=(x+r)/2;
  const s={x,r,y,mat,action,type:mat==='cloud'?'island':'terrain',param,w:r-x,test,x0:x,y0:y,seed:x*.024};
  if(action==='flag')flags.push(round(test?x+89:mid));
  if(action==='end'){GOAL=round(r-330);LENGTH=r}
  solids.push(s);
  if(gap&&rise+prev-Y<222){
    const count=gap>218?4:3;
    for(let j=0;j<count;j++){
     let u=(j+.5)/count;coins.push({x:end+gap*u,y:lerp(prev,y,u)-98-106*sin(PI*u)})
    }
  }
  const row=(l,n,b,dx=49)=>{for(let j=0;j<n;j++)coins.push({x:l+j*dx,y:b})};
  if(action==='box'){
   let cx=r-180;
   for(let j=-1;j<2;j++)solids.push({type:'box',x:cx+54*j-27,r:cx+54*j+27,y:y-178,bump:0,reward:!j});
   row(203,3,y-52);row(cx-54,3,y-236)
  }else if(action==='bug'||action==='fly'){
   bugs.push({left:x+30,right:r-30,x:r-60,y,y0:y,v:-(70+stage*8),flying:action==='fly'});
   row(mid-50,3,y-166,50)
  }else if(action==='flag'){if(!test)row(mid+61,2,y-52)}
  else if(action==='end')row(x+54,5,y-50);
  else if(action==='lotus')row(x+37,2,y-55);
  else if(x===0)row(215,5,y-57);
  else row(mid-23,2,y-62,46);
  if(stage===5&&(x===0||action==='flag'||action==='end'))flowers.push({x:x+29,i:5,h:101,y});
  end=r;prev=y
 }
}
function motion(m,dt){
 const p=m.p;
 for(let s of m.solids){
  const a=s.action;if(!(a==='rise'||a==='slide'||a==='sink'))continue;
  let x=s.x,y=s.y;
  if(a==='slide'){s.x=s.x0+sin(m.clock*(s.speed||1.86)+s.seed)*(s.param||51);s.r=s.x+s.w}
  if(a==='rise')s.y=s.y0+(s.param||38)*sin(m.clock*(s.speed||2.16)+s.seed);
  if(a==='sink'){
   if(p.standing===s&&s.touched==null)s.touched=m.clock;
   if(s.touched!=null){
    const age=m.clock-s.touched,limit=s.param||.89;s.y=s.y0+clamp((age/limit-.42)*22,0,14);
    if(age>limit)s.gone=true;
    if(age>2.34){s.y=s.y0;s.touched=null;s.gone=false}
   }
  }
  if(p.ground&&p.standing===s&&!s.gone){p.x+=s.x-x;p.y+=s.y-y}
 }
}
function flagY(m,x){let v=m.solids.find(s=>s.type!=='pad'&&s.type!=='box'&&!s.gone&&x>=s.x&&x<=s.r);return v?v.y:Y}
