import { expect, test } from '@playwright/test'

const credits = (text) => Math.round(Number(text.replace(/[^0-9.]/g, '')) * 100)

/** Registers a brand-new player (1,000.00 credits) and lands on the Play page. */
const registerPlayer = async (page) => {
  const username = `pilot${Date.now().toString(36)}`
  await page.goto('/login')
  await page.getByRole('tab', { name: 'Create account' }).click()
  await page.getByLabel('Username').fill(username)
  await page.getByLabel('Password').fill('orbit-run-e2e')
  await page.getByRole('button', { name: 'Create account', exact: true }).click()
  await expect(page.getByTestId('balance')).toHaveText('1,000.00')
  return username
}

const spinAndLand = async (page) => {
  await page.getByRole('button', { name: 'Spin', exact: true }).click()
  await expect(page.getByTestId('readout')).toContainText(/Win|No win/, { timeout: 15_000 })
}

const lastSpin = async (page) => {
  const token = await page.evaluate(() => localStorage.getItem('orbitrun.token'))
  const res = await page.request.get('/api/v1/slots/spins?limit=1', { headers: { Authorization: `Bearer ${token}` } })
  return (await res.json()).spins[0]
}

test('a spin lands on the server result and settles the balance exactly', async ({ page }) => {
  await registerPlayer(page)
  await page.getByLabel('Stake', { exact: true }).fill('1.00')
  await spinAndLand(page)

  const spin = await lastSpin(page)
  expect(spin.amount).toBe(100)
  await expect(page.getByTestId('balance')).toHaveText(((100000 - 100 + spin.payout) / 100).toLocaleString('en-US', { minimumFractionDigits: 2 }))
  if (spin.payout > 0) await expect(page.getByTestId('readout')).toContainText('Win')
  else await expect(page.getByTestId('readout')).toContainText('No win')
})

test('a stake that cannot split over the 5 lines is refused before it reaches the server', async ({ page }) => {
  await registerPlayer(page)
  await page.getByLabel('Stake', { exact: true }).fill('1.02')
  await page.getByRole('button', { name: 'Spin', exact: true }).click()
  await expect(page.getByText('use a multiple of 0.05')).toBeVisible()
  expect(credits(await page.getByTestId('balance').innerText())).toBe(100000)
})

test('after rotating the seed, every past spin verifies in the browser', async ({ page }) => {
  await registerPlayer(page)
  for (let i = 0; i < 3; i++) await spinAndLand(page)

  await page.getByRole('link', { name: 'History', exact: true }).click()
  await page.getByRole('button', { name: 'Rotate seed & reveal' }).click()
  await expect(page.getByText('SHA-256 of the seed matches its hash')).toBeVisible()

  const verify = page.getByRole('button', { name: 'Verify' })
  await expect(verify).toHaveCount(3)
  for (let i = 0; i < 3; i++) await verify.first().click()
  await expect(page.getByRole('button', { name: '✓ Valid' })).toHaveCount(3)
})

test('the fairness page recomputes the exact RTP in the browser and matches the server', async ({ page }) => {
  await page.goto('/fairness')
  await expect(page.getByText('96.4508%').first()).toBeVisible()
  await page.getByRole('button', { name: 'Recompute all 32,768 in this browser' }).click()
  await expect(page.getByText('matches the server ✓')).toBeVisible({ timeout: 20_000 })
})

test('the admin sees the theoretical RTP of the published model', async ({ page }) => {
  await page.goto('/login')
  await page.getByLabel('Username').fill('admin')
  await page.getByLabel('Password').fill('admin12345')
  await page.getByRole('button', { name: 'Log in', exact: true }).click()
  await page.getByRole('link', { name: 'Admin', exact: true }).click()
  await expect(page.getByText('96.4508%')).toBeVisible()
})
