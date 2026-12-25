const unit = (value: number, one: string, many: string) => `${value} ${value === 1 ? one : many}`

/**
 * Tempo que falta, na unidade que a pessoa usaria: "restam 12 minutos", "resta 1 hora e 25 minutos",
 * "restam 11 dias". Horas e dias arredondam para baixo, para nunca prometer mais prazo do que existe.
 */
export function timeLeft(deadline: string, now: number) {
  const minutes = Math.max(1, Math.ceil((new Date(deadline).getTime() - now) / 60_000))
  const hours = Math.floor(minutes / 60)
  const days = Math.floor(hours / 24)

  if (days >= 2) return `restam ${days} dias`
  const [main, rest] = days === 1
    ? [unit(1, 'dia', 'dias'), unit(hours % 24, 'hora', 'horas')]
    : hours > 0
      ? [unit(hours, 'hora', 'horas'), unit(minutes % 60, 'minuto', 'minutos')]
      : [unit(minutes, 'minuto', 'minutos'), '0']
  const verb = main.startsWith('1 ') ? 'resta' : 'restam'
  return rest.startsWith('0') ? `${verb} ${main}` : `${verb} ${main} e ${rest}`
}
