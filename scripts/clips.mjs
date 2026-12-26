import {mkdirSync,existsSync,writeFileSync} from 'node:fs'
import {execFileSync} from 'node:child_process'
import {sources,pairs,clipName,fps,contactFrame,lastFrame} from '../docs/footage.js'

const folder = 'docs/clips'
mkdirSync(folder,{recursive:true})
const index = ['file,source_id,start_s,preparation_s,load_s,contact_s,follow_through_s,recovery_s,end_s']
for (const pair of pairs) {
 for (const [i,side] of pair.sides.entries()) {
  const name = clipName(pair,i)
  const file = folder+'/'+name
  const input = 'analysis/originals/'+sources[i].id+'.mp4'
  const start = side.times[2]-contactFrame/fps
  const length = lastFrame+1
  console.log(name)
  if (!existsSync(file)) execFileSync(process.env.FF || 'ffmpeg',[
   '-v','error','-nostdin','-n','-ss',start.toFixed(5),'-i',input,'-an',
   '-vf','setpts=PTS-STARTPTS,fps='+fps,'-frames:v',String(length),
   '-c:v','libx264','-preset','veryfast','-crf','17','-pix_fmt','yuv420p',
   '-g','6','-bf','0','-movflags','+faststart',file
  ],{stdio:'inherit'})
  index.push([name,sources[i].id,start.toFixed(3),...side.times,(start+length/fps).toFixed(3)].join(','))
 }
}
if (!existsSync(folder+'/index.csv')) writeFileSync(folder+'/index.csv',index.join('\n')+'\n')
