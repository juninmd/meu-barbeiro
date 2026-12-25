import assert from 'node:assert/strict'
import { after, before, describe, it } from 'node:test'
import express from 'express'

// Needs a migrated, disposable Postgres:
//   TEST_DATABASE_URL=postgresql://... pnpm --filter api exec tsx --test src/routes/appointments.race.routes.test.ts
const databaseUrl = process.env.TEST_DATABASE_URL
if (databaseUrl) process.env.DATABASE_URL = databaseUrl
const { prisma } = await import('../lib/prisma.js')
const { errorHandler } = await import('../middleware/errors.js')
const { appointmentsRoutes } = await import('./appointments.routes.js')

const slug = `race-test-${process.pid}`
const rounds = 20

describe('simultaneous bookings on Postgres', { skip: !databaseUrl }, () => {
  let shopId = ''
  let serviceId = ''
  let users: Array<{ id: string; role: string }> = []
  let server: ReturnType<ReturnType<typeof express>['listen']>

  before(async () => {
    const shop = await prisma.barbershop.create({
      data: {
        slug, name: 'Race', address: 'Rua Teste, 1', subscriptionStatus: 'ACTIVE', depositType: 'NONE',
        businessHours: { create: Array.from({ length: 7 }, (_, weekday) => ({ weekday, opensAt: '09:00', closesAt: '20:00', enabled: true })) },
      },
    })
    shopId = shop.id
    serviceId = (await prisma.service.create({ data: { barbershopId: shopId, name: 'Corte', duration: 30, priceCents: 5_000 } })).id
    users = []
    for (const role of ['BARBER', 'CUSTOMER', 'CUSTOMER'] as const) users.push(await prisma.user.create({ data: { name: role, role } }))
    await prisma.membership.create({ data: { barbershopId: shopId, userId: users[0]!.id, role: 'OWNER' } })

    const app = express()
    app.use(express.json())
    app.use((req, _res, next) => { req.user = users.find((user) => user.id === req.header('x-user')) as Express.User; next() })
    app.use('/appointments', appointmentsRoutes)
    app.use(errorHandler)
    server = app.listen(0, '127.0.0.1')
    await new Promise<void>((resolve) => server.once('listening', resolve))
  })

  after(async () => {
    server.close()
    await prisma.barbershop.delete({ where: { id: shopId } })
    await prisma.user.deleteMany({ where: { id: { in: users.map((user) => user.id) } } })
    await prisma.$disconnect()
  })

  const send = async (user: number, method: string, path: string, body: object) => {
    const address = server.address()
    assert(address && typeof address !== 'string')
    const response = await fetch(`http://127.0.0.1:${address.port}/appointments${path}`, {
      method,
      headers: { 'content-type': 'application/json', 'x-user': users[user]!.id, 'x-barbershop-slug': slug },
      body: JSON.stringify(body),
    })
    return response.status
  }
  const slot = (round: number, hour: number) => new Date(Date.UTC(2099, 0, 5 + round, hour)).toISOString()
  const book = (user: number, scheduledAt: string) => send(user, 'POST', '', { barberId: users[0]!.id, serviceId, scheduledAt })

  it('accepts one booking and refuses the other, every time', async () => {
    for (let round = 0; round < rounds; round += 1) {
      const at = slot(round, 13)
      assert.deepEqual((await Promise.all([book(1, at), book(2, at)])).sort(), [201, 409])
    }
  })

  it('does not let a walk-in or a reschedule land on a slot being booked', async () => {
    for (let round = 0; round < rounds; round += 1) {
      const walkIn = slot(round, 15)
      const statuses = await Promise.all([
        book(1, walkIn),
        send(0, 'POST', '/walk-in', { barberId: users[0]!.id, serviceId, scheduledAt: walkIn, userId: users[2]!.id }),
      ])
      assert.deepEqual(statuses.sort(), [201, 409])

      const other = await prisma.appointment.create({
        data: { barbershopId: shopId, userId: users[2]!.id, barberId: users[0]!.id, serviceId, status: 'CONFIRMED', scheduledAt: new Date(slot(round, 20)) },
      })
      const target = slot(round, 17)
      const moved = await Promise.all([book(1, target), send(2, 'PATCH', `/${other.id}`, { scheduledAt: target })])
      assert.equal(moved.filter((status) => status === 409).length, 1)
    }
  })
})
