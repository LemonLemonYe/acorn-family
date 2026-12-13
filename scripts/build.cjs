// Assemble a self-contained HTML file. Preserve sprite order for existing saves.
const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');
const sharp = require('sharp');
const group = require('./atlas.cjs');
process.chdir(path.join(__dirname, '..'));

const modules = [
  'core', 'controls', 'art', 'courses', 'switches', 'extras', 'treasures',
  'board-core', 'ocean', 'landscape', 'menu', 'world', 'map', 'board-ui',
  'settings', 'game'
];
const sprites = name => 'assets/sprites/' + name + '.png';
const scenes = name => 'assets/scenes/' + name + '.png';
const read = name => fs.readFileSync('src/' + name, 'utf8');
const byX = (a,b) => a[0] - b[0];
const byY = (a,b) => (a[1]+a[3]) - (b[1]+b[3]);

function artwork() {
  const files = {
    bg: scenes('bg'), art: sprites('props'), ice: sprites('ice'),
    skyart: sprites('skyart'), gifts: sprites('gifts')
  };
  const boxes = {};
  const family = ['01-水手服', '02-星月装', '03-粉色古装', '04-橘色古装'];
  family.forEach((name,i) => {
    const file = 'assets/characters/' + name + '.png';
    files['family'+i] = file;
    boxes['gap'+i] = group(file,54,true).splits;
    boxes['family'+i] = group(file).boxes.slice(0,3).sort(byX);
    assert.equal(boxes['family'+i].length,3);
  });
  for (const id of ['art','ice','skyart']) {
    const b = group(files[id]).boxes.sort(byY);
    boxes[id] = [b[0], ...b.slice(1,5).sort(byX), ...b.slice(5,8).sort(byX)];
  }
  const b = group(files.gifts).boxes.sort(byY);
  boxes.gifts = [...b.slice(0,2).sort(byX), ...b.slice(2,4).sort(byX)];
  for (const id of ['terrain1','terrain2','terrain3']) {
    files[id] = sprites(id);
    boxes[id] = group(files[id]).boxes.slice(0,3).sort(byY);
  }
  for (const id of ['run','jump','step','cnrun','cnjump','cnstep']) {
    files[id] = sprites(id);
    const count = id.startsWith('cn') ? 4 : 5;
    const all = group(files[id]).boxes.slice(0,count*3).sort(byY);
    boxes[id] = Array.from({length:count},(_,i)=>all.slice(i*3,i*3+3).sort(byX)).flat();
  }
  files.sky1 = scenes('wreckOutside');
  for (let i=2; i<8; i++) files['sky'+i] = scenes('sky'+i);
  files.hold = scenes('wreckHold');
  files.vault = scenes('wreckVault');
  files.wreck = sprites('wreck');
  files.marine = sprites('marine');
  for (const id of ['marine','wreck']) {
    boxes[id] = group(files[id]).boxes.slice(0,9)
      .sort((a,b)=>Math.floor(a[1]/418)-Math.floor(b[1]/418)||byX(a,b));
  }
  return {files,boxes};
}

async function build() {
  const {files,boxes} = artwork();
  const images = {};
  fs.mkdirSync('.cache',{recursive:true});
  fs.mkdirSync('dist',{recursive:true});
  for (const [id,file] of Object.entries(files)) {
    const target = '.cache/' + id + '.webp';
    if (!fs.existsSync(target) || fs.statSync(target).mtimeMs < Math.max(
      fs.statSync(file).mtimeMs, fs.statSync(__filename).mtimeMs)) {
      await sharp(file).webp({quality:id==='bg'?91:92,alphaQuality:94,effort:5}).toFile(target);
    }
    images[id] = 'data:image/webp;base64,' + fs.readFileSync(target).toString('base64');
  }
  const html = read('index.html')
    .replace('/*map-style*/',()=>read('map.css'))
    .replace('/*assets*/',()=> 'const IMGS='+JSON.stringify(images)+', BOXES='+JSON.stringify(boxes)+';')
    .replace('/*game*/',()=>modules.map(n=>read(n+'.js')).join('\n'));
  fs.writeFileSync('dist/index.html',html);
  console.log('dist/index.html — '+Object.keys(images).length+' embedded images');
}
build().catch(err=>{ console.error(err); process.exitCode = 1; });
