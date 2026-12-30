import { expect, test } from '@playwright/test'
import { loginAs, switchTo } from './helpers'

test('notificação de chegada do cliente: alerta no salão, aviso ao celular e responsivo', async ({ page }) => {
  await page.goto('/')
  await loginAs(page, 'barbeiro')

  // Botão de som no cabeçalho do dia deve estar acessível e alternável
  const soundButton = page.getByRole('button', { name: /alerta sonoro de chegada/i })
  await expect(soundButton).toBeVisible()
  await expect(soundButton).toHaveAttribute('aria-pressed', 'true')
  await soundButton.click()
  await expect(soundButton).toHaveAttribute('aria-pressed', 'false')
  await soundButton.click()
  await expect(soundButton).toHaveAttribute('aria-pressed', 'true')

  // Aciona chegada no primeiro atendimento da aba Agenda
  await page.getByRole('link', { name: 'Agenda' }).first().click()
  await expect(page).toHaveURL(/\/barbeiro\/agenda$/)
  const arrivalButton = page.getByRole('button', { name: 'Cliente chegou' }).first()
  await expect(arrivalButton).toBeVisible()
  await arrivalButton.click()

  // Volta para Hoje e valida o banner animado + badge Na recepção
  await page.getByRole('link', { name: 'Hoje' }).first().click()
  await expect(page.getByText('Cliente chegou no salão').first()).toBeVisible()
  await expect(page.getByText('Aviso enviado ao celular do barbeiro').first()).toBeVisible()

  // Verifica responsividade em 390px sem rolagem horizontal
  await page.setViewportSize({ width: 390, height: 844 })
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)
  expect(overflow).toBeLessThanOrEqual(1)

  // Verifica preferências de aviso em Ajustes
  await page.setViewportSize({ width: 1440, height: 1000 })
  await page.getByRole('link', { name: 'Ajustes' }).first().click()
  await expect(page.getByText('Cliente chegou (salão e celular)')).toBeVisible()
  await expect(page.getByRole('button', { name: 'Testar som' })).toBeVisible()

  // Verifica visão do cliente com o status de chegada avisada
  await switchTo(page, 'cliente')
  await expect(page.getByText('Chegada avisada').first()).toBeVisible()
})
