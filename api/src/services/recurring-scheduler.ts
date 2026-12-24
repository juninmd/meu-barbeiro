import { logger } from '../lib/logger.js'
import { processRecurringBookings } from './recurring-bookings.service.js'

const INTERVAL_MS = 5 * 60_000

/**
 * Marca na agenda os próximos horários fixos. Roda sempre: o cliente paga o plano pelo horário,
 * então isso não pode depender do Telegram nem dos lembretes estarem ligados.
 */
export function startRecurringBookingsScheduler(processBookings: () => ReturnType<typeof processRecurringBookings> = processRecurringBookings, intervalMs = INTERVAL_MS): () => void {
  let running = false
  const run = async () => {
    if (running) return
    running = true
    try {
      const { created, pending } = await processBookings()
      if (created || pending) logger.info('recurring-bookings.processed', { created, pending })
    } catch (error) {
      logger.error('recurring-bookings.failed', { error })
    } finally {
      running = false
    }
  }
  void run()
  const interval = setInterval(() => void run(), intervalMs)
  interval.unref()
  return () => clearInterval(interval)
}
