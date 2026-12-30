import { BellRing, Smartphone, Volume2, VolumeX, X } from 'lucide-react'
import { Button } from './ui/Button'
import type { Appointment } from '../types'
import { formatInZone } from '../lib/shop-time'

interface ArrivalAlertBannerProps {
  arrivals: Appointment[]
  soundEnabled: boolean
  timezone?: string
  onToggleSound: () => void
  onReplay: () => void
  onDismiss: (id: string) => void
}

export function ArrivalAlertBanner({
  arrivals,
  soundEnabled,
  timezone,
  onToggleSound,
  onReplay,
  onDismiss,
}: ArrivalAlertBannerProps) {
  if (arrivals.length === 0) return null

  return (
    <section
      className="grid gap-2.5"
      aria-label="Clientes aguardando no salão"
      aria-live="assertive"
      role="status"
    >
      {arrivals.map((appointment) => (
        <article
          key={appointment.id}
          className="arrival-banner flex flex-wrap items-center justify-between gap-3 rounded-card border border-brand/35 bg-tint p-4 text-ink shadow-card"
        >
          <div className="flex min-w-0 items-center gap-3">
            <span className="arrival-bell grid size-11 shrink-0 place-items-center rounded-2xl bg-brand text-on-brand shadow-sm" aria-hidden="true">
              <BellRing className="size-5" />
            </span>
            <div className="min-w-0">
              <p className="mb-0.5 flex items-center gap-2 text-xs font-bold text-tint-ink">
                <span className="live-dot" aria-hidden="true" />
                Cliente chegou no salão
                {appointment.arrivedAt && (
                  <span className="font-mono font-normal opacity-80">
                    · {formatInZone(appointment.arrivedAt, { hour: '2-digit', minute: '2-digit' }, timezone)}
                  </span>
                )}
              </p>
              <h3 className="truncate font-serif text-lg font-medium text-ink">
                {appointment.user.name}
              </h3>
              <p className="flex flex-wrap items-center gap-x-1.5 gap-y-0.5 text-xs text-muted">
                <span>{appointment.service.name}</span>
                <span className="max-sm:hidden" aria-hidden="true">·</span>
                <span className="inline-flex items-center gap-1 max-sm:w-full">
                  <Smartphone className="size-3.5" aria-hidden="true" />
                  Aviso enviado ao celular do barbeiro
                </span>
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 max-sm:w-full">
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={onReplay}
              className="max-sm:flex-1"
            >
              <Volume2 aria-hidden="true" />
              Tocar aviso
            </Button>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={onToggleSound}
              aria-pressed={soundEnabled}
              title={soundEnabled ? 'Silenciar alertas sonoros' : 'Ativar alertas sonoros'}
            >
              {soundEnabled ? <Volume2 aria-hidden="true" /> : <VolumeX aria-hidden="true" />}
              <span className="max-sm:sr-only">{soundEnabled ? 'Som ligado' : 'Mudo'}</span>
            </Button>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => onDismiss(appointment.id)}
              aria-label={`Dispensar aviso de ${appointment.user.name}`}
            >
              <X aria-hidden="true" />
              <span className="sr-only">Dispensar</span>
            </Button>
          </div>
        </article>
      ))}
    </section>
  )
}
