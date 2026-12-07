import { expect, test } from '@playwright/test'

test('ouvre le parcours de démonstration', async ({ page }) => {
  await page.goto('/')
  await expect(page.getByRole('heading', { name: /Bienvenue !/i })).toBeVisible()
  await page.getByRole('button', { name: /Explorer le tableau de bord en démo/i }).click()
  await expect(page.getByText(/Relais Diaspora/i).first()).toBeVisible()
})
