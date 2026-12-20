import { render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it } from 'vitest'
import App from '../../App'
import { resetStoreForTests } from '../../lib/db'
import { loadMemories } from './storage'

async function go(hash: string) {
  window.location.hash = hash
  window.dispatchEvent(new HashChangeEvent('hashchange'))
}
const rows = () => screen.queryAllByTestId('memory-row')
const open = async () => {
  render(<App />)
  await go('#/collection/souvenirs')
  await screen.findByRole('heading', { name: 'Souvenirs' })
  await screen.findByLabelText('Rechercher un souvenir')
}

describe('Souvenirs', () => {
  beforeEach(() => {
    resetStoreForTests(`test-${Math.random()}`)
    window.location.hash = ''
  })

  it('catalogue chargé à la demande : 470 souvenirs, 60 à la fois, accès depuis la Collection', async () => {
    render(<App />)
    await go('#/collection')
    expect(await screen.findByTestId('memories-card-progress')).toHaveTextContent('0 obtenu sur 470')
    await go('#/collection/souvenirs')
    await screen.findByLabelText('Rechercher un souvenir')
    expect(screen.getByTestId('memories-count')).toHaveTextContent('470 souvenirs')
    expect(rows()).toHaveLength(60)
  })

  it('fiche d’un souvenir d’activité : fragments un par un, le dernier le marque obtenu', async () => {
    const user = userEvent.setup()
    await open()
    await user.type(screen.getByLabelText('Rechercher un souvenir'), 'WALL-E Memory 1')
    await user.click(within(rows()[0]).getByRole('button', { name: /^Ouvrir WALL-E Memory 1/ }))
    const sheet = await screen.findByRole('dialog', { name: 'WALL-E Memory 1' })
    expect(sheet).toHaveTextContent('Orbes bleues obtenues au hasard en creusant')
    expect(sheet).toHaveTextContent('Non indiquée par le wiki')
    expect(sheet).toHaveTextContent('TheGamer en compte 5')
    for (let i = 0; i < 10; i++) await user.click(within(sheet).getByRole('button', { name: 'Un fragment de plus' }))
    await waitFor(async () => expect(Object.keys((await loadMemories()).done)).toEqual(['wall-e-memory-1']))
    expect(within(sheet).getByTestId('memory-shards')).toHaveTextContent('10/10 fragments')
    expect(within(sheet).getByRole('checkbox')).toHaveAttribute('aria-checked', 'true')
  })

  it('filtres : extension Keepsake, emplacement fixe avec son lieu, statut', async () => {
    const user = userEvent.setup()
    await open()
    await user.click(screen.getByRole('button', { name: 'The Keepsake Sea' }))
    expect(rows()).toHaveLength(6)
    await user.click(screen.getByRole('button', { name: 'Toutes extensions' }))
    await user.click(screen.getByRole('button', { name: '📍 Emplacement fixe' }))
    expect(screen.getByTestId('memories-count')).toHaveTextContent('200 souvenirs')
    await user.click(within(rows()[0]).getByRole('checkbox', { name: /^Obtenu/ }))
    await waitFor(async () => expect(Object.keys((await loadMemories()).done)).toHaveLength(1))
    await user.click(screen.getByRole('button', { name: /Manquants/ }))
    expect(screen.getByTestId('memories-count')).toHaveTextContent('199 souvenirs')
    await user.click(within(rows()[0]).getByRole('button', { name: /^Ouvrir/ }))
    expect(await screen.findByRole('dialog')).toHaveTextContent('Lieu (texte du wiki)')
  })
})
