const {chromium} = require('playwright');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const {pathToFileURL} = require('node:url');
const {execFileSync} = require('node:child_process');

async function check(browser) {
  const page = await browser.newPage({
    viewport:{width:869,height:412},hasTouch:true,isMobile:true,deviceScaleFactor:1.75
  });
  const errors = [];
  page.on('pageerror',err=>errors.push(err.message));
  page.setDefaultTimeout(7000);
  const tap = key=>page.tap('[data-key='+key+']');
  await page.goto(pathToFileURL(path.resolve('dist/index.html')).href);
  await page.waitForSelector('#hints');
  assert.equal(await page.locator('[data-stage]').count(),8);
  await page.tap('#hints');
  assert.equal(await page.locator('[data-entry]').count(),10);
  await page.tap('[data-entry="3"]>summary');
  await page.tap('#closeSheet');
  await page.tap('[data-stage="1"]');
  await tap('route');
  assert.match(await page.locator('.prizes').innerText(),/\+500 分/);
  await page.tap('#closeSheet');
  await tap('map');
  console.log('Offline HTML, map, album and scoring OK');

  // Exercise Android's actual asset adaptation without needing a device.
  execFileSync(process.execPath,['android/adapt.cjs'],{stdio:'inherit'});
  const url='https://appassets.androidplatform.net/';
  await page.addInitScript(()=>{ window.AcornAlbum={sheet(){},save(){}}; });
  await page.route('**/*',async request=>{
    const address=request.request().url();
    if(!address.startsWith(url))return request.abort();
    const relative=address.slice(url.length);
    if(!/^(index\.html|art\/[a-zA-Z0-9]+\.webp)$/.test(relative))return request.abort();
    return request.fulfill({path:'android/build/assets/'+relative,
      contentType:relative.endsWith('.html')?'text/html':'image/webp'});
  });
  await page.goto(url+'index.html');
  await page.tap('#adjustControls');
  await page.evaluate(()=>acornBack());
  await page.tap('[data-stage="1"]');
  await tap('look0');
  await tap('go');
  await page.waitForSelector('[data-key=jump]');
  assert.equal(await page.locator('[data-key=dash]').count(),0);
  await tap('pause');
  await tap('settings');
  await page.evaluate(()=>acornBack());
  await page.waitForSelector('[data-key=again]');
  assert.equal(await page.evaluate(()=>mode),'pause');
  await tap('home');
  await page.tap('[data-stage="0"]');
  await tap('go');
  await page.fill('#nick','小栗');
  await page.tap('#enterRun');
  await page.waitForSelector('[data-key=jump]');

  const routes = Array.from({length:8},(_,i)=>
    JSON.parse(fs.readFileSync('tests/routes/auto-route-'+i+'.json','utf8')));
  const log = await page.evaluate(inputs=>{
    // One mask per fixed 120 Hz tick. Right, hold jump, press jump and left.
    function advance(mask) {
      keys.clear();
      if(mask&1) keys.add('ArrowRight');
      if(mask&2) keys.add('Space');
      if(mask&4) jump();
      if(mask&8) keys.add('ArrowLeft');
      update(1/120);
    }
    muted=true;
    beginRanked('小栗');
    const legs=[];
    for(let i=0;i<inputs.length;i++) {
      if(i) primaryOutcome();
      const game=world;
      for(const mask of inputs[i]) advance(mask);
      for(let j=0;j<173;j++) advance(0);
      legs.push({stage:place+1,hearts:game.lives,mode,coins:game.count,
        secrets:game.discovered.size,score:overall(game)});
      if(mode!=='win') break;
    }
    return legs;
  },routes);
  console.table(log);
  assert.equal(log.length,8);
  let total=0;
  log.forEach((leg,index)=>{
    assert.equal(leg.stage,index+1);
    assert.equal(leg.mode,'win');
    assert.equal(leg.hearts,3);
    total+=leg.coins*10+leg.secrets*500;
    assert.equal(leg.score,total);
  });
  assert.equal(log[1].coins,98);
  assert.equal(log[1].secrets,1);
  const pace=await page.evaluate(()=>{
    setPlace(0); start();
    function push(x,n) {
      stick.axis=x;
      for(let i=0;i<n;i++)update(1/120);
      return [world.runHeld,world.runDir,world.sprint];
    }
    return [push(1,119),push(1,1),push(1,44),push(.38,1),push(1,80),push(-1,1),push(0,1)];
  });
  assert.equal(pace[0][2],0);
  assert.ok(pace[1][2]>0);
  assert.equal(pace[2][2],1);
  assert.deepEqual(pace[3],[0,0,0]);
  assert.equal(pace[5][1],-1);
  assert.ok(pace[5][0]<.02);
  assert.deepEqual(pace[6],[0,0,0]);
  await page.reload();
  await page.tap('#leaderboard');
  assert.equal(await page.locator('.ranking details').count(),1);
  assert.deepEqual(await page.evaluate(()=>loadRanks().map(r=>[r.clears,r.score])),[[8,total]]);
  assert.deepEqual(errors,[]);
  console.log('Eight levels, sprint and saved rankings OK');
}
(async()=>{
  const browser=await chromium.launch({channel:process.env.ACORN_BROWSER || 'chrome',headless:true});
  try {await check(browser);} finally {await browser.close();}
})().catch(err=>{console.error(err);process.exitCode=1});
