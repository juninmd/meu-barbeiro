import assert from 'node:assert/strict'
import test from 'node:test'
import { setTimeout as wait } from 'node:timers/promises'
import { startRecurringBookingsScheduler } from './recurring-scheduler.js'

const result = { created: 0, pending: 0, skipped: 0 }

test('marca os horários fixos assim que a API sobe', async () => {
  let runs = 0
  const stop = startRecurringBookingsScheduler(async () => { runs += 1; return result }, 60_000)
  stop()
  await wait(0)
  assert.equal(runs, 1)
})

test('uma falha não para as próximas rodadas', async () => {
  let runs = 0
  const stop = startRecurringBookingsScheduler(async () => {
    runs += 1
    if (runs === 1) throw new Error('banco fora')
    return result
  }, 5)
  await wait(60)
  stop()
  assert.ok(runs > 1, `rodou ${runs} vez(es)`)
})

test('não começa uma rodada enquanto a anterior não termina', async () => {
  let runs = 0
  let finish = () => {}
  const stop = startRecurringBookingsScheduler(() => {
    runs += 1
    return new Promise((resolve) => { finish = () => resolve(result) })
  }, 5)
  await wait(40)
  assert.equal(runs, 1)
  stop()
  finish()
})
