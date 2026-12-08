import { expect, test, type Page } from '@playwright/test'

async function expectNoHorizontalOverflow(page: Page) {
  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth - window.innerWidth,
  )
  expect(overflow).toBeLessThanOrEqual(1)
}

test('vitrine responsive sans débordement horizontal', async ({ page }) => {
  await page.goto('/')
  await expect(page.getByRole('heading', { name: /Vos missions,/i })).toBeVisible()
  await expectNoHorizontalOverflow(page)

  await page.locator('#fonctionnalites').scrollIntoViewIfNeeded()
  await expectNoHorizontalOverflow(page)
  await page.locator('#maquettes').scrollIntoViewIfNeeded()
  await expectNoHorizontalOverflow(page)
})

test('connexion responsive', async ({ page }) => {
  await page.goto('/')
  await page.getByRole('button', { name: 'Se connecter' }).first().click()
  await expect(page.getByRole('heading', { name: /Bienvenue !/i })).toBeVisible()
  await expectNoHorizontalOverflow(page)
})

test('mode démo client responsive', async ({ page }) => {
  await page.goto('/')
  await page.getByRole('button', { name: /Voir la démo/i }).click()
  await expectNoHorizontalOverflow(page)

  await page.getByRole('button', { name: 'Missions' }).first().click()
  await expectNoHorizontalOverflow(page)

  await page.getByRole('button', { name: /Publier une demande/i }).first().click()
  await expectNoHorizontalOverflow(page)

  await page.getByRole('button', { name: /Retour au tableau de bord/i }).click()
  await page.getByRole('button', { name: 'Missions' }).first().click()
  await page
    .getByRole('button', { name: /Comparer les offres|Examiner le suivi/i })
    .first()
    .click()
  await expectNoHorizontalOverflow(page)
})

test.describe('très petit écran (360px)', () => {
  test.use({ viewport: { width: 360, height: 740 } })

  test('vitrine et démo sans débordement', async ({ page }) => {
    await page.goto('/')
    await expectNoHorizontalOverflow(page)
    await page.locator('#maquettes').scrollIntoViewIfNeeded()
    await expectNoHorizontalOverflow(page)

    await page.getByRole('button', { name: /Voir la démo/i }).click()
    await expectNoHorizontalOverflow(page)
    await page.getByRole('button', { name: 'Publier', exact: true }).click()
    await expectNoHorizontalOverflow(page)
  })
})

test('mode démo intervenant responsive', async ({ page }) => {
  await page.goto('/')
  await page.getByRole('button', { name: /Voir la démo/i }).click()
  await page.locator('.demo-role-switch select').selectOption('provider')
  await expectNoHorizontalOverflow(page)

  await page.getByRole('button', { name: /Préparer une offre/i }).first().click()
  await expectNoHorizontalOverflow(page)

  await page.getByRole('button', { name: /Retour aux demandes/i }).click()
  await page.getByRole('button', { name: 'Mes missions' }).first().click()
  await expectNoHorizontalOverflow(page)
})
