import { WIKI_BASE } from '../../data/portraits'
import { normalize } from '../../lib/search'
import { shardsOf, type MemoriesData } from './model'
import type { MemoryActivity, MemoryKind, MemoryRecord } from './types'

export const KIND_LABEL: Record<MemoryKind, string> = {
  activity: '🔮 Fragments d’activité',
  fixed: '📍 Emplacement fixe',
  story: '📜 Quête ou histoire',
  event: '🎉 Événement',
}

/** Activité qui donne les orbes (libellés descriptifs, pas des noms officiels) */
export const ACTIVITY_LABEL: Record<MemoryActivity, string> = {
  cooking: '🍳 Cuisine',
  thorns: '🌑 Night Thorns',
  digging: '🪏 Excavation',
  fishing: '🎣 Pêche',
  mining: '⛏️ Extraction',
  gardening: '🌱 Jardinage',
  flowers: '🌸 Fleurs fanées',
  critters: '🐾 Nourrir les animaux',
  snippets: '✨ Anigamis',
}

export const ACTIVITY_HELP: Record<MemoryActivity, string> = {
  cooking: 'en cuisinant',
  thorns: 'en retirant les petites Night Thorns (et obstacles semblables)',
  digging: 'en creusant',
  fishing: 'en pêchant',
  mining: 'en minant',
  gardening: 'en récoltant au jardin',
  flowers: 'en arrosant les fleurs fanées',
  critters: 'en nourrissant les animaux',
  snippets: 'en attrapant des anigamis',
}

export const COLOR_LABEL = { blue: 'bleues', green: 'vertes', pink: 'roses', red: 'rouges', yellow: 'jaunes' } as const

/** Titres français des films, repris des fiches des habitants (src/data/characters.ts) ; les séries de journaux gardent leur nom anglais. */
const GROUP_FR: Record<string, string> = {
  'Dreamlight Valley': 'Dreamlight Valley',
  Events: 'Événements',
  Moana: 'Vaiana',
  Brave: 'Rebelle',
  "Tim Burton's The Nightmare Before Christmas": 'L’Étrange Noël de Monsieur Jack',
  'Lilo & Stitch': 'Lilo et Stitch',
  'Beauty and the Beast': 'La Belle et la Bête',
  Hercules: 'Hercule',
  'Sleeping Beauty': 'La Belle au bois dormant',
  'The Princess and the Frog': 'La Princesse et la Grenouille',
  'Wreck-It Ralph': 'Les Mondes de Ralph',
  Cinderella: 'Cendrillon',
  'The Lion King': 'Le Roi Lion',
  'The Little Mermaid': 'La Petite Sirène',
  Frozen: 'La Reine des neiges',
  Tangled: 'Raiponce',
  'Monsters, Inc.': 'Monstres et Cie',
  'Mickey & Friends': 'Mickey et ses amis',
  'The Sword in the Stone': 'Merlin l’Enchanteur',
  'Snow White': 'Blanche-Neige et les Sept Nains',
  'One Hundred and One Dalmatians': 'Les 101 Dalmatiens',
  'Winnie the Pooh': 'Winnie l’Ourson',
  // Titre français du film (absent des fiches des habitants)
  'Finding Nemo': 'Le Monde de Nemo',
  Atlantis: 'Atlantide, l’empire perdu',
}
export const groupLabel = (group: string): string => GROUP_FR[group] ?? group

/** Nom affiché : le nom anglais du wiki (aucun nom français officiel connu), précédé du titre français de l'univers s'il diffère */
export function memoryName(m: MemoryRecord): string {
  const fr = GROUP_FR[m.group]
  if (m.kind === 'activity' && fr && fr !== m.group) return `${fr} · souvenir ${m.en.match(/\d+$/)?.[0] ?? ''}`.trim()
  return m.en
}

export const memoryImage = (m: MemoryRecord): string => {
  const [h1, h2, file] = m.img.split('/')
  const f = encodeURIComponent(file)
  return `${WIKI_BASE}/images/thumb/${h1}/${h2}/${f}/160px-${f}`
}

export interface MemoryCatalog {
  verified: string
  memories: MemoryRecord[]
  byId: Map<string, MemoryRecord>
  groups: string[]
  searchText: Map<string, string>
}

export function buildMemoryCatalog(memories: MemoryRecord[], verified: string): MemoryCatalog {
  return {
    verified,
    memories,
    byId: new Map(memories.map((m) => [m.id, m])),
    groups: [...new Set(memories.map((m) => m.group))],
    searchText: new Map(memories.map((m) => [m.id, normalize([m.en, memoryName(m), m.group, groupLabel(m.group), m.where, m.how, ...(m.quests ?? [])].filter(Boolean).join(' '))])),
  }
}

let cache: Promise<MemoryCatalog> | null = null

/** Catalogue chargé à la demande (fichier séparé du paquet principal). */
export function loadMemoryCatalog(): Promise<MemoryCatalog> {
  cache ??= import('./catalog.data').then(
    (m) => buildMemoryCatalog(m.MEMORIES, m.MEMORIES_VERIFIED),
    (err: unknown) => {
      cache = null
      throw err
    },
  )
  return cache
}

export type StatusFilter = 'all' | 'missing' | 'started' | 'done'
export interface MemoryFilters {
  query: string
  status: StatusFilter
  kind: 'all' | MemoryKind
  activity: 'all' | MemoryActivity
  /** `unknown` : extension non indiquée par le wiki (fragments d'activité) */
  collection: 'all' | 'unknown' | NonNullable<MemoryRecord['collection']>
  group: string
}
export const DEFAULT_MEMORY_FILTERS: MemoryFilters = { query: '', status: 'all', kind: 'all', activity: 'all', collection: 'all', group: 'all' }

export function filterMemories(catalog: MemoryCatalog, data: MemoriesData, f: MemoryFilters): MemoryRecord[] {
  const q = normalize(f.query.trim())
  return catalog.memories.filter((m) => {
    const done = !!data.done[m.id]
    if (f.status === 'missing' && done) return false
    if (f.status === 'done' && !done) return false
    if (f.status === 'started' && (done || shardsOf(data, m.id) === 0)) return false
    if (f.kind !== 'all' && m.kind !== f.kind) return false
    if (f.activity !== 'all' && m.activity !== f.activity) return false
    if (f.collection === 'unknown' ? m.collection !== undefined : f.collection !== 'all' && m.collection !== f.collection) return false
    if (f.group !== 'all' && m.group !== f.group) return false
    return !q || (catalog.searchText.get(m.id) ?? '').includes(q)
  })
}
