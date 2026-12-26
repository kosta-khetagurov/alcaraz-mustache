import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {sources,watchUrl} from '../docs/footage.js'
import {marks} from '../docs/motion.js'
import {strings} from '../docs/strings.js'
import {icon} from '../docs/icons.js'

test('each footage reference starts before five ordered phase times',()=>{
 for (const source of sources) {
  for (const shot of ['forehand','backhand']) {
   const url = new URL(watchUrl(source,shot))
   assert.equal(url.searchParams.get('v'),source.id)
   const times = source.times[shot]
   assert.equal(times.length,marks.length)
   const start = Number.parseInt(url.searchParams.get('t'),10)
   assert.ok(start>=0 && start<times[0])
   times.forEach((time,i)=>assert.ok(Number.isFinite(time) && (i===0 || time>times[i-1])))
  }
 }
})

test('the studio shell has bilingual labels and valid icon paths',()=>{
 const html = readFileSync(new URL('../docs/index.html',import.meta.url),'utf8')
 for (const [,type,key] of html.matchAll(/data-([tia])="([^"]+)"/g)) {
  if (type==='i') assert.match(icon(key),/<path d="[Mm]/,key)
  else {
   assert.equal(strings[key]?.length,2,key)
   for (const phrase of strings[key]) assert.ok(phrase.trim(),key)
  }
 }
})

test('all four video pairs have valid phase marks and contact-aligned frames', async ()=>{
 const {pairs,contactFor,sourceTime,frameAt,atPhase,lastFrame,fps,clipName}=await import('../docs/footage.js')
 const names=new Set()
 assert.deepEqual(pairs.map(p=>p.stroke),['forehand','forehand','backhand','backhand'])
 for(const pair of pairs) {
  assert.equal(pair.sides.length,2)
  for(const [i,side] of pair.sides.entries()) {
   names.add(clipName(pair,i))
   assert.equal(side.times.length,5)
   const frames=side.times.map((_,j)=>j===2?contactFor(pair,i):atPhase(side,j))
   frames.forEach((frame,j)=>{
    assert.ok(frame>=0 && frame<=lastFrame)
    if(j) assert.ok(frame>frames[j-1])
    assert.ok(Math.abs(sourceTime(pair,i,frame)-side.times[j])<=2.01/fps)
   })
   assert.equal(frameAt(pair,i,0),frames[2])
   assert.equal(frameAt(pair,i,-500),0)
   assert.equal(frameAt(pair,i,500),lastFrame)
  }
 }
 assert.equal(names.size,8)
})
