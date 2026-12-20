import { render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it } from 'vitest'
import App from '../../App'
import { commit, readEntries, resetStoreForTests } from '../../lib/db'
import { ADVENTURE_KEY, AdventureError, applyAdventureOp, loadAdventure, sanitizeAdventure, updateAdventure } from './model'

const NOW = new Date('2026-12-20T10:00:00Z')

describe('compagnons d’aventure : modèle', () => {
  it('nettoyage : compagnons inconnus, dates et niveaux invalides écartés', () => {
    const raw = { dory: { obtained: '2026-12-01T00:00:00Z', level: 3 }, flounder: { obtained: 'hier', level: 6 }, sebastian: { level: 2.5 }, nemo: { level: 1 }, constructor: { level: 1 } }
    expect(sanitizeAdventure(raw)).toEqual({ dory: { obtained: '2026-12-01T00:00:00Z', level: 3 } })
    expect(sanitizeAdventure(['x'])).toEqual({})
  })

  it('obtenu garde sa date d’origine ; niveau 1 à 5, effaçable ; entrée vide retirée', () => {
    let d = applyAdventureOp({}, { type: 'set-obtained', id: 'dory', obtained: true }, NOW)
    d = applyAdventureOp(d, { type: 'set-obtained', id: 'dory', obtained: true }, new Date('2027-01-01'))
    expect(d).toEqual({ dory: { obtained: NOW.toISOString() } })
    d = applyAdventureOp(d, { type: 'set-level', id: 'dory', level: 5 }, NOW)
    expect(() => applyAdventureOp(d, { type: 'set-level', id: 'dory', level: 6 }, NOW)).toThrow(AdventureError)
    expect(() => applyAdventureOp(d, { type: 'set-level', id: 'constructor', level: 1 }, NOW)).toThrow(AdventureError)
    d = applyAdventureOp(d, { type: 'set-level', id: 'dory', level: null }, NOW)
    expect(applyAdventureOp(d, { type: 'set-obtained', id: 'dory', obtained: false }, NOW)).toEqual({})
  })

  it('stockage : clé propre, compagnons inconnus de cette version conservés', async () => {
    resetStoreForTests(`test-${Math.random()}`)
    await commit({ set: [[ADVENTURE_KEY, { futur: { level: 2 } }]] })
    await updateAdventure({ type: 'set-level', id: 'flounder', level: 2 }, NOW)
    expect((await readEntries())[ADVENTURE_KEY]).toEqual({ futur: { level: 2 }, flounder: { level: 2 } })
    expect(await loadAdventure()).toEqual({ flounder: { level: 2 } })
  })

  it('stockage : les champs inconnus d’une entrée sont conservés, y compris quand on efface amitié et obtention', async () => {
    resetStoreForTests(`test-${Math.random()}`)
    await commit({ set: [[ADVENTURE_KEY, { dory: { obtained: '2026-12-01T00:00:00Z', level: 2, champFutur: 'x' }, sebastian: { level: 4, autre: 1 } }]] })
    await updateAdventure({ type: 'set-level', id: 'sebastian', level: 5 }, NOW)
    expect((await readEntries())[ADVENTURE_KEY]).toEqual({ dory: { obtained: '2026-12-01T00:00:00Z', level: 2, champFutur: 'x' }, sebastian: { level: 5, autre: 1 } })
    await updateAdventure({ type: 'set-level', id: 'dory', level: null }, NOW)
    await updateAdventure({ type: 'set-obtained', id: 'dory', obtained: false }, NOW)
    expect((await readEntries())[ADVENTURE_KEY]).toEqual({ dory: { champFutur: 'x' }, sebastian: { level: 5, autre: 1 } })
  })
})

describe('compagnons d’aventure : écran', () => {
  beforeEach(() => {
    resetStoreForTests(`test-${Math.random()}`)
    window.location.hash = ''
  })

  it('accès depuis la Collection, trois compagnons, obtention et amitié enregistrées', async () => {
    const user = userEvent.setup()
    render(<App />)
    window.location.hash = '#/collection/compagnons'
    window.dispatchEvent(new HashChangeEvent('hashchange'))
    expect(await screen.findByRole('heading', { name: 'Compagnons d’aventure' })).toBeInTheDocument()
    const cards = screen.getAllByTestId('adventure-card')
    expect(cards.map((c) => within(c).getByRole('heading').textContent)).toEqual(['Dory', 'Polochon', 'Sébastien'])
    expect(within(cards[1]).getByText('Édition Deluxe ou Ultimate')).toBeInTheDocument()

    await user.click(within(cards[0]).getByRole('checkbox', { name: 'Obtenu dans ma partie' }))
    await user.click(within(cards[0]).getByRole('button', { name: 'Augmenter : Amitié de Dory' }))
    await user.click(within(cards[0]).getByRole('button', { name: 'Augmenter : Amitié de Dory' }))
    expect(within(cards[0]).getByLabelText('Amitié de Dory')).toHaveTextContent('Niveau 2/5')
    expect(screen.getByTestId('adventure-progress')).toHaveTextContent('1 obtenu sur 3')
    await waitFor(async () => expect((await loadAdventure()).dory).toMatchObject({ level: 2 }))
    expect((await loadAdventure()).dory.obtained).toBeTypeOf('string')
  })
})
