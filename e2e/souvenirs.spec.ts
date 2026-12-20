import { expect, test, type Page } from '@playwright/test'

/**
 * Souvenirs et compagnons d'aventure dans le VRAI IndexedDB d'Edge : les clés `memories` et `adventureCompanions`
 * sont lues directement avec l'API `indexedDB`.
 */
async function stored<T>(page: Page, key: string): Promise<T | undefined> {
  return page.evaluate(async (k) => {
    const db = await new Promise<IDBDatabase>((resolve, reject) => {
      const r = indexedDB.open('dreamlight-compagnons')
      r.onsuccess = () => resolve(r.result)
      r.onerror = () => reject(r.error)
    })
    const value = await new Promise<unknown>((resolve) => {
      const r = db.transaction('kv').objectStore('kv').get(k)
      r.onsuccess = () => resolve(r.result)
    })
    db.close()
    return value as never
  }, key)
}
const noOverflow = async (page: Page) => expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)).toBeLessThanOrEqual(0)

test('souvenirs : depuis Collection, obtenu enregistré dans IndexedDB et conservé après rechargement (360 px)', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 740 })
  await page.goto('/#/collection')
  await expect(page.getByTestId('memories-card-progress')).toHaveText('0 obtenu sur 470')
  await page.getByRole('link', { name: /Souvenirs/ }).click()
  await expect(page.getByTestId('memories-count')).toHaveText('470 souvenirs')
  await noOverflow(page)
  const rows = page.getByTestId('memory-row')
  await rows.first().getByRole('checkbox', { name: /^Obtenu/ }).click()
  await expect.poll(async () => Object.keys((await stored<{ done: Record<string, string> }>(page, 'memories'))?.done ?? {}).length).toBe(1)
  await page.reload()
  await expect(page.getByTestId('memories-progress')).toContainText('1 obtenu')
  await expect(page.getByTestId('memory-row').first().getByRole('checkbox', { name: /^Obtenu/ })).toBeChecked()
  await noOverflow(page)
})

test('compagnons d’aventure : obtention et amitié enregistrées, conservées après rechargement (360 px)', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 740 })
  await page.goto('/#/collection/compagnons')
  await expect(page.getByRole('heading', { name: 'Compagnons d’aventure' })).toBeVisible()
  const dory = page.getByTestId('adventure-card').first()
  await dory.getByRole('checkbox', { name: 'Obtenu dans ma partie' }).click()
  await dory.getByRole('button', { name: 'Augmenter : Amitié de Dory' }).click()
  await expect.poll(async () => (await stored<Record<string, { obtained?: string; level?: number }>>(page, 'adventureCompanions'))?.dory?.level).toBe(1)
  await page.reload()
  await expect(page.getByTestId('adventure-progress')).toContainText('1 obtenu sur 3')
  await expect(page.getByTestId('adventure-card').first().getByRole('status', { name: 'Amitié de Dory' })).toHaveText('Niveau 1/5')
  await noOverflow(page)
})
