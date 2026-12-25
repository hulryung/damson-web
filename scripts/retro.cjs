// Set SHOTS to the output directory of retro-frames.sh. Requires ffmpeg and sharp.
const sharp = require('sharp')
const { spawn } = require('node:child_process')
const { once } = require('node:events')
const { SHOTS } = process.env
const output = 'public/media/retro'
const scenes = [
  [0, 'none', 'Native', '#d2b6ff'],
  [90, 'crt', 'CRT', '#ffe6c1'],
  [129, 'greenPhosphor', 'Green Phosphor', '#7fff93'],
  [180, 'vhs', 'VHS', '#ffa8cf'],
  [213, 'rainGlass', 'Rain on Glass', '#abcaff'],
  [255, 'underwater', 'Underwater', '#68efdf']
]
const frame = body => Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="1280" height="720">
<defs><radialGradient id="glow"><stop stop-color="#382752"/><stop offset="1" stop-color="#100f19"/></radialGradient></defs>
<rect width="1280" height="720" fill="url(#glow)"/>
<g font-family="Helvetica Neue, sans-serif" fill="white">${body}</g></svg>`)
const render = (svg, layers) => sharp(svg).composite(layers).removeAlpha().raw().toBuffer()
const raw = {width:1280,height:720,channels:3}
async function main(){
  const logo = await sharp('public/logo.png').resize(156).composite([{
    input: Buffer.from('<svg xmlns="http://www.w3.org/2000/svg" width="156" height="156"><rect width="156" height="156" rx="33"/></svg>'),
    blend: 'dest-in'
  }]).png().toBuffer()
  const end = await render(frame(`
    <text x="640" y="366" font-size="64" font-weight="bold" text-anchor="middle">Modern AI. <tspan fill="#90ffb2">Retro soul.</tspan></text>
    <text x="640" y="436" font-size="32" text-anchor="middle" fill="#ddd5f0">Damson   /   Terminal for macOS</text>
    <text x="640" y="548" font-size="38" font-weight="bold" text-anchor="middle" fill="#c9adff">↓  damson.app</text>`),
    [{input:logo,top:122,left:562}])
  const ff = spawn('ffmpeg', ['-v','error','-y','-f','rawvideo','-pix_fmt','rgb24','-s','1280x720','-r','30','-i','-',
    '-c:v','libx264','-pix_fmt','yuv420p','-crf','15','-movflags','+faststart',output+'.mp4'],{stdio:['pipe','inherit','inherit']})
  const finished = once(ff,'exit')
  const cache = new Map()
  let prior
  for(let i=0;i<420;i++){
    let pixels = end, mix = 1
    if(i<300){
      const [start,key,label,color] = scenes.findLast(([t])=>t<=i)
      const pos = key==='none' ? Math.min(17,Math.max(0,Math.floor((i-6)/3))) : start>=213 ? i-start : 0
      const file = SHOTS+'/'+key+'-'+pos+'.png'
      if(!cache.has(file)){
        const svg = frame(`
          <text x="92" y="66" font-size="36" font-weight="bold">Damson</text>
          <text x="1188" y="66" font-size="33" text-anchor="end" fill="${color}" font-weight="bold">${label}</text>
          <rect x="80" y="94" width="1120" height="550" rx="25" fill="#08080a" stroke="${color}" stroke-opacity=".50" stroke-width="2"/>
          ${scenes.map(([t],j)=>`<rect x="${91+j*185}" y="667" width="172" height="5" rx="2" fill="${t===start?color:'#433c54'}"/>`).join('')}`)
        const buf = await render(svg,[{input:file,left:92,top:106}])
        if(start<213) cache.set(file,buf)
        pixels=buf
      } else pixels=cache.get(file)
      if(i===150) await sharp(pixels,{raw}).jpeg({quality:95}).toFile(output+'.jpg')
      // Reveal the new shader with a single top-to-bottom scan.
      if((start===90||start===129) && i-start<12){
        const cut = Math.round(1280*3*(106+526*(i-start)/12))
        pixels=Buffer.concat([pixels.subarray(0,cut),prior.subarray(cut)])
        pixels.fill(200,cut,cut+1280*3*2)
      }
      prior=pixels
    } else if(i<318){
      mix=(i-299)/18
      pixels=Buffer.allocUnsafe(end.length)
      for(let k=0;k<pixels.length;k++)pixels[k]=prior[k]+(end[k]-prior[k])*mix
    }
    if(!ff.stdin.write(pixels)) await once(ff.stdin,'drain')
  }
  ff.stdin.end()
  const [code] = await finished
  if(code) throw Error('ffmpeg failed: '+code)
}
main()
