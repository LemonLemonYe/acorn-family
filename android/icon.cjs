const sharp = require('sharp')
// Android exposes the middle 72 dp of a 108 dp adaptive icon.
// Reserve an extra 18 dp around it for launcher motion, without zooming into the artwork.
const size=576, edge=size/4
sharp('../assets/icon/coin-chase.png').resize(size,size)
 .extend({left:edge,right:edge,top:edge,bottom:edge,extendWith:'copy'})
 .webp({quality:97,effort:5}).toFile(process.argv[2])
 .then(console.log).catch(e=>{console.error(e);process.exitCode=1})
