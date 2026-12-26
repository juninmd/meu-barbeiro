// @vitest-environment jsdom
import { act } from 'react'
import { createRoot } from 'react-dom/client'
import { afterEach, describe, expect, it } from 'vitest'
import { InsightsPanel } from './InsightsPanel'
import type { Appointment } from '../../types'

(globalThis as typeof globalThis & { IS_REACT_ACT_ENVIRONMENT: boolean }).IS_REACT_ACT_ENVIRONMENT = true

const roots: ReturnType<typeof createRoot>[] = []

afterEach(() => {
  roots.forEach((root) => act(() => root.unmount()))
  roots.length = 0
  document.body.innerHTML = ''
})

const at = (hour: number) => ({
  id: `a-${hour}`, userId: 'u1', status: 'CONFIRMED', scheduledAt: new Date(2026, 10, 10, hour).toISOString(), service: { price: 50 },
}) as unknown as Appointment

const headers = (appointments: Appointment[], timezone?: string) => {
  const container = document.createElement('div')
  document.body.append(container)
  const root = createRoot(container)
  roots.push(root)
  act(() => root.render(<InsightsPanel appointments={appointments} timezone={timezone} />))
  return [...container.querySelectorAll('#occupancy-title ~ * thead th, thead th')].map((th) => th.textContent?.trim()).filter((text) => text?.endsWith('h'))
}

describe('InsightsPanel occupancy heatmap', () => {
  it('keeps the default 9h-20h grid', () => {
    const hours = headers([at(10)])
    expect(hours[0]).toBe('9h')
    expect(hours.at(-1)).toBe('20h')
  })

  it('widens the grid for appointments outside the default hours', () => {
    const hours = headers([at(7), at(22)])
    expect(hours[0]).toBe('7h')
    expect(hours.at(-1)).toBe('22h')
  })

  it('groups by the shop hour, not the device hour', () => {
    // 02:00 UTC é 23h em São Paulo e 11h em Tóquio.
    const night = { ...at(10), scheduledAt: '2026-11-11T02:00:00.000Z' }
    expect(headers([night], 'America/Sao_Paulo').at(-1)).toBe('23h')
    expect(headers([night], 'Asia/Tokyo').at(-1)).toBe('20h')
  })
})
