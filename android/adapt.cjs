// Use the same playable game as the web build. Android loads local images
// from WebView assets and saves snapshots through the native photo picker.
const fs = require('node:fs');
const assert = require('node:assert/strict');
const path = require('node:path');
process.chdir(__dirname);
const out = process.argv[2] || 'build/assets';
fs.mkdirSync(path.join(out,'art'),{recursive:true});
let html = fs.readFileSync('../dist/index.html','utf8');
function patch(before,after) {
  const next = html.replace(before,after);
  assert.notEqual(next,html,'Missing integration point: '+String(before).slice(0,64));
  html = next;
}
patch(/const IMGS=(\{.*?\}), BOXES=/,(_,json)=>{
  const images=JSON.parse(json);
  assert.equal(Object.keys(images).length,29);
  for (const [id,src] of Object.entries(images)) {
    assert(/^[a-zA-Z0-9]+$/.test(id) && src.startsWith('data:image/webp;base64,'));
    const dest = 'art/'+id+'.webp';
    fs.writeFileSync(path.join(out,dest),Buffer.from(src.split(',')[1],'base64'));
    images[id]=dest;
  }
  return 'const IMGS='+JSON.stringify(images)+', BOXES=';
});
patch(/panel.querySelector\('#savePic'\)\.onclick=.*?a\.click\(\)\};/,
  "panel.querySelector('#savePic').onclick=()=>AcornAlbum.save(el.toDataURL('image/png').split(',')[1]);");
patch('<head>',`<head><meta http-equiv="Content-Security-Policy" content="default-src 'none'; img-src 'self' data:; style-src 'unsafe-inline'; script-src 'unsafe-inline'; object-src 'none'; base-uri 'none'; form-action 'none'; frame-src 'none'">`);
patch('</style>',()=>fs.readFileSync('phone.css','utf8')+'\n</style>');
patch("'use strict';",()=>"'use strict';\n"+fs.readFileSync('support.js','utf8')+'\n');
patch('</script></body>',()=>fs.readFileSync('navigation.js','utf8')+'\n</script></body>');
patch('资源加载失败，请用新版浏览器打开','加载失败，请更新 Android 系统 WebView 后重试');
patch('浏览器无法保存，成绩仅在本页有效','当前无法保存，成绩仅本次有效');
patch('image.src=src;await image.decode();pics[id]=image',
  'await new Promise((resolve,reject)=>{image.onload=()=>resolve();image.onerror=()=>reject(new Error(id));image.src=src});pics[id]=image');
patch('console.error(err)','console.error(String(err))');
patch('function closeAtlas(){panel.hidden=true;', 'function closeAtlas(){AcornAlbum.sheet(false);cv.hidden=false;panel.hidden=true;');
patch('nav.hidden=true;panel.hidden=false;', 'AcornAlbum.sheet(true);nav.hidden=true;cv.hidden=true;panel.hidden=false;');
assert(!html.includes('data:image/webp;base64,'));
fs.writeFileSync(path.join(out,'index.html'),html);
