import { calculateCommissionCents, calculateDepositCents } from '../domain/billing.js'
import { membershipBenefit, nextRecurringDates, normalizeSubscriptionPeriod } from '../lib/customer-membership.js'
import { mercadoPagoClient, sellerAccessToken } from '../lib/mercado-pago-config.js'
import { prisma } from '../lib/prisma.js'
import { dateAtLocalTime, validateAppointmentSchedule } from '../lib/schedule.js'

export async function processRecurringBookings(now = new Date()): Promise<{ created: number; pending: number; skipped: number }> {
  const bookings = await prisma.recurringBooking.findMany({
    where: { active: true, subscription: { status: 'ACTIVE' } },
    include: { subscription: { include: { plan: true } }, barbershop: { include: { businessHours: true } }, user: true, barber: true },
  })
  const result = { created: 0, pending: 0, skipped: 0 }
  for (const booking of bookings) {
    for (const date of nextRecurringDates(now, booking.weekday, 4, booking.barbershop.timezone)) {
      const scheduledAt = dateAtLocalTime(date.toISOString().slice(0, 10), booking.time, booking.barbershop.timezone)
      if (scheduledAt <= now) { result.skipped += 1; continue }
      const existing = await prisma.recurringBookingOccurrence.findUnique({
        where: { recurringBookingId_scheduledAt: { recurringBookingId: booking.id, scheduledAt } },
      })
      if (existing) { result.skipped += 1; continue }
      const activeServices = await prisma.service.findMany({
        where: { barbershopId: booking.barbershopId, id: { in: booking.serviceIds }, active: true },
      })
      // The database returns any order; the chair follows the order the customer chose.
      const services = [...new Set(booking.serviceIds)].flatMap((id) => activeServices.find((service) => service.id === id) ?? [])
      if (services.length !== new Set(booking.serviceIds).size) {
        await recordPending(booking, scheduledAt, 'Um serviço do horário fixo não está mais disponível', now)
        result.pending += 1
        continue
      }
      const [scheduled, holidays, schedule, absences] = await Promise.all([
        prisma.appointment.findMany({
          where: { barbershopId: booking.barbershopId, barberId: booking.barberId, status: { in: ['PENDING', 'CONFIRMED'] } },
          include: { service: true },
        }),
        prisma.holiday.findMany({ where: { barbershopId: booking.barbershopId }, select: { date: true, description: true } }),
        prisma.barberSchedule.findMany({ where: { barbershopId: booking.barbershopId, barberId: booking.barberId } }),
        prisma.barberAbsence.findMany({ where: { barbershopId: booking.barbershopId, barberId: booking.barberId } }),
      ])
      const duration = services.reduce((total, service) => total + service.duration, 0)
      const error = validateAppointmentSchedule({
        scheduledAt, duration, timezone: booking.barbershop.timezone, businessHours: booking.barbershop.businessHours,
        holidays, barberSchedule: schedule, absences,
        scheduled: scheduled.map((item) => ({ id: item.id, scheduledAt: item.scheduledAt, duration: item.service.duration })),
        now,
      })
      if (error) {
        const reason = error.code === 'conflict' ? 'Conflito com agendamento avulso já existente' : error.message
        await recordPending(booking, scheduledAt, reason, now)
        result.pending += 1
        continue
      }
      const depositPolicy = { type: booking.barbershop.depositType, value: booking.barbershop.depositValue }
      const priceCents = services.reduce((total, service) => total + service.priceCents, 0)
      // One transaction: a failed insert must not keep the visit, or every 5-minute retry would consume another one.
      const { appointment, paymentAmountCents } = await prisma.$transaction(async (tx) => {
        // Read again for each date: the visit counter and the period move with every slot created in this loop.
        const subscription = await tx.customerSubscription.findUniqueOrThrow({ where: { id: booking.subscription.id }, include: { plan: true } })
        const period = normalizeSubscriptionPeriod(subscription, subscription.plan.intervalDays, now)
        if (period.currentPeriodStart.getTime() !== subscription.currentPeriodStart.getTime()) {
          await tx.customerSubscription.update({ where: { id: subscription.id }, data: period })
        }
        const benefit = membershipBenefit({ ...subscription, ...period }, subscription.plan, services[0]!.id, now)
        const covered = benefit.covered && (await tx.customerSubscription.updateMany({
          where: { id: subscription.id, status: 'ACTIVE', visitsUsed: period.visitsUsed }, data: { visitsUsed: { increment: 1 } },
        })).count === 1
        const paymentAmountCents = covered ? 0 : calculateDepositCents(priceCents, depositPolicy)
        const appointment = await tx.appointment.create({
          data: {
            barbershopId: booking.barbershopId, userId: booking.userId, barberId: booking.barberId,
            serviceId: services[0]!.id, scheduledAt, status: 'PENDING', recurringBookingId: booking.id,
            ...(covered ? { customerSubscriptionId: subscription.id } : {}),
            paymentStatus: paymentAmountCents > 0 ? 'PENDING' : 'NOT_REQUIRED', paymentAmountCents,
            commissionCents: paymentAmountCents > 0 ? calculateCommissionCents(priceCents, booking.barbershop.commissionBps) : 0,
            paymentExpiresAt: paymentAmountCents > 0 ? new Date(scheduledAt.getTime() - 60 * 60_000) : null,
          },
        })
        // The first appointment carries the visit and the deposit of the whole slot. The others hold their time
        // right after it, and while a deposit is due they expire and get approved together with the first.
        let startsAt = scheduledAt.getTime() + services[0]!.duration * 60_000
        for (const service of services.slice(1)) {
          await tx.appointment.create({
            data: {
              barbershopId: booking.barbershopId, userId: booking.userId, barberId: booking.barberId,
              serviceId: service.id, scheduledAt: new Date(startsAt), status: 'PENDING', recurringBookingId: booking.id,
              ...(covered ? { customerSubscriptionId: booking.subscription.id } : {}),
              paymentStatus: paymentAmountCents > 0 ? 'PENDING' : 'NOT_REQUIRED', paymentAmountCents: 0, commissionCents: 0,
              paymentExpiresAt: paymentAmountCents > 0 ? new Date(scheduledAt.getTime() - 60 * 60_000) : null,
            },
          })
          startsAt += service.duration * 60_000
        }
        await tx.recurringBookingOccurrence.create({
          data: { barbershopId: booking.barbershopId, recurringBookingId: booking.id, scheduledAt, status: 'CREATED', appointmentId: appointment.id },
        })
        return { appointment, paymentAmountCents }
      })
      if (paymentAmountCents > 0 && booking.barbershop.mercadoPagoSellerId) {
        const checkout = await mercadoPagoClient().createMarketplaceCheckout({
          sellerAccessToken: await sellerAccessToken(booking.barbershop), appointmentId: appointment.id,
          serviceName: services.map((service) => service.name).join(' + '), servicePriceCents: priceCents,
          depositPolicy, ...(booking.user.email ? { payerEmail: booking.user.email } : {}),
          frontendBaseUrl: process.env.FRONTEND_URL || 'http://localhost:5173',
          webhookUrl: `${process.env.API_PUBLIC_URL || 'http://localhost:3333'}/billing/mercado-pago/webhook`,
        })
        await prisma.appointment.update({ where: { id: appointment.id }, data: { mercadoPagoPreferenceId: checkout.id } })
        await enqueueMessage(booking.barbershopId, booking.userId, `Seu horário fixo excedeu as visitas incluídas. Pague o sinal: ${checkout.initPoint}`, `recurring-payment:${appointment.id}`, now)
      }
      result.created += 1
    }
  }
  return result
}

async function recordPending(
  booking: { id: string; barbershopId: string; userId: string; barberId: string },
  scheduledAt: Date,
  reason: string,
  now: Date,
): Promise<void> {
  await prisma.recurringBookingOccurrence.create({
    data: { barbershopId: booking.barbershopId, recurringBookingId: booking.id, scheduledAt, status: 'PENDING', reason },
  })
  const message = `Horário fixo não criado para ${scheduledAt.toISOString()}: ${reason}. Entre em contato para remarcar.`
  await Promise.all([
    enqueueMessage(booking.barbershopId, booking.userId, message, `recurring-failure:${booking.id}:${scheduledAt.toISOString()}:customer`, now),
    enqueueMessage(booking.barbershopId, booking.barberId, message, `recurring-failure:${booking.id}:${scheduledAt.toISOString()}:barber`, now),
  ])
}

async function enqueueMessage(barbershopId: string, recipientId: string, message: string, key: string, now: Date): Promise<void> {
  await prisma.appointmentReminder.create({
    data: { recipientId, barbershopId, kind: 'staff:recurring-booking', channel: 'telegram', deduplicationKey: key, message, availableAt: now, sentAt: now },
  })
}
