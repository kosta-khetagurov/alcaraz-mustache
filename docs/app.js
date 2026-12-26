import { createComparison } from './comparison.js'
import { sources, watchUrl } from './footage.js'
import { lessons } from './lessons.js'
import { marks, phaseAt } from './motion.js'
import { createViewer } from './view.js'
import { icon } from './icons.js'
import { strings } from './strings.js'

const $ = id => document.getElementById(id)
const phases = ['prepare','load','contact','finish','recover']
const views = ['free','front','side','rear','top']
const layers = {path:true, joints:false, axes:false, labels:true}
let lang = navigator.language.startsWith('ru') ? 1 : 0
try {
 const pref = localStorage.getItem('language')
 if (pref) lang = Number(pref === 'ru')
} catch { /* Storage is optional. */ }
const tr = key => strings[key][lang]
const comparison = createComparison($('comparison'),tr)
const decimal = t => t.toFixed(2).replace('.',lang ? ',' : '.')
const seconds = t => decimal(t) + (lang ? ' с' : 's')
function label(el, key) {
 el.title = tr(key)
 el.setAttribute('aria-label', el.title)
}
function button(text, action) {
 const el = document.createElement('button')
 el.textContent = text
 el.onclick = action
 return el
}

let viewer, angle = 'free', lesson = lessons[0], position = marks[2], phase = -1
let speed = .5, loop = true, playing = false, frame, last
function setAngle(name) {
 angle = name
 $('angle').textContent = tr(name)
 for (const el of $('views').children) el.setAttribute('aria-pressed',el.value === name)
}

function renderPhase(index) {
 phase = index
 const row = lesson.phases[index]
 $('note').textContent = tr(phases[index])
 $('cue').textContent = row[4+lang]
 for (const [i,step] of [...$('steps').children].entries()) {
  step.querySelector('button').setAttribute('aria-current',i===phase?'step':'false')
  step.querySelector('.description').hidden = i!==phase
 }
}
function draw(t) {
 position = Math.min(1,Math.max(0,t))
 const index = phaseAt(position)
 if (phase!==index) renderPhase(index)
 $('time').textContent = seconds(position*lesson.duration)
 $('seek').value = Math.round(position*1000)
 $('seek').setAttribute('aria-valuetext',tr(phases[index])+' · '+$('time').textContent)
 $('progress').style.width = position*100+'%'
 viewer?.show(position,index)
}
function tick(now) {
 const t = position + (now-last)*speed/(1000*lesson.duration)
 last = now
 if (t>=1 && !loop) return seek(1)
 draw(t%1)
 frame = requestAnimationFrame(tick)
}
function playButton() {
 const key = playing ? 'pause' : 'play'
 $('play').innerHTML = icon(key)
 label($('play'),key)
}
function pause() {
 if (!playing) return
 cancelAnimationFrame(frame)
 playing = false
 playButton()
}
function togglePlay() {
 if (playing) return pause()
 if (position>=1) draw(0)
 playing = true
 playButton()
 last = performance.now()
 frame = requestAnimationFrame(tick)
}
function seek(t) {
 pause()
 draw(t)
}
function step(n) { seek(position+n/(lesson.duration*60)) }
$('seek').oninput = e => seek(e.target.valueAsNumber/1000)
$('previous').onclick = () => step(-1)
$('next').onclick = () => step(1)
$('play').onclick = togglePlay
$('loop').onclick = () => $('loop').setAttribute('aria-pressed',loop=!loop)
document.addEventListener('visibilitychange',()=>{ if (document.hidden) pause() })

function buildSteps() {
 const open = $('steps').querySelector('.description:not([hidden]) details[open]') != null
 $('steps').replaceChildren()
 $('markers').replaceChildren()
 phases.forEach((key,i)=>{
  const section = document.createElement('section')
  const row = lesson.phases[i]
  section.innerHTML = `<button><b>0${i+1}</b>${tr(key)}<small>${seconds(marks[i]*lesson.duration)}</small></button>
   <div class="description"><p>${row[lang]}</p><details><summary>${tr('mechanics')}${icon('down')}</summary><p>${row[2+lang]}</p></details></div>`
  section.querySelector('button').onclick = () => seek(marks[i])
  section.querySelector('details').open = open && i===phase
  $('steps').append(section)
  const marker = document.createElement('i')
  marker.style.left = marks[i]*100+'%'
  $('markers').append(marker)
 })
 renderPhase(phaseAt(position))
}
function select(item) {
 pause()
 lesson = item
 position = marks[2]
 viewer?.select(item.id)
 localize()
}
$('note').onclick = () => {
 seek(marks[phase])
 $('steps').children[phase].querySelector('details').open = true
 if (!isFull()) $('notes').scrollIntoView({block:'nearest'})
}
$('reset').onclick = () => viewer.preset('free')
$('in').onclick = () => viewer.zoom(.85)
$('out').onclick = () => viewer.zoom(1/.85)

let currentMenu
function closeMenu(focus=false) {
 if (!currentMenu) return
 const {trigger,panel} = currentMenu
 panel.hidden = true
 trigger.setAttribute('aria-expanded',false)
 currentMenu = null
 if (focus) trigger.focus()
}
for (const [id,target] of [['camera','views'],['overlay','layers'],['speed','speeds']]) {
 const trigger = $(id), panel = $(target)
 trigger.setAttribute('aria-controls',target)
 trigger.onclick = () => {
  const opening = panel.hidden
  closeMenu()
  if (opening) {
   panel.hidden = false
   trigger.setAttribute('aria-expanded',true)
   currentMenu = {trigger,panel}
  }
 }
}
function outsideMenu(e) {
 if (currentMenu && !currentMenu.panel.contains(e.target) && !currentMenu.trigger.contains(e.target)) closeMenu()
}
document.addEventListener('pointerdown',outsideMenu)
document.addEventListener('focusin',outsideMenu)
function buildMenus() {
 $('views').replaceChildren(...views.map(key=>{
  const el = button(tr(key),()=>{ viewer.preset(key); closeMenu(true) })
  el.value = key
  return el
 }))
 setAngle(angle)
 $('layers').replaceChildren(...Object.keys(layers).map(key=>{
  const el = button(tr(key),()=>{
   layers[key] = !layers[key]
   el.setAttribute('aria-pressed',layers[key])
   viewer.layers(layers)
  })
  el.setAttribute('aria-pressed',layers[key])
  return el
 }))
 $('speeds').replaceChildren(...[.1,.25,.5,.75,1].map(value=>{
  const text = String(value).replace('.',lang?',':'.')+'×'
  if (value===speed) $('speed').firstElementChild.textContent = text
  const el = button(text,()=>{speed=value;closeMenu(true);buildMenus()})
  el.setAttribute('aria-pressed',value===speed)
  return el
 }))
 label($('speed'),'speed')
}
const isFull = () => Boolean(document.fullscreenElement || $('viewer').classList.contains('full'))
function fullscreenIcon() {
 const key = isFull() ? 'shrink':'expand'
 label($('expand'),key)
 $('expand').innerHTML = icon(key)
}
$('expand').onclick = async () => {
 if (document.fullscreenElement) return document.exitFullscreen()
 if (!isFull() && $('viewer').requestFullscreen) {
  try { await $('viewer').requestFullscreen(); return } catch { /* Use viewport fallback. */ }
 }
 $('viewer').classList.toggle('full')
 fullscreenIcon()
}
document.addEventListener('fullscreenchange',fullscreenIcon)

const dialog = $('dialog')
function modal(key) {
 comparison.pause()
 pause()
 closeMenu()
 $('dialog-title').textContent = tr(key)
 $('content').className = key
 $('content').replaceChildren()
 dialog.setAttribute('aria-labelledby','dialog-title')
 dialog.showModal()
}
$('close').onclick = () => dialog.close()
dialog.onclick = e => {
 if (e.target!==dialog) return
 const rect = dialog.getBoundingClientRect()
 if (e.clientX<rect.left || e.clientX>rect.right || e.clientY<rect.top || e.clientY>rect.bottom) dialog.close()
}
dialog.onclose = () => $('content').replaceChildren()
$('library').onclick = () => {
 modal('strokes')
 lessons.forEach(item=>{
  const el = button(item.name[lang],()=>{dialog.close();select(item)})
  el.setAttribute('aria-pressed',item===lesson)
  $('content').append(el)
 })
}
function help() {
 modal('help')
 $('content').innerHTML = `<p>${tr('guide')}</p><h3>${tr('keys')}</h3>`
 for (const [key,action] of [[tr('space'),tr('play')+' / '+tr('pause')],['← →',tr('previous')+' / '+tr('next')],['1 – 5',tr('jump')],['F',tr('expand')]]) {
  $('content').insertAdjacentHTML('beforeend',`<div><kbd>${key}</kbd>${action}</div>`)
 }
}
$('keys').onclick = $('help').onclick = help
document.addEventListener('keydown',e=>{
 if (dialog.open || e.altKey || e.ctrlKey || e.metaKey) return
 if (!$('comparison').hidden) return comparison.keydown(e)
 if (e.key==='Escape') {
  if (currentMenu) closeMenu(true)
  else if ($('viewer').classList.contains('full')) $('expand').click()
  return
 }
 if (e.code==='Space' && !e.target.closest('button,summary')) togglePlay()
 else if (e.key==='ArrowLeft') step(-1)
 else if (e.key==='ArrowRight') step(1)
 else if (/^[1-5]$/.test(e.key)) seek(marks[Number(e.key)-1])
 else if (e.key.toLowerCase()==='f') $('expand').click()
 else return
 e.preventDefault()
})

function localize() {
 comparison.localize(lang)
 document.documentElement.lang = lang ? 'ru':'en'
 document.title = lesson.name[lang]+' · '+tr('brand')
 for (const el of document.querySelectorAll('[data-t]')) el.textContent = tr(el.dataset.t)
 for (const el of document.querySelectorAll('[data-a]')) label(el,el.dataset.a)
 $('en').setAttribute('aria-pressed',!lang)
 $('ru').setAttribute('aria-pressed',!!lang)
 $('title').textContent = lesson.name[lang]
 $('duration').textContent = seconds(lesson.duration)
 buildMenus()
 buildSteps()
 playButton()
 fullscreenIcon()
 draw(position)
}
for (const [i,code] of ['en','ru'].entries()) $(code).onclick = ()=>{
 lang = i
 try { localStorage.setItem('language',code) } catch { /* In-memory only. */ }
 localize()
}
for (const el of document.querySelectorAll('[data-i]')) el.innerHTML = icon(el.dataset.i)
try {
 viewer = createViewer($('scene'),setAngle)
 viewer.layers(layers)
} catch (error) {
 console.warn(error)
 $('no3d').hidden = false
 $('stage').classList.add('unavailable')
}
select(lesson)

// Only request the external player after opening Footage. The Karatsev
// upload allows watch links but does not permit embedded playback.
function footage(compare, shot = lesson.id==='backhand' ? lessons[1] : lessons[0]) {
 const key = compare ? 'compare' : 'video'
 if (!dialog.open) modal(key)
 $('dialog-title').textContent = tr(key)
 const content = $('content')
 content.className = 'footage'
 const tabs = document.createElement('div')
 tabs.className = 'tabs'
 for (const item of lessons.slice(0,2)) {
  const tab = button(item.name[lang],()=>footage(compare,item))
  tab.setAttribute('aria-pressed',shot===item)
  tabs.append(tab)
 }
 content.replaceChildren(tabs)
 const [alcaraz] = sources
 const players = compare ? sources : [alcaraz]
 if (!compare) {
  const frame = document.createElement('iframe')
  frame.title = alcaraz.name[lang]+' · '+shot.name[lang]
  frame.allowFullscreen = true
  frame.allow = 'encrypted-media; picture-in-picture'
  frame.referrerPolicy = 'strict-origin-when-cross-origin'
  const start = Math.floor(alcaraz.times[shot.id][0])-1
  frame.src = 'https://www.youtube-nocookie.com/embed/'+alcaraz.id+'?start='+start+'&playsinline=1'
  content.append(frame)
 }
 const link = player => `<a href="${watchUrl(player,shot.id)}" target="_blank" rel="noopener">${player.name[lang]} ↗</a>`
 const timestamp = t => Math.floor(t/60)+':'+decimal(t%60).padStart(5,'0')
 content.insertAdjacentHTML('beforeend',`<p>${tr(shot.id)}</p>
  <table><thead><tr><th>${tr('phases')}</th>${players.map(p=>`<th>${link(p)}</th>`).join('')}</tr></thead>
  <tbody>${phases.map((name,i)=>`<tr><th><button>${tr(name)}</button></th>${players.map(p=>`<td>${timestamp(p.times[shot.id][i])}</td>`).join('')}</tr>`).join('')}</tbody></table>
  <p class="caption">${tr('timing')} ${compare?tr('outside'):''}</p>
  <div class="credits">${players.map(p=>`<small>${p.name[lang]} · ${p.credit}</small>`).join('')}</div>`)
 content.querySelectorAll('tbody button').forEach((el,i)=>{
  el.onclick = ()=>{
   dialog.close()
   if (lesson!==shot) select(shot)
   seek(marks[i])
   viewer?.preset('rear')
   $('viewer').scrollIntoView({block:'nearest'})
  }
 })
 const switchView = button(tr(compare?'video':'compare'),()=>{
  if(compare) return footage(false,shot)
  dialog.close()
  openComparison(shot.id)
 })
 switchView.className = 'outlined'
 content.append(switchView)
 dialog.scrollTop = 0
}
$('video').onclick = () => footage(false)
function showMode(compare,stroke) {
 pause()
 closeMenu()
 $('comparison').hidden=!compare
 for(const el of document.querySelectorAll('main > .heading, #layout, main > footer')) el.hidden=compare
 for(const el of [$('studio'),$('compare')]){
  const active = (el===$('compare'))===compare
  el.classList.toggle('active',active)
  el.setAttribute('aria-pressed',active)
 }
 if(compare) comparison.open(stroke)
 else comparison.pause()
}
function openComparison(stroke){
 history.replaceState(null,'','#compare')
 showMode(true,stroke)
 window.scrollTo(0,0)
}
$('compare').onclick = () => openComparison()
if(location.hash==='#compare') showMode(true)
$('studio').onclick = () => {
 history.replaceState(null,'','#studio')
 showMode(false)
 $('viewer').scrollIntoView({block:'nearest'})
 $('play').focus({preventScroll:true})
}
