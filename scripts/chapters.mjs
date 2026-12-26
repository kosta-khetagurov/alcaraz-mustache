// Run from the project root after saving source MP4s and chapter metadata
// as analysis/originals/<youtube-id>.mp4 and <youtube-id>.info.json.
import {mkdirSync, readFileSync, existsSync, writeFileSync} from 'node:fs'
import {execFileSync} from 'node:child_process'
import {sources} from '../docs/footage.js'

const folder = 'analysis/chapters'
mkdirSync(folder,{recursive:true})
const index = ['player,start_seconds,end_seconds,chapter,file']
for (const [i,source] of sources.entries()) {
 const player = ['alcaraz','karatsev'][i]
 const input = 'analysis/originals/'+source.id
 const {chapters} = JSON.parse(readFileSync(input+'.info.json','utf8'))
 for (const [n,chapter] of chapters.entries()) {
  const {title,start_time:start,end_time:end} = chapter
  const slug = title.toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/-$/,'')
  const file = player+'-0'+(n+1)+'-'+slug+'.mp4'
  const output = folder+'/'+file
  console.log(file)
  if (!existsSync(output)) {
   execFileSync(process.env.FF || 'ffmpeg', ['-nostdin','-v','error','-n','-ss',String(start),'-i',input+'.mp4',
    '-t',String(end-start),'-map','0:v:0','-map','0:a:0?','-c','copy','-movflags','+faststart',output],{stdio:'inherit'})
  }
  index.push([player,start,end,JSON.stringify(title),file].join(','))
 }
}
if (!existsSync(folder+'/index.csv')) writeFileSync(folder+'/index.csv',index.join('\n')+'\n')
