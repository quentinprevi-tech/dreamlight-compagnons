import { describe, expect, it } from 'vitest'
import { CRITTER_BY_ID, CRITTER_VARIANTS, SPECIES } from './data'
import { foodOf, foodSearchText, foodText, SPECIES_FOOD, VARIANT_FOOD } from './food'

describe('nourriture des animaux (fiches du wiki, 06/12/2026)', () => {
  it('chaque variante a un aliment préféré et des aliments appréciés ; la table ne cite que le catalogue', () => {
    for (const v of CRITTER_VARIANTS) {
      const food = foodOf(v)
      expect(food, v.id).toBeDefined()
      expect(food!.favorite.length, v.id).toBeGreaterThan(0)
      expect(food!.liked.length, v.id).toBeGreaterThan(0)
    }
    const species = new Set(SPECIES.map((s) => s.id))
    for (const id of Object.keys(SPECIES_FOOD)) expect(species.has(id), id).toBe(true)
    for (const id of Object.keys(VARIANT_FOOD)) expect(CRITTER_BY_ID[id], id).toBeDefined()
  })

  it('exemples relevés : préférence par espèce, sauf les passereaux (par variante)', () => {
    expect(foodOf(CRITTER_BY_ID['classic-squirrel'])!.favorite).toEqual([{ en: 'Peanut', fr: 'Cacahuète' }])
    expect(foodOf(CRITTER_BY_ID['sun-toucan'])!.favorite).toEqual([{ en: 'Lychee' }])
    expect(foodOf(CRITTER_BY_ID['onyx-axolotl'])!.favorite).toEqual([{ en: 'Pink Coral' }])
    expect(foodOf(CRITTER_BY_ID['salted-licorice-meringuin'])!.favorite).toEqual([{ en: 'Candy Pebbles' }])
    expect(foodOf(CRITTER_BY_ID['emerald-sunbird'])!.favorite[0].en).toBe('Green and Yellow Flowers')
    expect(foodOf(CRITTER_BY_ID['golden-sunbird'])!.favorite[0].en).toBe('Orange and Yellow Flowers')
  })

  it('nom français absent : nom anglais « à confirmer », jamais inventé ; recherche en français et en anglais', () => {
    expect(foodText({ en: 'Lychee' })).toBe('Lychee (nom français à confirmer)')
    expect(foodText({ en: 'Peanut', fr: 'Cacahuète' })).toBe('Cacahuète')
    expect(foodSearchText(CRITTER_BY_ID['classic-squirrel'])).toContain('Cacahuète')
    expect(foodSearchText(CRITTER_BY_ID['classic-squirrel'])).toContain('Peanut')
    expect(foodOf({ id: 'x', species: 'constructor' })).toBeUndefined()
    expect(foodOf({ id: 'toString', species: 'nope' })).toBeUndefined()
  })
})
