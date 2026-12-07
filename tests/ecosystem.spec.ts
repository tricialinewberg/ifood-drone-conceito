import { expect, test } from '@playwright/test'
import type { Page } from '@playwright/test'
import AxeBuilder from '@axe-core/playwright'
import { applyEvent, emptyWorkspace } from '../src/ecosystem/domain'
import type { Action, Actor, Workspace } from '../src/ecosystem/domain'

async function place(page: Page) {
  await page.goto('/?demo=consumer')
  await page.getByLabel('Local de recebimento').selectOption('jardim')
  await page.getByRole('button', { name: 'Aumentar quantidade de Burger da Casa' }).click()
  await page.getByRole('button', { name: 'Ver sacola' }).click()
  await page.getByRole('button', { name: 'Ir para checkout' }).click()
  await page.getByRole('checkbox').check()
  await page.getByRole('button', { name: 'Confirmar pedido simulado' }).click()
  return page.getByText(/Pedido DR-[0-9A-F]+/).innerText()
}

async function prepare(page: Page) {
  await page.goto('/?demo=restaurant')
  await page.getByRole('button', { name: 'Iniciar preparação' }).click()
  await expect(page.getByRole('button', { name: 'Disponibilizar pedido' })).toBeDisabled()
  for (const name of ['Embalagem lacrada', 'Pedido identificado', 'Carga compatível no cenário']) {
    const check = page.getByLabel(name)
    await check.click()
    await expect(check).toBeChecked()
  }
  await page.getByRole('button', { name: 'Disponibilizar pedido' }).click()
  await expect(page.getByRole('row').filter({ hasText: 'Pronto para coleta' })).toBeVisible()
}

test('um pedido persiste e percorre consumidor, restaurante e operação em três abas', async ({ page, context }) => {
  const id = (await place(page)).replace('Pedido ', '')
  const restaurant = await context.newPage()
  const ops = await context.newPage()
  await ops.goto('/?demo=operations')
  await expect(ops.getByRole('heading', { name: id })).toBeVisible()
  await prepare(restaurant)
  await expect(page.getByRole('heading', { name: 'Pronto para coleta' })).toBeVisible()
  await ops.getByRole('button', { name: 'Registrar coleta simulada' }).click()
  await ops.getByRole('button', { name: 'Registrar início do transporte' }).click()
  await ops.getByRole('button', { name: 'Registrar liberação segura' }).click()
  await page.reload()
  await expect(page.getByRole('heading', { name: 'Disponível para recebimento seguro' })).toBeVisible()
  await expect(page.getByRole('button', { name: 'Confirmar recebimento' })).toBeDisabled()
  await page.getByLabel('Já retirei o pacote após a liberação.').check()
  await page.getByRole('button', { name: 'Confirmar recebimento' }).click()
  await expect(restaurant.getByRole('row').filter({ hasText: id })).toContainText('Recebido')
  await expect(ops.getByRole('row').filter({ hasText: id })).toContainText('Recebido')
  await ops.getByRole('button', { name: 'Frota e análise' }).click()
  await expect(ops.getByRole('heading', { name: 'Indicadores da sessão' })).toBeVisible()
  await ops.goto('/?demo=ecosystem')
  await ops.getByRole('button', { name: 'Reiniciar ecossistema' }).click()
  await ops.getByRole('button', { name: 'Confirmar reinicialização' }).click()
  await expect(page.getByRole('heading', { name: 'Casa do Sabor' })).toBeVisible()
})

test('ocorrência de recebimento invalida a liberação e exige nova liberação', async ({ page, context }) => {
  await place(page)
  const role = await context.newPage()
  await prepare(role)
  await role.goto('/?demo=operations')
  for (const name of ['Registrar coleta simulada', 'Registrar início do transporte', 'Registrar liberação segura']) {
    await role.getByRole('button', { name }).click()
  }
  await expect(page.getByRole('heading', { name: 'Disponível para recebimento seguro' })).toBeVisible()
  await role.getByLabel('Tipo de ocorrência').selectOption('absent')
  await role.getByRole('button', { name: 'Registrar ocorrência' }).click()
  await expect(page.getByRole('heading', { name: 'Entrega interrompida' })).toBeVisible()
  await expect(page.getByRole('button', { name: 'Aceitar entrega convencional' })).toHaveCount(0)
  await role.getByLabel('Decisão simulada de recuperação').fill('Disponibilidade do destino reavaliada no cenário.')
  await role.getByRole('button', { name: 'Registrar recuperação' }).click()
  await expect(page.getByRole('heading', { name: 'Em transporte aéreo' })).toBeVisible()
  await expect(page.getByRole('button', { name: 'Confirmar recebimento' })).toHaveCount(0)
})

test('versões, duplicatas, ações por papel e reembolso separado', () => {
  let workspace: Workspace = emptyWorkspace
  const event = (actor: Actor, action: Action, version: number, id = String(version)) =>
    ({ actor, action, version, id, orderId: 'DR-001', at: '2026-12-05T12:00:00Z' })
  const advance: Action = { type: 'advance' }
  const place = event('consumer', { type: 'place', address: 'jardim', cart: { burger: 1 }, consent: true, modality: 'drone' }, 1)
  expect(applyEvent({ ...workspace, station: false }, place).orders).toHaveLength(0)
  workspace = applyEvent(workspace, place)
  expect(applyEvent(workspace, place)).toBe(workspace)
  expect(applyEvent(workspace, event('restaurant', advance, 1, 'stale'))).toBe(workspace)
  expect(applyEvent(workspace, event('restaurant', advance, 3))).toBe(workspace)
  expect(applyEvent(workspace, event('consumer', advance, 2))).toBe(workspace)
  workspace = applyEvent(workspace, event('restaurant', advance, 2))
  expect(applyEvent(workspace, event('restaurant', advance, 3))).toBe(workspace)
  workspace = applyEvent(workspace, event('restaurant', { type: 'interrupt', incident: 'packaging' }, 3))
  expect(applyEvent(workspace, event('operations', advance, 4))).toBe(workspace)
  expect(applyEvent(workspace, event('consumer', { type: 'receive', confirmed: true }, 4))).toBe(workspace)
  workspace = applyEvent(workspace, event('consumer', { type: 'cancel' }, 4))
  expect(workspace.orders[0]).toMatchObject({ recovery: 'cancelled', financial: 'refund_pending' })
  workspace = applyEvent(workspace, event('operations', { type: 'refund' }, 5))
  expect(workspace.orders[0]).toMatchObject({ recovery: 'cancelled', financial: 'refunded' })
})

test('preferência de idioma persiste, com teclado e links diretos', async ({ page }) => {
  await page.goto('/?demo=ecosystem')
  await expect(page.getByRole('heading', { name: 'Direct Drone Delivery' })).toBeVisible()
  await page.keyboard.press('Tab')
  await expect(page.getByRole('link', { name: 'Pular para o conteúdo' })).toBeFocused()
  await page.keyboard.press('Enter')
  await expect(page.locator('#eco-main')).toBeFocused()
  await page.getByLabel('Idioma').selectOption('en')
  await page.goto('/?demo=consumer')
  await expect(page.getByLabel('Receiving location')).toBeVisible()
  await page.goto('/?demo=case')
  await expect(page.getByRole('heading', { name: 'Three interfaces, one order' })).toBeVisible()
  await page.goto('/?demo=design')
  await expect(page.getByRole('heading', { name: 'Actions and dialog' })).toBeVisible()
  await expect(page.locator('html')).toHaveAttribute('lang', 'en')
})

for (const width of [320, 768, 1024, 1440, 1920]) {
  test(`portais responsivos e axe em ${width} px`, async ({ page }, info) => {
    await place(page)
    await prepare(page)
    await page.setViewportSize({ width, height: 960 })
    await page.emulateMedia({ reducedMotion: 'reduce' })
    for (const route of ['restaurant', 'operations', 'design', 'case']) {
      await page.goto(`/?demo=${route}`)
      await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width)
      const result = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa']).analyze()
      expect(result.violations).toEqual([])
      await page.screenshot({ path: info.outputPath(`${route}-${width}.png`), fullPage: true })
    }
  })
}
