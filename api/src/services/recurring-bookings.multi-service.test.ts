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

interface Created {
  serviceId: string
  scheduledAt: Date
  paymentStatus: string
  paymentAmountCents: number
  paymentExpiresAt: Date | null
  customerSubscriptionId?: string
}

const now = new Date('2026-08-09T12:00:00.000Z')
const subscription = {
  id: 'sub-1', status: 'ACTIVE', visitsUsed: 0,
  currentPeriodStart: new Date('2026-08-01T00:00:00.000Z'), currentPeriodEnd: new Date('2026-08-31T00:00:00.000Z'),
  plan: { includedVisits: 4, intervalDays: 30, serviceIds: ['cut', 'beard'] },
}

const run = async (includedVisits: number): Promise<{ created: Created[]; visits: number }> => {
  const created: Created[] = []
  let row = { ...subscription, plan: { ...subscription.plan, includedVisits } }
  const customerSubscription = {
    findUniqueOrThrow: async () => row,
    update: async ({ data }: { data: Partial<typeof row> }) => { row = { ...row, ...data } },
    updateMany: async () => { row = { ...row, visitsUsed: row.visitsUsed + 1 }; return { count: 1 } },
  }
  patch(prisma.recurringBooking, 'findMany', async () => [{
    id: 'rb-1', barbershopId: 'shop-1', userId: 'user-1', barberId: 'barber-1', weekday: 1, time: '10:00', serviceIds: ['cut', 'beard'],
    subscription: row,
    barbershop: {
      timezone: 'America/Sao_Paulo', depositType: 'FULL', depositValue: 0, commissionBps: 100, mercadoPagoSellerId: null,
      businessHours: [0, 1, 2, 3, 4, 5, 6].map((weekday) => ({ weekday, opensAt: '08:00', closesAt: '20:00', enabled: true })),
    },
    user: { email: null },
    barber: {},
  }])
  patch(prisma.recurringBookingOccurrence, 'findUnique', async () => null)
  // The database is free to return the services in another order.
  patch(prisma.service, 'findMany', async () => [
    { id: 'beard', name: 'Barba', duration: 30, priceCents: 3000 },
    { id: 'cut', name: 'Corte', duration: 45, priceCents: 5000 },
  ])
  for (const model of [prisma.appointment, prisma.holiday, prisma.barberSchedule, prisma.barberAbsence]) patch(model, 'findMany', async () => [])
  patch(prisma, '$transaction', async (fn: (tx: unknown) => Promise<unknown>) => fn({
    customerSubscription,
    appointment: { create: async ({ data }: { data: Created }) => { created.push(data); return { id: `apt-${created.length}` } } },
    recurringBookingOccurrence: { create: async () => ({}) },
  }))
  await processRecurringBookings(now)
  return { created, visits: row.visitsUsed }
}

const firstDate = (created: Created[]) => created.slice(0, 2).map((item) => [item.serviceId, item.scheduledAt.toISOString()])

test('a fixed slot books every service, one after the other, in the chosen order', async () => {
  const { created, visits } = await run(4)
  assert.equal(created.length, 8)
  assert.deepEqual(firstDate(created), [['cut', '2026-08-10T13:00:00.000Z'], ['beard', '2026-08-10T13:45:00.000Z']])
  assert.ok(created.every((item) => item.customerSubscriptionId === 'sub-1' && item.paymentStatus === 'NOT_REQUIRED'))
  assert.equal(visits, 4, 'haircut and beard on the same day are one visit')
})

test('without visits left, one deposit covers the whole slot and the other services expire with it', async () => {
  const { created } = await run(0)
  const [cut, beard] = created
  assert.deepEqual([cut!.paymentAmountCents, beard!.paymentAmountCents], [8000, 0])
  assert.deepEqual([cut!.paymentStatus, beard!.paymentStatus], ['PENDING', 'PENDING'])
  assert.deepEqual(beard!.paymentExpiresAt, cut!.paymentExpiresAt)
})
