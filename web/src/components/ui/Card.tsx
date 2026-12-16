import { cn } from '../../lib/cn'
import { PageHeading } from './Page'

export const cardStyles = 'animate-[fade-in_.5s_cubic-bezier(.22,1,.36,1)_both] rounded-card border border-line bg-surface p-5 shadow-card sm:p-7'

type CardProps = React.HTMLAttributes<HTMLElement> & { as?: 'section' | 'article' | 'form' | 'div'; onSubmit?: React.FormEventHandler<HTMLElement>; noValidate?: boolean }

export function Card({ as: Tag = 'div', className, ...props }: CardProps) {
  return <Tag className={cn(cardStyles, className)} {...props} />
}

/** Cabeçalho de página das telas de conta, admin e design system: o mesmo do painel (PageHeading). */
export function PageHeader({ eyebrow, title, children }: { eyebrow: string; title: string; children?: React.ReactNode }) {
  return <PageHeading eyebrow={eyebrow} title={title} className="mb-6 sm:mb-8">{children}</PageHeading>
}
