import { render, screen, within } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { VillagerGuide } from '../components/VillagerGuide'
import { CHARACTERS_BY_ID } from './characters'
import { KEEPSAKE_GUIDES } from './keepsakeGuides'
import { wikiPortrait } from './portraits'

describe('guides des habitants de The Keepsake Sea', () => {
  it('un guide pour chacun des 5 habitants Keepsake, et seulement eux ; portrait du wiki', () => {
    const keepsake = Object.values(CHARACTERS_BY_ID).filter((c) => c.collection === 'keepsake').map((c) => c.id)
    expect(Object.keys(KEEPSAKE_GUIDES).sort()).toEqual(keepsake.sort())
    for (const id of keepsake) {
      const g = KEEPSAKE_GUIDES[id]
      expect(g.steps.length, id).toBeGreaterThanOrEqual(4)
      expect(g.friendshipQuests, id).toHaveLength(4)
      expect(g.rewards.map((r) => r.level), id).toEqual([2, 3, 4, 5, 6, 7, 8, 9, 10])
      expect(wikiPortrait(CHARACTERS_BY_ID[id].nameEn), id).toMatch(/^https:\/\/dreamlightvalleywiki\.com\/images\/thumb\//)
    }
  })

  it('affiche le guide de Megara (maison chiffrée, compagnon) et rien pour un habitant sans guide', () => {
    const { container, unmount } = render(<VillagerGuide id="megara" />)
    const guide = screen.getByTestId('villager-guide')
    expect(guide).toHaveTextContent('A Piece of Cake')
    expect(guide).toHaveTextContent('7 500 pièces étoilées')
    expect(guide).toHaveTextContent('Baby Pegasus')
    expect(within(guide).getByRole('link')).toHaveAttribute('href', 'https://dreamlightvalleywiki.com/Megara')
    unmount()
    render(<VillagerGuide id="goofy" />)
    expect(screen.queryByTestId('villager-guide')).toBeNull()
    expect(container).toBeEmptyDOMElement()
  })
})
