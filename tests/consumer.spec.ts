import { expect, test } from '@playwright/test'
import type { Page } from '@playwright/test'
import AxeBuilder from '@axe-core/playwright'
import { addresses, startOrder, stages, updateOrder } from '../src/demo/order'

const demo = '/?demo=consumer'
const advanceButton = (page: Page) => page.getByRole('button', { name: 'Avançar etapa' })
const confirmButton = (page: Page) => page.getByRole('button', { name: 'Confirmar pedido simulado' })

async function checkout(page: Page, address = 'jardim') {
  await page.goto(demo)
  await page.getByLabel('Local de recebimento').selectOption(address)
  await page.getByRole('button', { name: 'Aumentar quantidade de Burger da Casa' }).click()
  await page.getByRole('button', { name: 'Ver sacola' }).click()
  await page.getByRole('button', { name: 'Ir para checkout' }).click()
}

async function confirm(page: Page) {
  await page.getByRole('checkbox').check()
  await confirmButton(page).click()
}

async function openSimulator(page: Page) {
  await page.getByText('Controles da simulação', { exact: true }).click()
}

async function checkAccessibility(page: Page) {
  const { violations } = await new AxeBuilder({ page })
    .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa']).analyze()
  expect(violations).toEqual([])
}

test('valida elegibilidade, capacidade, consentimento e transições de domínio', () => {
  const cart = { burger: 1 }
  expect(addresses.centro.eligible).toBe(false)
  expect(startOrder('', cart, 'drone', true)).toBeNull()
  expect(startOrder('centro', cart, 'drone', true)).toBeNull()
  expect(startOrder('jardim', cart, 'drone', false)).toBeNull()
  expect(startOrder('jardim', { burger: 3 }, 'drone', true)).toBeNull()
  const start = startOrder('jardim', cart, 'drone', true)!
  for (const event of ['receive', 'fallback', 'refund', 'cancel'] as const) expect(updateOrder(start, event)).toBe(start)
  let order = start
  for (const stage of stages.slice(1, -1)) {
    order = updateOrder(order, 'advance')
    expect(order.stage).toBe(stage)
  }
  expect(updateOrder(order, 'advance')).toBe(order)
  const delivered = updateOrder(order, 'receive')
  expect(delivered.stage).toBe('delivered')
  expect(updateOrder(delivered, 'interrupt')).toBe(delivered)
})

test('abre detalhes por teclado, ajusta quantidade e calcula a sacola', async ({ page }) => {
  await page.goto(demo)
  const opener = page.getByRole('button', { name: 'Ver detalhes de Burger da Casa' })
  await opener.focus()
  await page.keyboard.press('Enter')
  await expect(page.getByRole('dialog')).toBeVisible()
  await checkAccessibility(page)
  await page.keyboard.press('Escape')
  await expect(opener).toBeFocused()
  await opener.press('Enter')
  await page.getByRole('button', { name: 'Adicionar à sacola' }).click()
  await page.getByRole('button', { name: 'Aumentar quantidade de Batata crocante' }).click()
  await expect(page.getByRole('button', { name: 'Aumentar quantidade de Limonada da Casa' })).toBeDisabled()
  await page.getByRole('button', { name: 'Ver sacola' }).click()
  await expect(page.getByRole('heading', { name: 'Sua sacola' })).toBeFocused()
  await expect(page.getByText(/R\$\s*54,70/)).toBeVisible()
  await page.getByRole('button', { name: 'Diminuir quantidade de Batata crocante' }).click()
  await expect(page.getByText(/R\$\s*39,80/)).toBeVisible()
})

test('endereço inelegível bloqueia drone e exige novo consentimento', async ({ page }) => {
  await checkout(page, 'centro')
  await expect(page.getByText('Entrega por drone indisponível.', { exact: false })).toBeVisible()
  await expect(page.getByRole('radio', { name: 'Entrega por drone' })).toBeDisabled()
  await expect(confirmButton(page)).toBeDisabled()
  await page.getByRole('checkbox').check()
  await page.getByLabel('Local de recebimento').selectOption('jardim')
  await expect(page.getByRole('radio', { name: 'Entrega por drone' })).toBeChecked()
  await expect(confirmButton(page)).toBeDisabled()
  await page.getByRole('checkbox').check()
  await page.getByRole('radio', { name: 'Entrega convencional' }).check()
  await expect(confirmButton(page)).toBeDisabled()
  await confirm(page)
  await expect(page.getByText('Trajeto convencional ilustrativo')).toBeVisible()
})

test('acompanha entrega direta, confirma recebimento e reinicia', async ({ page }) => {
  await checkout(page)
  await expect(confirmButton(page)).toBeDisabled()
  await confirm(page)
  await expect(page.getByRole('heading', { name: 'Pedido confirmado' })).toBeVisible()
  await page.getByRole('button', { name: 'Preciso de ajuda' }).click()
  await expect(page.getByText('Seu código de atendimento é')).toBeVisible()
  await openSimulator(page)
  for (const stage of ['Em preparação', 'Pronto para coleta', 'Pedido coletado', 'Em transporte aéreo', 'Disponível para recebimento seguro']) {
    await advanceButton(page).click()
    await expect(page.getByRole('heading', { name: stage })).toBeVisible()
  }
  await expect(advanceButton(page)).toBeDisabled()
  const receipt = page.getByRole('button', { name: 'Confirmar recebimento' })
  await expect(receipt).toBeDisabled()
  await page.getByRole('checkbox', { name: 'Já retirei o pacote após a liberação.' }).check()
  await receipt.click()
  await expect(page.getByRole('heading', { name: 'Pedido recebido' })).toBeVisible()
  await page.getByRole('radio', { name: '5', exact: true }).check()
  await page.getByRole('button', { name: 'Enviar avaliação' }).click()
  await expect(page.getByText('Obrigado pela avaliação simulada de 5 de 5.')).toBeVisible()
  await checkAccessibility(page)
  await page.getByRole('button', { name: 'Reiniciar demonstração' }).click()
  await expect(page.getByLabel('Local de recebimento')).toHaveValue('')
  await expect(page.getByText('Sua sacola está vazia')).toBeVisible()
})

test('interrupção antes da coleta oferece alternativa explícita', async ({ page }) => {
  await checkout(page)
  await confirm(page)
  await openSimulator(page)
  await page.getByRole('button', { name: 'Simular interrupção' }).click()
  await expect(page.getByRole('heading', { name: 'Entrega interrompida' })).toBeVisible()
  await checkAccessibility(page)
  await expect(advanceButton(page)).toBeDisabled()
  await page.getByRole('button', { name: 'Aceitar entrega convencional' }).click()
  await expect(page.getByText('Trajeto convencional ilustrativo')).toBeVisible()
  await expect(page.getByText('45–60 min')).toBeVisible()
  await expect(advanceButton(page)).toBeEnabled()
})

test('interrupção em trânsito bloqueia troca e permite cancelar e reembolsar', async ({ page }) => {
  await checkout(page)
  await confirm(page)
  await openSimulator(page)
  for (let i = 0; i < 4; i++) await advanceButton(page).click()
  await page.getByRole('button', { name: 'Simular interrupção' }).click()
  await expect(page.getByRole('button', { name: 'Aceitar entrega convencional' })).toHaveCount(0)
  await page.getByRole('button', { name: 'Cancelar e solicitar reembolso' }).click()
  await expect(page.getByText('Reembolso simulado em processamento.')).toBeVisible()
  await page.getByRole('button', { name: 'Simular reembolso concluído' }).click()
  await expect(page.getByText('Reembolso simulado concluído.')).toBeVisible()
  await expect(advanceButton(page)).toBeDisabled()
})

test('landing preserva hero, seções e disclaimer e abre o protótipo', async ({ page }) => {
  await page.goto('/')
  await expect(page.getByRole('heading', { level: 1 })).toContainText('ainda mais perto')
  await expect(page.locator('#como-funciona')).toBeVisible()
  await expect(page.locator('#beneficios')).toBeVisible()
  await expect(page.locator('.page-footer__disclaimer')).toContainText('não possui vínculo')
  await page.locator('.site-header').getByRole('link', { name: 'Testar protótipo' }).click()
  await expect(page).toHaveURL(/\?demo=ecosystem$/)
  await expect(page.getByRole('heading', { name: 'Direct Drone Delivery' })).toBeVisible()
  await page.getByRole('link', { name: 'Iniciar experiência' }).click()
  await expect(page).toHaveURL(/\?demo=consumer$/)
  await expect(page.getByRole('heading', { name: 'Casa do Sabor' })).toBeVisible()
})

for (const width of [320, 375, 390, 768, 1024, 1440, 1920]) {
  test(`responsividade, axe e capturas em ${width} px`, async ({ page }, info) => {
    await page.setViewportSize({ width, height: 900 })
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await page.goto(demo)
    await expect(page.getByRole('heading', { name: 'Casa do Sabor' })).toBeVisible()
    async function capture(name: string) {
      await page.evaluate(() => document.fonts.ready)
      await expect.poll(() => page.evaluate(() => {
        const width = document.documentElement.scrollWidth
        const overflow = [...document.querySelectorAll('body *')].flatMap(element => {
          const bounds = element.getBoundingClientRect()
          return bounds.right > window.innerWidth + 1 ? [element.getAttribute('class') || element.tagName] : []
        })
        return { width, overflow }
      }), { message: `${name} must fit at ${width}px` }).toEqual({ width, overflow: [] })
      await checkAccessibility(page)
      const path = info.outputPath(`${name}-${width}.png`)
      await page.screenshot({ path, fullPage: true })
      await info.attach(name, { path, contentType: 'image/png' })
    }
    await capture('cardapio')
    await checkout(page)
    await capture('checkout')
    await confirm(page)
    await openSimulator(page)
    for (let i = 0; i < 4; i++) await advanceButton(page).click()
    await page.getByText('Controles da simulação', { exact: true }).click()
    await capture('rastreamento')
  })
}
