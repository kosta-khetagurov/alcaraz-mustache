// Approximate seconds from the start of each original upload, in phase order.
export const sources = [
 {id:'-sD-pIZ3-R8', name:['Carlos Alcaraz','Карлос Алькарас'], credit:'Slow-Mo Tennis',
  times:{forehand:[8,8.5,8.74,9,10],backhand:[5.5,6,6.18,6.5,7.25]}},
 {id:'74WuAVSrZp4', name:['Aslan Karatsev','Аслан Карацев'], credit:'COURT LEVEL TENNIS – Liam Apilado',
  times:{forehand:[8.75,9,9.42,9.75,10.25],backhand:[3.5,4,4.38,4.75,5.25]}}
]

export function watchUrl(source,stroke) {
 const start = Math.floor(source.times[stroke][0])-1
 return 'https://www.youtube.com/watch?v='+source.id+'&t='+start+'s'
}

// Source seconds. Both sides of each pair have the same number of frames
// before and after the estimated contact. No time warping during playback.
export const fps = 60
export const contactFrame = 66
export const lastFrame = 137
export const pairs = [
 {id:'forehand-1', stroke:'forehand', sides:[
  {times:[16,16.45,16.733,17,17.55], focus:58},
  {times:[8.75,9.05,9.41,9.73,10.25], focus:64}
 ]},
 {id:'forehand-2', stroke:'forehand', sides:[
  {times:[8,8.5,8.75,9,9.85], focus:0},
  {times:[111.8,112.22,112.54,112.85,113.32], focus:45}
 ]},
 {id:'backhand-1', stroke:'backhand', sides:[
  {times:[13.4,13.8,14.05,14.43,15], focus:50},
  {times:[3.5,4,4.38,4.75,5.25], focus:46}
 ]},
 {id:'backhand-2', stroke:'backhand', sides:[
  {times:[5.5,6,6.18,6.5,7.25], focus:39},
  {times:[241.1,241.53,241.78,242.12,242.58], focus:32}
 ]}
]
export const clipName = (pair,i) => pair.id+'-'+['alcaraz','karatsev'][i]+'.mp4'
export const atPhase = (side,index) => contactFrame + Math.round((side.times[index]-side.times[2])*fps)

// Refined by inspecting the frames around each cut after encoding.
export function contactFor(pair, i) {
 const offsets = {'backhand-2':[-1,2], 'forehand-2':[0,-1]}
 return contactFrame + (offsets[pair.id]?.[i] ?? 0)
}
export function frameAt(pair,i,delta) {
 return Math.max(0,Math.min(lastFrame,contactFor(pair,i)+delta))
}
export function sourceTime(pair,i,frame) {
 return pair.sides[i].times[2]+(frame-contactFrame)/fps
}
