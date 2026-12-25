import { expect, test } from '@playwright/test'
import { loginAs } from './helpers'

test('no celular o mês cabe na tela e o dia tocado aparece sem rolar', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.clock.setFixedTime(new Date('2026-07-17T12:00:00-03:00'))
  await page.goto('/')
  await page.evaluate(() => localStorage.clear())
  await page.reload()
  await loginAs(page, 'barbeiro')
  await page.goto('/barbeiro/agenda')

  const days = page.locator('button[aria-pressed]').filter({ hasText: /de julho de 2026/, visible: true })
  await expect(days).toHaveCount(31)
  const first = (await days.first().boundingBox())!
  const last = (await days.last().boundingBox())!
  expect(last.y + last.height - first.y, 'altura do mês').toBeLessThan(500)

  await page.getByRole('heading', { name: 'Calendário da agenda' }).evaluate((element) => element.scrollIntoView())
  await days.filter({ hasText: '18 de julho de 2026' }).click()
  const detail = page.getByRole('region', { name: '18 de julho de 2026' })
  await expect(detail.getByText('Lucas Rocha')).toBeInViewport()

  await page.keyboard.press('ArrowLeft')
  await expect(days.filter({ hasText: '17 de julho de 2026' })).toBeFocused()
})
