import assert from 'node:assert/strict'
import test, { afterEach } from 'node:test'
import { prisma } from '../lib/prisma.js'
import { processRecurringBookings } from './recurring-bookings.service.js'

type Model = Record<string, unknown>
const patched: Array<[Model, string, unknown]> = []
const patch = (target: object, key: string, value: unknown) => {
  patched.push([target as Model, key, (target as Model)[key]])
  Object.defineProperty(target, key, { configurable: true, value })
}
afterEach(() => {
  for (const [target, key, value] of patched.splice(0).reverse()) Object.defineProperty(target, key, { configurable: true, value })
})

const now = new Date('2026-08-09T12:00:00.000Z')
const booking = {
  id: 'rb-1', barbershopId: 'shop-1', userId: 'user-1', barberId: 'barber-1', weekday: 1, time: '10:00', serviceIds: ['svc-1'],
  subscription: {
    id: 'sub-1', status: 'ACTIVE', visitsUsed: 0,
    currentPeriodStart: new Date('2026-08-01T00:00:00.000Z'), currentPeriodEnd: new Date('2026-08-31T00:00:00.000Z'),
    plan: { includedVisits: 4, intervalDays: 30, serviceIds: ['svc-1'] },
  },
  barbershop: {
    timezone: 'America/Sao_Paulo', depositType: 'NONE', depositValue: 0, commissionBps: 0, mercadoPagoSellerId: null,
    businessHours: [0, 1, 2, 3, 4, 5, 6].map((weekday) => ({ weekday, opensAt: '08:00', closesAt: '20:00', enabled: true })),
  },
  user: { email: null },
  barber: {},
}

type Subscription = typeof booking.subscription

const setup = (insertFails: boolean, subscription: Partial<Subscription> = {}, plan: Partial<Subscription['plan']> = {}) => {
  let row: Subscription = { ...booking.subscription, ...subscription, plan: { ...booking.subscription.plan, ...plan } }
  const committed = { visits: row.visitsUsed, occurrences: 0, covered: [] as boolean[] }
  const empty = async () => []
  patch(prisma.recurringBooking, 'findMany', async () => [{ ...booking, subscription: row }])
  patch(prisma.recurringBookingOccurrence, 'findUnique', async () => null)
  patch(prisma.service, 'findMany', async () => [{ id: 'svc-1', name: 'Corte', duration: 30, priceCents: 5000 }])
  for (const model of [prisma.appointment, prisma.holiday, prisma.barberSchedule, prisma.barberAbsence]) patch(model, 'findMany', empty)
  // Fake transaction: writes made through tx only count once the callback resolves.
  patch(prisma, '$transaction', async (fn: (tx: unknown) => Promise<unknown>) => {
    let draft = row
    const covered: boolean[] = []
    const tx = {
      customerSubscription: {
        findUniqueOrThrow: async () => draft,
        update: async ({ data }: { data: Partial<Subscription> }) => { draft = { ...draft, ...data } },
        updateMany: async ({ where }: { where: { visitsUsed: number } }) => {
          if (where.visitsUsed !== draft.visitsUsed) return { count: 0 }
          draft = { ...draft, visitsUsed: draft.visitsUsed + 1 }
          return { count: 1 }
        },
      },
      appointment: {
        create: async ({ data }: { data: { customerSubscriptionId?: string } }) => {
          if (insertFails) throw new Error('connection reset')
          covered.push(Boolean(data.customerSubscriptionId))
          return { id: 'apt-1' }
        },
      },
      recurringBookingOccurrence: { create: async () => ({}) },
    }
    const result = await fn(tx)
    row = draft
    committed.visits = row.visitsUsed
    committed.occurrences += 1
    committed.covered.push(...covered)
    return result
  })
  return committed
}

test('a failed appointment insert does not consume an included visit (the next run would charge it again)', async () => {
  const committed = setup(true)
  await assert.rejects(processRecurringBookings(now), /connection reset/)
  assert.deepEqual(committed, { visits: 0, occurrences: 0, covered: [] })
})

test('a successful run keeps the visit and the occurrence of each created slot', async () => {
  const committed = setup(false)
  assert.equal((await processRecurringBookings(now)).created, 4)
  assert.deepEqual(committed, { visits: 4, occurrences: 4, covered: [true, true, true, true] })
})

test('the plan covers its included visits and only the exceeding slot is charged', async () => {
  const committed = setup(false, {}, { includedVisits: 3 })
  await processRecurringBookings(now)
  assert.deepEqual(committed.covered, [true, true, true, false])
})

test('a renewed period starts the visit counter once, not once per slot', async () => {
  const lastPeriod = { currentPeriodStart: new Date('2026-07-01T00:00:00.000Z'), currentPeriodEnd: new Date('2026-07-31T00:00:00.000Z') }
  const committed = setup(false, { ...lastPeriod, visitsUsed: 2 }, { includedVisits: 2 })
  await processRecurringBookings(now)
  assert.deepEqual(committed.covered, [true, true, false, false])
  assert.equal(committed.visits, 2)
})
