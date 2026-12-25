import { describe, expect, it } from 'vitest'
import { timeLeft } from './time-left'

const now = Date.parse('2026-12-25T12:00:00.000Z')
const inMinutes = (minutes: number) => timeLeft(new Date(now + minutes * 60_000).toISOString(), now)

describe('timeLeft', () => {
  it.each([
    [0.2, 'resta 1 minuto'],
    [1, 'resta 1 minuto'],
    [14.5, 'restam 15 minutos'],
    [59, 'restam 59 minutos'],
    [60, 'resta 1 hora'],
    [61, 'resta 1 hora e 1 minuto'],
    [85, 'resta 1 hora e 25 minutos'],
    [180, 'restam 3 horas'],
    [23 * 60 + 59, 'restam 23 horas e 59 minutos'],
    [24 * 60, 'resta 1 dia'],
    [25 * 60 + 10, 'resta 1 dia e 1 hora'],
    [47 * 60, 'resta 1 dia e 23 horas'],
    [48 * 60, 'restam 2 dias'],
    [16759, 'restam 11 dias'],
  ])('writes %s minutes as "%s"', (minutes, text) => {
    expect(inMinutes(minutes)).toBe(text)
  })
})
