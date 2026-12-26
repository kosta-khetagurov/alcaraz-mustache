import {sources, pairs, fps, lastFrame, atPhase, clipName, contactFor, frameAt, sourceTime} from './footage.js'
import {icon} from './icons.js'
import {lessons} from './lessons.js'

const phases = ['prepare','load','contact','finish','recover']
const words = {
 take:['Example','Пример'],court:['Full court','Весь корт'], focus:['Close view','Крупный план'],
 match:['Phase selected','Выбрана фаза'],
 sync:['Aligned at contact','Синхронизация по контакту'],
 missing:['Local video unavailable. Open the source videos using the player names.','Локальное видео недоступно. Нажмите на имена игроков, чтобы открыть оригиналы.'],
 controls:['Use the arrow keys to step one frame. Select a phase to pause each player at that pose.',
 'Стрелки переключают кадры. Выберите фазу, чтобы остановить каждого игрока в соответствующей позе.'],
 sources:['Sources','Источники'], loading:['Loading clips…','Загрузка видео…']
}

export function createComparison(root,tr) {
 root.innerHTML = `
  <div class="heading"><h1></h1><div class="pair-switch"></div></div>
  <div class="panel film-panel">
   <div class="films">${sources.map(()=>`
    <article><div class="film-title"><a target="_blank" rel="noopener"></a><time></time></div>
     <div class="film-window"><video muted playsinline preload="auto"></video></div>
    </article>`).join('')}</div>
   <div class="film-controls">
    <p role="status"></p>
    <div class="film-phases"></div>
    <input type="range" id="film-seek" step="1">
    <div class="film-bar">
     <div class="film-info"><button id="film-crop"></button><span></span></div>
     <div class="playback">
      <button id="film-prev">${icon('prev')}</button>
      <button id="film-play"></button>
      <button id="film-next">${icon('next')}</button>
     </div>
     <div class="rates">
      <button id="film-loop" aria-pressed="true">${icon('loop')}</button>
      <select id="film-speed">${[.1,.25,.5,1].map(n=>`<option value="${n}" ${n===.25?'selected':''}>${n}×</option>`).join('')}</select>
      <button id="film-full">${icon('expand')}</button>
     </div>
    </div>
   </div>
  </div>
  <div class="film-footer"><p></p><span></span></div>`
 const find = selector => root.querySelector(selector)
 const panel = find('.film-panel')
 const films = [...root.querySelectorAll('article')]
 const videos = films.map(f=>f.querySelector('video'))
 const slider = find('input')
 const play = find('#film-play')
 const rate = find('select')
 const status = find('[role=status]')
 const phaseButtons = []
 let pair, lang=0, playing=false, looping=true, request, ready=false
 let heldFrames=null
 let delta=0, chosen=2, generation=0, failed=false
 const t = key => words[key]?.[lang] ?? tr(key)
 const timestamp = s => Math.floor(s/60)+':'+(s%60).toFixed(2).padStart(5,'0').replace('.',lang?',':'.')
 function title(el,key) {
  el.title=t(key)
  el.setAttribute('aria-label',el.title)
 }
 function updatePlay() {
  const name=playing?'pause':'play'
  play.innerHTML=icon(name)
  title(play,name)
 }
 function pause() {
  cancelAnimationFrame(request)
  for(const video of videos) video.pause()
  playing=false
  updatePlay()
 }
 function paint() {
  find('.film-info span').textContent=t(heldFrames?'match':'sync')
  slider.value=delta
  slider.style.setProperty('--played',(delta-slider.min)/(slider.max-slider.min)*100+'%')
  phaseButtons.forEach((b,i)=>b.setAttribute('aria-pressed',chosen===i))
  films.forEach((film,i)=>{
   const n=heldFrames?.[i] ?? frameAt(pair,i,delta)
   film.querySelector('time').textContent=timestamp(sourceTime(pair,i,n))
  })
 }
 function poseFrame(i,phase) {
  return phase===2 ? contactFor(pair,i) : atPhase(pair.sides[i],phase)
 }
 function seek(offset,phase=null) {
  pause()
  delta=Math.max(Number(slider.min),Math.min(Number(slider.max),offset))
  chosen=phase ?? (delta===0?2:null)
  heldFrames=phase!==null && phase!==2 ? videos.map((_,i)=>poseFrame(i,phase)) : null
  videos.forEach((v,i)=>{
   const frame=heldFrames?.[i] ?? frameAt(pair,i,delta)
   v.currentTime=(frame+.25)/fps
  })
  paint()
 }
 function step(direction) {
  if(!heldFrames) return seek(delta+direction)
  // Step each paused pose equally, even when their phase timings differ.
  if(heldFrames.some(n=>n+direction<0 || n+direction>lastFrame)) return
  chosen=null
  heldFrames=heldFrames.map(n=>n+direction)
  delta=heldFrames[0]-contactFor(pair,0)
  videos.forEach((v,i)=>{v.currentTime=(heldFrames[i]+.25)/fps})
  paint()
 }
 function selectPhase(i) {
  if(ready) seek(poseFrame(0,i)-contactFor(pair,0),i)
 }
 function tick() {
  if(!playing) return
  const master=videos[0].currentTime*fps-contactFor(pair,0)
  delta=Math.floor(master)
  if (delta>=Number(slider.max) || videos.some(v=>v.ended)) {
   seek(looping?Number(slider.min):Number(slider.max))
   if(looping) start()
   return
  }
  const other=videos[1]
  const target=(master+contactFor(pair,1))/fps
  if(!other.seeking && Math.abs(other.currentTime-target)>1.5/fps) other.currentTime=target
  paint()
  request=requestAnimationFrame(tick)
 }
 function start() {
  if(!ready) return
  // Phase jumps compare separate instants. Restore physical time on play.
  seek(delta>=Number(slider.max)?Number(slider.min):delta)
  chosen=null
  playing=true
  updatePlay()
  const current=generation
  Promise.all(videos.map(v=>v.play())).catch(error=>{
   if(current===generation && error.name!=='AbortError') pause()
  })
  request=requestAnimationFrame(tick)
 }
 const toggle = ()=>playing?pause():start()
 function setStatus() {
  status.hidden=ready
  status.textContent=failed?t('missing'):t('loading')
  for(const el of root.querySelectorAll('.film-controls button, input, select')) el.disabled=!ready
 }
 async function load(next) {
  pause()
  const id=++generation
  pair=next
  heldFrames=null
  ready=failed=false
  chosen=2
  delta=0
  slider.min=-Math.min(contactFor(pair,0),contactFor(pair,1))
  slider.max=lastFrame-Math.max(contactFor(pair,0),contactFor(pair,1))
  localize(lang)
  try {
   // Short local blobs also support frame seeking on simple HTTP servers
   // which do not implement byte ranges.
   await Promise.all(videos.map(async (v,i)=>{
    const response=await fetch('./clips/'+clipName(next,i))
    if(!response.ok) throw Error(response.statusText)
    const blob=await response.blob()
    if(id!==generation) return
    if(v.src.startsWith('blob:')) URL.revokeObjectURL(v.src)
    await new Promise((resolve,reject)=>{
     v.onloadedmetadata=resolve
     v.onerror=reject
     v.src=URL.createObjectURL(blob)
    })
    v.playbackRate=Number(rate.value)
   }))
   if(id!==generation) return
   ready=true
   seek(0,2)
  } catch {
   if(id===generation) failed=true
  }
  if(id===generation) setStatus()
 }
 function localize(code) {
  lang=code
  if(!pair) return
  find('h1').textContent=lessons.find(l=>l.id===pair.stroke).name[lang]
  const choices=find('.pair-switch')
  choices.replaceChildren()
  for (const stroke of ['forehand','backhand']) {
   const b=document.createElement('button')
   b.textContent=lessons.find(l=>l.id===stroke).name[lang]
   b.setAttribute('aria-pressed',pair.stroke===stroke)
   b.onclick=()=>load(pairs.find(p=>p.stroke===stroke))
   choices.append(b)
  }
  const take=document.createElement('select')
  title(take,'take')
  pairs.filter(p=>p.stroke===pair.stroke).forEach((p,i)=>{
   take.add(new Option(t('take')+' '+(i+1),p.id,false,p===pair))
  })
  take.onchange=()=>load(pairs.find(p=>p.id===take.value))
  choices.append(take)
  films.forEach((film,i)=>{
   const a=film.querySelector('a')
   a.href='https://www.youtube.com/watch?v='+sources[i].id+'&t='+Math.floor(sourceTime(pair,i,0))+'s'
   a.textContent=sources[i].name[lang]+' ↗'
   videos[i].setAttribute('aria-label',sources[i].name[lang])
   videos[i].style.objectPosition=pair.sides[i].focus+'% center'
  })
  phaseButtons.forEach((b,i)=>b.textContent=t(phases[i]))
  find('#film-crop').textContent=t(panel.classList.contains('wide')?'focus':'court')
  find('.film-footer p').textContent=t('controls')
  find('.film-footer span').textContent=t('sources')+' · '+sources.map(s=>s.credit).join(' / ')
  for(const [selector,key] of [['#film-loop','loop'],['#film-prev','previous'],['#film-next','next'],['#film-full','expand'],['select#film-speed','speed'],['input','seek']]) title(find(selector),key)
  updatePlay()
  setStatus()
  paint()
 }
 phases.forEach((_,i)=>{
  const b=document.createElement('button')
  b.onclick=()=>selectPhase(i)
  phaseButtons.push(b)
  find('.film-phases').append(b)
 })
 slider.oninput=()=>seek(slider.valueAsNumber)
 play.onclick=toggle
 find('#film-prev').onclick=()=>step(-1)
 find('#film-next').onclick=()=>step(1)
 find('#film-loop').onclick=e=>e.currentTarget.setAttribute('aria-pressed',looping=!looping)
 find('#film-crop').onclick=e=>{
  e.currentTarget.textContent=t(panel.classList.toggle('wide')?'focus':'court')
 }
 rate.onchange=()=>videos.forEach(v=>v.playbackRate=Number(rate.value))
 const full=find('#film-full')
 full.onclick=async()=>{
  if(document.fullscreenElement) return document.exitFullscreen()
  if(panel.requestFullscreen && !panel.classList.contains('maximized')) {
   try {await panel.requestFullscreen();return} catch { /* use viewport */ }
  }
  panel.classList.toggle('maximized')
  syncFull()
 }
 function syncFull(){
  const expanded=!!document.fullscreenElement || panel.classList.contains('maximized')
  find('#film-crop').hidden=expanded
  title(full,expanded?'shrink':'expand')
  full.innerHTML=icon(expanded?'shrink':'expand')
 }
 document.addEventListener('fullscreenchange',syncFull)
 document.addEventListener('visibilitychange',()=>{if(document.hidden)pause()})
 function keydown(e) {
  if(!ready || e.target.closest('select')) return
  if(e.code==='Space' && (!e.target.closest('button') || e.target.id==='compare')) toggle()
  else if(e.key==='ArrowLeft') step(-1)
  else if(e.key==='ArrowRight') step(1)
  else if(/^[1-5]$/.test(e.key)) selectPhase(Number(e.key)-1)
  else if(e.key.toLowerCase()==='f') full.click()
  else if(e.key==='Escape' && panel.classList.contains('maximized')) full.click()
  else return
  e.preventDefault()
 }
 return {pause,localize,keydown,open(stroke){
  if(!pair || failed || (stroke && pair.stroke!==stroke)) load(pairs.find(p=>p.stroke===stroke)??pairs[0])
 }}
}
