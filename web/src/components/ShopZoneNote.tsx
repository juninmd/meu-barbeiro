import { Globe2 } from 'lucide-react'
import { cn } from '../lib/cn'
import { shopZoneNotice } from '../lib/shop-time'

/** Só aparece quando o relógio do aparelho não bate com o da barbearia. */
export function ShopZoneNote({ timezone, className }: { timezone?: string; className?: string }) {
  const notice = shopZoneNotice(timezone)
  if (!notice) return null
  return <p className={cn('flex items-center gap-2 text-xs text-muted [&_svg]:size-4 [&_svg]:shrink-0', className)}><Globe2 aria-hidden="true" /> {notice}</p>
}
