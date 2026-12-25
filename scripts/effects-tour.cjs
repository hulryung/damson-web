// Run from the project root with Node, sharp and ffmpeg installed.
const sharp = require('sharp')
const { execFileSync } = require('node:child_process')
const { mkdtempSync, rmSync } = require('node:fs')
const { tmpdir } = require('node:os')
const dir = mkdtempSync(tmpdir() + '/damson-film-')
const shots = [
  ['rainGlass', 'Rain on glass', '#afadff'],
  ['snowfall', 'Snowfall', '#c0e7ff'],
  ['underwater', 'Underwater', '#62e8cf']
]
const run = (...args) => execFileSync('ffmpeg', ['-loglevel','error','-y', ...args])
async function render() {
  const inputs = []
  for (const [i, [file, title, color]] of shots.entries()) {
    const frame = `<svg xmlns="http://www.w3.org/2000/svg" width="1280" height="720">
      <defs><linearGradient id="bg" x2="1" y2="1"><stop stop-color="#10101c"/><stop offset="1" stop-color="#211e32"/></linearGradient></defs>
      <rect width="1280" height="720" fill="url(#bg)"/>
      <g font-family="sans-serif" fill="#fff">
        <text x="108" y="78" font-weight="bold" font-size="33">Damson</text>
        <text x="1172" y="76" font-size="20" text-anchor="end" letter-spacing="4" fill="${color}">METAL   /   SCREEN EFFECTS</text>
        <rect x="108" y="114" rx="19" width="1064" height="482" fill="#000" stroke="${color}" stroke-opacity=".5"/>
        <text x="108" y="664" font-size="22" fill="${color}">0${i+1} / 03</text>
        <text x="224" y="664" font-size="33" font-weight="bold">${title}</text>
        <text x="1172" y="664" font-size="24" text-anchor="end" fill="${color}">damson.app</text>
      </g></svg>`
    await sharp(Buffer.from(frame)).png().toFile(`${dir}/${i}.png`)
    inputs.push('-loop','1','-framerate','15','-i',`${dir}/${i}.png`,'-i',`public/media/effects/${file}.mp4`)
  }
  const filters = shots.map((_,i) => `[${i*2}:v][${i*2+1}:v]overlay=131:137:shortest=1,setsar=1[v${i}]`)
  const output = 'public/media/effects-tour'
  run(...inputs, '-filter_complex', [...filters,'[v0][v1][v2]concat=n=3:v=1:a=0'].join(';'),
    '-c:v','libx264','-pix_fmt','yuv420p','-crf','16','-movflags','+faststart',output+'.mp4')
  run('-ss','5.8','-i',output+'.mp4','-frames:v','1','-q:v','2',output+'.jpg')
}
render().finally(() => rmSync(dir,{recursive:true,force:true}))
