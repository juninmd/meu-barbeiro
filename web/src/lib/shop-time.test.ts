import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { formatDate } from './format'
import { addDays, formatInZone, shopZoneNotice, weekdayOf, zonedDay, zonedHour } from './shop-time'

const original = process.env.TZ
const shop = 'America/Sao_Paulo'
const appointment = '2026-08-03T17:00:00.000Z' // 14:00 em São Paulo, 02:00 do dia 4 em Tóquio

afterEach(() => { process.env.TZ = original })

describe.each(['America/Sao_Paulo', 'Asia/Tokyo', 'America/Los_Angeles'])('com o aparelho em %s', (device) => {
  beforeEach(() => { process.env.TZ = device })

  it('mostra o horário da barbearia', () => {
    expect(formatDate(appointment, shop)).toContain('14:00')
    expect(formatDate(appointment, shop)).toContain('03')
  })

  it('usa o dia e a hora da barbearia nas contas', () => {
    expect(zonedDay(appointment, shop)).toBe('2026-08-03')
    expect(zonedHour(appointment, shop)).toBe(14)
    // 23:30 em São Paulo já é dia seguinte em UTC.
    expect(zonedDay('2026-08-04T02:30:00.000Z', shop)).toBe('2026-08-03')
  })

  it('soma dias sem depender do fuso do aparelho', () => {
    expect(addDays('2026-12-31', 1)).toBe('2027-01-01')
    expect(addDays('2026-03-01', -1)).toBe('2026-02-28')
    expect(weekdayOf('2026-08-03')).toBe(1)
  })
})

describe('fuso inválido ou igual', () => {
  it('cai em São Paulo em vez de lançar', () => {
    expect(formatInZone(appointment, { hour: '2-digit', minute: '2-digit' }, 'Marte/Base')).toBe('14:00')
  })

  it('avisa só quando a hora do aparelho é outra', () => {
    process.env.TZ = 'Asia/Tokyo'
    expect(shopZoneNotice(shop, new Date(appointment))).toBe('Horários no fuso da barbearia, onde agora são 14:00.')
    process.env.TZ = 'America/Bahia' // outro nome, mesma hora
    expect(shopZoneNotice(shop, new Date(appointment))).toBeNull()
    expect(shopZoneNotice(undefined)).toBeNull()
  })
})
