// Export side-by-side MP4s on a shared 60 fps clock. Keep each court in full.
import {mkdirSync,existsSync,writeFileSync} from 'node:fs'
import {execFileSync} from 'node:child_process'
import {pairs,clipName,fps,contactFor,sourceTime,atPhase,lastFrame} from '../docs/footage.js'

const folder='analysis/comparisons'
mkdirSync(folder,{recursive:true})
const csv=['pair,player,phase,source_seconds,clip_frame,comparison_frame']
for (const pair of pairs) {
 const file=folder+'/'+pair.id+'.mp4'
 const contacts=pair.sides.map((_,i)=>contactFor(pair,i))
 const common=Math.min(...contacts)
 const starts=contacts.map(c=>c-common)
 const length=lastFrame+1-Math.max(...starts)
 const args=['-nostdin','-v','error','-n']
 const filters=[]
 for (const [i,side] of pair.sides.entries()){
  args.push('-i','docs/clips/'+clipName(pair,i))
  filters.push(`[${i}:v]trim=start_frame=${starts[i]}:end_frame=${starts[i]+length},setpts=PTS-STARTPTS,scale=1280:720,setsar=1[v${i}]`)
  for(const [j,label] of ['preparation','loading','contact','follow-through','recovery'].entries()){
   const frame=j===2?contacts[i]:atPhase(side,j)
   csv.push([pair.id,i?'Karatsev':'Alcaraz',label,sourceTime(pair,i,frame).toFixed(3),frame,frame-starts[i]].join(','))
  }
 }
 filters.push('[v0][v1]hstack=inputs=2:shortest=1[out]')
 args.push('-filter_complex',filters.join(';'),'-map','[out]','-an','-r',String(fps),'-c:v','libx264','-preset','veryfast','-crf','18','-g','12','-movflags','+faststart',file)
 if(!existsSync(file)) execFileSync(process.env.FF||'ffmpeg',args,{stdio:'inherit'})
 console.log(file)
}
if(!existsSync(folder+'/phases.csv')) writeFileSync(folder+'/phases.csv',csv.join('\n')+'\n')
