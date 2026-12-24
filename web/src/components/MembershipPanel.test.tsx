// @vitest-environment jsdom
import { act } from 'react'
import { createRoot } from 'react-dom/client'
import { afterEach, expect, it, vi } from 'vitest'
import { repository } from '../lib/repository'
import type { Barber, CustomerSubscription, Service } from '../types'
import { MembershipPanel } from './MembershipPanel'

(globalThis as typeof globalThis & { IS_REACT_ACT_ENVIRONMENT: boolean }).IS_REACT_ACT_ENVIRONMENT = true

const services = [
  { id: 'cut', name: 'Corte', duration: 45, price: 50 },
  { id: 'beard', name: 'Barba', duration: 30, price: 30 },
  { id: 'color', name: 'Pigmentação', duration: 60, price: 90 },
] as Service[]
const barbers = [{ id: 'barber-1', name: 'Rafael' }] as Barber[]
const subscription = {
  id: 'sub-1', status: 'ACTIVE', visitsUsed: 0, currentPeriodEnd: '2026-08-31T00:00:00.000Z',
  plan: { name: 'Clube', includedVisits: 4, serviceIds: ['cut', 'beard'] },
} as unknown as CustomerSubscription

let root: ReturnType<typeof createRoot>
afterEach(() => { act(() => root.unmount()); document.body.innerHTML = ''; vi.restoreAllMocks() })

it('books a fixed slot with haircut and beard together', async () => {
  vi.spyOn(repository, 'membershipPlans').mockResolvedValue([])
  vi.spyOn(repository, 'recurringBookings').mockResolvedValue([])
  vi.spyOn(repository, 'customerSubscription').mockResolvedValue(subscription)
  const create = vi.spyOn(repository, 'createRecurringBooking').mockResolvedValue({} as never)
  const container = document.body.appendChild(document.createElement('div'))
  root = createRoot(container)
  await act(async () => root.render(<MembershipPanel mode="customer" services={services} barbers={barbers} />))

  const submit = () => [...container.querySelectorAll('button')].find((button) => button.textContent?.includes('Criar horário fixo'))!
  const boxes = [...container.querySelectorAll<HTMLInputElement>('input[type=checkbox]')]
  expect(boxes.map((box) => box.closest('label')?.textContent?.trim())).toEqual(['Corte', 'Barba'])
  expect(submit().disabled).toBe(true)

  act(() => boxes[0]!.click())
  act(() => boxes[1]!.click())
  expect(container.textContent).toContain('Corte, depois Barba · 75 min')
  await act(async () => submit().closest('form')!.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true })))
  expect(create).toHaveBeenCalledWith(expect.objectContaining({ serviceIds: ['cut', 'beard'] }))
})
