import type { Prisma } from '@prisma/client'

/** Business refusal raised inside a booking transaction: rolls it back and becomes the HTTP response. */
export class BookingError extends Error {
  constructor(public readonly status: number, message: string) {
    super(message)
    this.name = 'BookingError'
  }
}

/** The slot was free when the client looked, but another booking overlaps it now. */
export class SlotTakenError extends BookingError {
  constructor(message: string) {
    super(409, message)
  }
}

interface ScheduleError { code: string; message: string }

export const refuse = (error: ScheduleError): BookingError => (
  error.code === 'conflict' ? new SlotTakenError(error.message) : new BookingError(400, error.message)
)

/**
 * Serializes writes to one barber's agenda until the transaction ends. Take it before reading the
 * agenda, in a READ COMMITTED transaction: a wider snapshot would predate the wait and miss the
 * booking that the previous holder has just committed.
 */
export async function lockBarberAgenda(tx: Prisma.TransactionClient, barberId: string): Promise<void> {
  await tx.$executeRaw`SELECT pg_advisory_xact_lock(hashtextextended(${barberId}, 0))`
}

/** Appointments that hold a slot of the barber: active ones, except deposits that expired unpaid. */
export async function blockingAppointments(
  tx: Prisma.TransactionClient,
  barbershopId: string,
  barberId: string,
  now = new Date(),
): Promise<Array<{ id: string; scheduledAt: Date; duration: number }>> {
  const scheduled = await tx.appointment.findMany({
    where: {
      barbershopId,
      barberId,
      status: { in: ['PENDING', 'CONFIRMED'] },
      OR: [{ paymentStatus: { not: 'PENDING' } }, { paymentExpiresAt: { gt: now } }],
    },
    include: { service: true },
  })
  return scheduled.map((item) => ({ id: item.id, scheduledAt: item.scheduledAt, duration: item.service.duration }))
}
