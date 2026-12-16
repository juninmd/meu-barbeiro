import { Rating } from '@juninmd/sonido'
import { cn } from '../../lib/cn'

/** Estrelas somente leitura. `value` aceita decimais (média). */
export function Stars({ value, className, label }: { value: number; className?: string; label?: string }) {
  return <Rating value={value} label={label ?? 'Avaliação'} size={16} className={cn('sn-stars', className)} />
}

/** Seleção de nota de 1 a 5 (radiogroup do Sonido: setas do teclado, foco itinerante). */
export function StarInput({ value, onChange, name = 'Nota' }: { value: number; onChange: (value: number) => void; name?: string }) {
  return <Rating value={value} onChange={onChange} label={name} size={28} />
}

interface RatingSummaryProps {
  summary: { average: number; count: number; distribution: Record<1 | 2 | 3 | 4 | 5, number> }
  className?: string
}

/** Média grande, estrelas e barras por nota. Usado no painel de avaliações e na página pública. */
export function RatingSummary({ summary, className }: RatingSummaryProps) {
  return (
    <div className={cn('grid items-center gap-5 rounded-2xl bg-surface-2 p-5 sm:grid-cols-[auto_1fr]', className)}>
      <div className="text-center">
        <strong className="block font-serif text-5xl leading-none tabular-nums">{summary.average.toFixed(1)}</strong>
        <Stars value={summary.average} className="mt-2" />
        <small className="mt-1 block text-sm text-muted">{summary.count} {summary.count === 1 ? 'avaliação' : 'avaliações'}</small>
      </div>
      <ul className="grid gap-1.5" aria-label="Distribuição das notas">
        {([5, 4, 3, 2, 1] as const).map((star) => (
          <li key={star} className="flex items-center gap-2 text-xs text-muted">
            <span className="w-3 text-right tabular-nums" aria-hidden="true">{star}</span>
            <span className="h-2 flex-1 overflow-hidden rounded-full bg-paper-deep" aria-hidden="true">
              <span className="block h-full rounded-full bg-brand" style={{ width: `${summary.count ? (summary.distribution[star] / summary.count) * 100 : 0}%` }} />
            </span>
            <span className="w-5 tabular-nums" aria-hidden="true">{summary.distribution[star]}</span>
            <span className="sr-only">{star} {star === 1 ? 'estrela' : 'estrelas'}: {summary.distribution[star]}</span>
          </li>
        ))}
      </ul>
    </div>
  )
}
