import { describe, expect, it } from 'vitest'
import { CRITTER_BY_ID, CRITTER_VARIANTS, SPECIES } from './data'
import { gatherOf, GATHER_BY_ID, GATHER_TYPES, SPECIES_GATHER, VARIANT_GATHER_OVERRIDE } from './gathering'
import { matchesGather, sortVariantsByName } from './list'
import { variantName } from './display'

const shownNames = (list: typeof CRITTER_VARIANTS, names = {}) => list.map((v) => variantName(v, names).text)

describe('capacité de collecte : table espèce → type d’objet', () => {
  it('ne référence que des espèces et des variantes du catalogue, et des types connus', () => {
    const speciesIds = new Set(SPECIES.map((s) => s.id))
    for (const [species, gather] of Object.entries(SPECIES_GATHER)) {
      expect(speciesIds.has(species), `espèce inconnue : ${species}`).toBe(true)
      expect(GATHER_BY_ID[gather], `type inconnu : ${gather}`).toBeDefined()
    }
    for (const [id, gather] of Object.entries(VARIANT_GATHER_OVERRIDE)) {
      expect(CRITTER_BY_ID[id], `variante inconnue : ${id}`).toBeDefined()
      if (gather !== null) expect(GATHER_BY_ID[gather]).toBeDefined()
    }
  })

  it('toutes les espèces ont une capacité d’après le wiki (champ « Hangout Bonus » de chaque fiche)', () => {
    expect(SPECIES.filter((s) => !(s.id in SPECIES_GATHER)).map((s) => s.id)).toEqual([])
    expect(CRITTER_VARIANTS.filter((v) => gatherOf(v) === undefined)).toEqual([])
  })

  it('variantes « Toon » et bébé dragon bleu sarcelle : même valeur que leur espèce sur leur fiche du wiki', () => {
    for (const id of ['toon-capybara', 'toon-cobra', 'toon-monkey']) expect(gatherOf(CRITTER_BY_ID[id]), id).toBe('parts')
    expect(gatherOf(CRITTER_BY_ID['teal-baby-dragon'])).toBe('snippets')
    expect(VARIANT_GATHER_OVERRIDE).toEqual({})
  })

  it('exemples relevés sur les fiches du wiki (06/12/2026)', () => {
    expect(gatherOf(CRITTER_BY_ID['classic-squirrel'])).toBe('foraging')
    expect(gatherOf(CRITTER_BY_ID['classic-fox'])).toBe('fishing')
    expect(gatherOf(CRITTER_BY_ID['classic-sea-turtle'])).toBe('fishing')
    expect(gatherOf(CRITTER_BY_ID['classic-raven'])).toBe('digging')
    expect(gatherOf(CRITTER_BY_ID['classic-raccoon'])).toBe('mining')
    expect(gatherOf(CRITTER_BY_ID['classic-capybara'])).toBe('parts')
    expect(gatherOf(CRITTER_BY_ID.goose)).toBe('gardening')
    expect(gatherOf(CRITTER_BY_ID['sun-toucan'])).toBe('flowers')
    expect(gatherOf(CRITTER_BY_ID['cherry-soda-meringuin'])).toBe('foraging')
    expect(gatherOf(CRITTER_BY_ID['onyx-axolotl'])).toBe('fishing')
  })

  it('chaque type de la liste est porté par au moins une variante (pas de filtre vide)', () => {
    for (const g of GATHER_TYPES) expect(CRITTER_VARIANTS.some((v) => gatherOf(v) === g.id), g.id).toBe(true)
  })

  it('« constructor » ou « toString » ne sont pas des espèces', () => {
    expect(gatherOf({ id: 'x', species: 'constructor' })).toBeUndefined()
    expect(gatherOf({ id: 'toString', species: 'squirrel' })).toBe('foraging')
  })

  it('le filtre : tout, un type, ou non renseignée ; la somme des filtres couvre les 105 variantes', () => {
    expect(CRITTER_VARIANTS.filter((v) => matchesGather(v, 'all'))).toHaveLength(105)
    const perType = GATHER_TYPES.reduce((n, g) => n + CRITTER_VARIANTS.filter((v) => matchesGather(v, g.id)).length, 0)
    const unknown = CRITTER_VARIANTS.filter((v) => matchesGather(v, 'unknown')).length
    expect(perType + unknown).toBe(105)
    expect(unknown).toBe(0)
    expect(CRITTER_VARIANTS.filter((v) => matchesGather(v, 'mining')).map((v) => v.species)).toEqual(Array(5).fill('raccoon'))
  })
})

describe('tri alphabétique des animaux', () => {
  it('A → Z puis Z → A sur le nom affiché, sans accent ni casse', () => {
    const asc = shownNames(sortVariantsByName(CRITTER_VARIANTS, {}, 'asc'))
    const desc = shownNames(sortVariantsByName(CRITTER_VARIANTS, {}, 'desc'))
    expect(asc).toHaveLength(105)
    for (let i = 1; i < asc.length; i++) expect(asc[i - 1].localeCompare(asc[i], 'fr', { sensitivity: 'base' })).toBeLessThanOrEqual(0)
    expect(desc).toEqual([...asc].reverse())
  })

  it('utilise le nom personnalisé quand il existe', () => {
    const rabbit = CRITTER_BY_ID['classic-rabbit']
    const list = [CRITTER_BY_ID['black-rabbit'], rabbit, CRITTER_BY_ID['calico-rabbit']]
    expect(shownNames(sortVariantsByName(list, {}, 'asc'))).toEqual(['Lapin calico', 'Lapin classique', 'Lapin noir'])
    const custom = { 'critter:classic-rabbit': 'Zébulon' }
    expect(shownNames(sortVariantsByName(list, custom, 'asc'), custom)).toEqual(['Lapin calico', 'Lapin noir', 'Zébulon'])
    expect(shownNames(sortVariantsByName(list, custom, 'desc'), custom)).toEqual(['Zébulon', 'Lapin noir', 'Lapin calico'])
  })

  it('ne modifie pas la liste d’origine', () => {
    const copy = [...CRITTER_VARIANTS]
    sortVariantsByName(CRITTER_VARIANTS, {}, 'desc')
    expect(CRITTER_VARIANTS).toEqual(copy)
  })
})
