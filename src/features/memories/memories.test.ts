import { describe, expect, it } from 'vitest'
import { commit, readEntries, resetStoreForTests } from '../../lib/db'
import { updateMemories } from './storage'
import { buildMemoryCatalog, DEFAULT_MEMORY_FILTERS, filterMemories, memoryImage, memoryName } from './catalog'
import { MEMORIES } from './catalog.data'
import { MEMORY_SHARDS } from './ids'
import { applyMemoryOp, emptyMemories, MEMORY_TOTAL, MemoryError, sanitizeMemories, shardsOf, summarizeMemories } from './model'

const NOW = new Date('2026-12-06T10:00:00Z')
const catalog = buildMemoryCatalog(MEMORIES, '2026-12-06')

describe('catalogue des souvenirs (wiki, 06/12/2026)', () => {
  it('470 souvenirs, identifiants uniques, mêmes identifiants que la liste légère', () => {
    expect(MEMORIES).toHaveLength(470)
    expect(MEMORY_TOTAL).toBe(470)
    expect(new Set(MEMORIES.map((m) => m.id)).size).toBe(470)
    expect(MEMORIES.map((m) => m.id)).toEqual(Object.keys(MEMORY_SHARDS))
    const count = (k: string) => MEMORIES.filter((m) => m.kind === k).length
    expect(['activity', 'fixed', 'story', 'event'].map(count)).toEqual([170, 200, 84, 16])
  })

  it('fragments d’activité : une activité, aucune extension ni emplacement inventés ; 10 fragments suivis', () => {
    for (const m of MEMORIES.filter((x) => x.kind === 'activity')) {
      expect(m.activity, m.id).toBeDefined()
      expect(m.collection, m.id).toBeUndefined()
      expect(m.where, m.id).toBeUndefined()
      expect(MEMORY_SHARDS[m.id]).toBe(10)
    }
    expect(catalog.byId.get('wall-e-memory-1')).toMatchObject({ activity: 'digging', color: 'blue', group: 'WALL-E' })
  })

  it('emplacements fixes : un seul ramassage, extension donnée par le wiki, « TBA » jamais présenté comme un lieu', () => {
    const fixed = MEMORIES.filter((m) => m.kind === 'fixed')
    expect(fixed.every((m) => MEMORY_SHARDS[m.id] === 1 && m.collection)).toBe(true)
    expect(fixed.some((m) => m.where === 'TBA')).toBe(false)
    expect(catalog.byId.get('old-ruler-s-lost-diaries-22')).toBeUndefined() // retiré du jeu (1.7)
    expect(catalog.byId.get('gaston-s-journal-15')).toMatchObject({ collection: 'eternity', where: "Inside Gaston's House, on the right after entering." })
    expect(catalog.byId.get('old-ruler-s-lost-diaries-62')!.quests).toEqual(['Critters and Compassion'])
  })

  it('The Keepsake Sea : les 6 souvenirs de quête relevés, avec leur quête ; Lilo (1.26) dans la Vallée', () => {
    const keepsake = MEMORIES.filter((m) => m.collection === 'keepsake')
    expect(keepsake.map((m) => m.id)).toEqual(['dreamlight-valley-memory-92', 'dreamlight-valley-memory-93', 'dreamlight-valley-memory-94', 'dreamlight-valley-memory-95', 'dreamlight-valley-memory-100', 'dreamlight-valley-memory-99'])
    expect(catalog.byId.get('dreamlight-valley-memory-95')!.quests).toEqual(['Not All Treasure Is Gold'])
    expect(catalog.byId.get('dreamlight-valley-memory-99')!.quests).toEqual(['A Villainous Twist'])
    expect(catalog.byId.get('dreamlight-valley-memory-101')).toMatchObject({ collection: 'base', added: '1.26', quests: ['Stitching Memories'] })
  })

  it('pièces : seulement quand le wiki les donne ; Memory Mania rangé en événement ; texte coupé signalé', () => {
    expect(MEMORY_SHARDS['dreamlight-valley-memory-15']).toBe(3)
    expect(MEMORY_SHARDS['dreamlight-valley-memory-16']).toBe(1)
    expect(catalog.byId.get('dreamlight-valley-memory-16')!.piecesKnown).toBeUndefined()
    expect(catalog.byId.get('dreamlight-valley-memory-33')!.kind).toBe('event')
    expect(catalog.byId.get('dreamlight-valley-memory-12')!.how).toBeUndefined() // modèle vide du wiki (« XXXXXX »)
    expect(catalog.byId.get('dreamlight-valley-memory-20')!.how!.endsWith('…')).toBe(true)
  })

  it('nom et image : titre français du film pour les univers, nom du wiki sinon ; vignette du wiki', () => {
    expect(memoryName(catalog.byId.get('frozen-memory-3')!)).toBe('La Reine des neiges · souvenir 3')
    expect(memoryName(catalog.byId.get('jafar-s-journal-1')!)).toBe("Jafar's Journal #1")
    expect(memoryImage(catalog.byId.get('wall-e-memory-1')!)).toBe('https://dreamlightvalleywiki.com/images/thumb/5/57/WALL-E_Memory_1.png/160px-WALL-E_Memory_1.png')
  })
})

describe('suivi des souvenirs', () => {
  it('fragments : le dernier marque obtenu, retirer un fragment le dé-marque, bornes contrôlées', () => {
    let d = applyMemoryOp(emptyMemories(), { type: 'set-shards', id: 'wall-e-memory-1', shards: 9 }, NOW)
    expect(d).toEqual({ done: {}, shards: { 'wall-e-memory-1': 9 } })
    d = applyMemoryOp(d, { type: 'set-shards', id: 'wall-e-memory-1', shards: 10 }, NOW)
    expect(d).toEqual({ done: { 'wall-e-memory-1': NOW.toISOString() }, shards: {} })
    expect(shardsOf(d, 'wall-e-memory-1')).toBe(10)
    d = applyMemoryOp(d, { type: 'set-shards', id: 'wall-e-memory-1', shards: 9 }, NOW)
    expect(d).toEqual({ done: {}, shards: { 'wall-e-memory-1': 9 } })
    expect(() => applyMemoryOp(d, { type: 'set-shards', id: 'wall-e-memory-1', shards: 11 }, NOW)).toThrow(MemoryError)
    expect(() => applyMemoryOp(d, { type: 'set-shards', id: 'jafar-s-journal-1', shards: 2 }, NOW)).toThrow(MemoryError)
    expect(() => applyMemoryOp(d, { type: 'set-done', id: 'constructor', done: true }, NOW)).toThrow(MemoryError)
  })

  it('obtenu sans toucher aux fragments ; la date d’origine est gardée', () => {
    const first = applyMemoryOp(emptyMemories(), { type: 'set-done', id: 'jafar-s-journal-1', done: true }, NOW)
    const again = applyMemoryOp(first, { type: 'set-done', id: 'jafar-s-journal-1', done: true }, new Date('2027-01-01'))
    expect(again.done['jafar-s-journal-1']).toBe(NOW.toISOString())
    expect(applyMemoryOp(again, { type: 'set-done', id: 'jafar-s-journal-1', done: false }, NOW)).toEqual(emptyMemories())
  })

  it('stockage : les souvenirs et champs inconnus d’une version plus récente ne sont jamais supprimés', async () => {
    resetStoreForTests(`test-${Math.random()}`)
    await commit({ set: [['memories', { done: { 'souvenir-futur': '2026-12-01T00:00:00Z' }, shards: { 'souvenir-futur-2': 3 }, champFutur: 1 }]] })
    await updateMemories({ type: 'set-shards', id: 'wall-e-memory-1', shards: 4 }, NOW)
    expect((await readEntries()).memories).toEqual({ done: { 'souvenir-futur': '2026-12-01T00:00:00Z' }, shards: { 'souvenir-futur-2': 3, 'wall-e-memory-1': 4 }, champFutur: 1 })
  })

  it('résumé : un souvenir obtenu à la main avec un compteur restant n’est pas compté « commencé »', () => {
    const d = { done: { 'wall-e-memory-1': NOW.toISOString() }, shards: { 'wall-e-memory-1': 4, 'wall-e-memory-2': 2 } }
    expect(summarizeMemories(d)).toEqual({ done: 1, started: 1, total: 470 })
  })

  it('nettoyage : identifiants inconnus, dates et nombres invalides écartés', () => {
    const raw = { done: { 'wall-e-memory-1': '2026-12-01T00:00:00Z', inconnu: '2026-12-01T00:00:00Z', 'frozen-memory-1': 'pas une date' }, shards: { 'frozen-memory-2': 4, 'frozen-memory-3': 10, 'frozen-memory-4': 2.5, 'jafar-s-journal-1': 1, toString: 3 } }
    expect(sanitizeMemories(raw)).toEqual({ done: { 'wall-e-memory-1': '2026-12-01T00:00:00Z' }, shards: { 'frozen-memory-2': 4 } })
    expect(sanitizeMemories(null)).toEqual(emptyMemories())
    expect(summarizeMemories(sanitizeMemories(raw))).toEqual({ done: 1, started: 1, total: 470 })
  })

  it('filtres : manquants, commencés, activité, extension, « non indiquée », univers et recherche', () => {
    const data = { done: { 'wall-e-memory-1': NOW.toISOString() }, shards: { 'wall-e-memory-2': 3 } }
    const f = (p: Partial<typeof DEFAULT_MEMORY_FILTERS>) => filterMemories(catalog, data, { ...DEFAULT_MEMORY_FILTERS, ...p }).map((m) => m.id)
    expect(f({ status: 'missing' })).toHaveLength(469)
    expect(f({ status: 'started' })).toEqual(['wall-e-memory-2'])
    expect(f({ status: 'done' })).toEqual(['wall-e-memory-1'])
    expect(f({ activity: 'snippets' })).toHaveLength(4)
    expect(f({ collection: 'keepsake' })).toHaveLength(6)
    expect(f({ collection: 'unknown' })).toHaveLength(170)
    expect(f({ group: 'Atlantis' })).toHaveLength(5)
    expect(f({ query: 'reine des neiges' })).toHaveLength(5)
    expect(f({ query: 'Peppermint Plaza' })).toEqual(['dreamlight-valley-memory-94'])
  })
})
