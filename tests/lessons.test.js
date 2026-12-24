import test from 'node:test'
import assert from 'node:assert/strict'
import {lessons} from '../docs/lessons.js'
import {swings, pose, marks, phaseAt, ballAt} from '../docs/motion.js'

test('lesson and phase coverage', () => {
  assert.equal(lessons.length, 8)
  assert.deepEqual(lessons.map(l => l.id), Object.keys(swings))
  assert.deepEqual(marks.map(phaseAt), [0, 1, 2, 3, 4])
  for (const lesson of lessons) {
    assert.equal(lesson.phases.length, 5)
    for (const row of lesson.phases) {
      assert.equal(row.length, 6)
      for (let i=0; i<6; i+=2) {
        assert.match(row[i], /[a-z]/i)
        assert.match(row[i+1], /[а-яё]/i)
      }
    }
  }
})

for (const {id} of lessons) test(id + ' produces finite poses and meets the ball at contact', () => {
  const p = pose(id, marks[2])
  const contact = p.center.clone().addScaledVector(p.face, .036)
  for (let frame=0; frame<=100; frame++) {
    const t=frame/100, current=pose(id,t)
    const ball=ballAt(id,t,contact)
    for (const point of [ball, current.center, ...Object.values(current.r), ...Object.values(current.l)]) {
      assert.ok(point.toArray().every(Number.isFinite))
    }
    if (t===marks[2]) assert.ok(Math.abs(ball.distanceTo(current.center)-.036)<1e-6)
  }
})
