const fallbackZone = 'America/Sao_Paulo'

/** Formata no fuso da barbearia. Fuso ausente usa o do aparelho; fuso inválido cai em São Paulo em vez de derrubar a tela. */
export function formatInZone(value: string | Date, options: Intl.DateTimeFormatOptions, timeZone?: string) {
  const date = new Date(value)
  try {
    return new Intl.DateTimeFormat('pt-BR', { ...options, timeZone }).format(date)
  } catch {
    return new Intl.DateTimeFormat('pt-BR', { ...options, timeZone: fallbackZone }).format(date)
  }
}

/** Dia civil ("2026-08-03") em que o instante cai na barbearia. */
export function zonedDay(value: string | Date, timeZone?: string) {
  const [day, month, year] = formatInZone(value, { day: '2-digit', month: '2-digit', year: 'numeric' }, timeZone).split('/')
  return `${year}-${month}-${day}`
}

export const zonedHour = (value: string | Date, timeZone?: string) =>
  Number(formatInZone(value, { hour: '2-digit', hourCycle: 'h23' }, timeZone))

/** Soma dias a um dia civil sem passar pelo fuso do aparelho. */
export const addDays = (day: string, amount: number) =>
  new Date(Date.parse(`${day}T12:00:00Z`) + amount * 86_400_000).toISOString().slice(0, 10)

export const weekdayOf = (day: string) => new Date(`${day}T12:00:00Z`).getUTCDay()

/** Aviso para quem abre o app com o relógio em outro fuso; nulo quando a hora da barbearia é a mesma do aparelho. */
export function shopZoneNotice(timeZone?: string, now = new Date()) {
  const clock = (zone?: string) => formatInZone(now, { dateStyle: 'short', timeStyle: 'short' }, zone)
  if (!timeZone || clock(timeZone) === clock()) return null
  return `Horários no fuso da barbearia, onde agora são ${formatInZone(now, { hour: '2-digit', minute: '2-digit' }, timeZone)}.`
}
