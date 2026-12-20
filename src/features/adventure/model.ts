import { isPlainObject, readKey, transact } from '../../lib/db'
import { ADVENTURE_COMPANIONS, ADVENTURE_MAX_LEVEL } from './data'

/**
 * Suivi des compagnons d'aventure. Clé IndexedDB : `adventureCompanions` → { [id]: { obtained?: ISO, level?: 1…5 } }.
 * Clé distincte de celles des animaux : leurs règles (nourrissage, niveaux des animaux) ne s'appliquent pas.
 */
export const ADVENTURE_KEY = 'adventureCompanions'

export interface AdventureEntry {
  obtained?: string
  level?: number
}
export type AdventureData = Record<string, AdventureEntry>
export type AdventureOp = { type: 'set-obtained'; id: string; obtained: boolean } | { type: 'set-level'; id: string; level: number | null }

export class AdventureError extends Error {
  constructor(message: string) {
    super(message)
    this.name = 'AdventureError'
  }
}

const IDS = new Set(ADVENTURE_COMPANIONS.map((c) => c.id))
const isLevel = (n: unknown): n is number => Number.isInteger(n) && (n as number) >= 1 && (n as number) <= ADVENTURE_MAX_LEVEL

export const emptyAdventure = (): AdventureData => ({})

export function sanitizeAdventure(raw: unknown): AdventureData {
  const out: AdventureData = {}
  if (!isPlainObject(raw)) return out
  for (const [id, e] of Object.entries(raw)) {
    if (!IDS.has(id) || !isPlainObject(e)) continue
    const entry: AdventureEntry = {}
    if (typeof e.obtained === 'string' && !Number.isNaN(Date.parse(e.obtained))) entry.obtained = e.obtained
    if (isLevel(e.level)) entry.level = e.level
    if (entry.obtained || entry.level) out[id] = entry
  }
  return out
}

export function applyAdventureOp(data: AdventureData, op: AdventureOp, now: Date): AdventureData {
  if (!IDS.has(op.id)) throw new AdventureError('Compagnon inconnu.')
  const entry: AdventureEntry = { ...data[op.id] }
  if (op.type === 'set-obtained') {
    if (op.obtained) entry.obtained ??= now.toISOString()
    else delete entry.obtained
  } else if (op.level === null) delete entry.level
  else if (isLevel(op.level)) entry.level = op.level
  else throw new AdventureError(`Niveau d’amitié invalide (1 à ${ADVENTURE_MAX_LEVEL}).`)
  const next = { ...data }
  if (entry.obtained || entry.level) next[op.id] = entry
  else delete next[op.id]
  return next
}

export const loadAdventure = async (): Promise<AdventureData> => sanitizeAdventure(await readKey(ADVENTURE_KEY))

/** Lecture-modification-écriture atomique ; les compagnons inconnus de cette version sont conservés tels quels. */
export function updateAdventure(op: AdventureOp, now: Date = new Date()): Promise<AdventureData> {
  return transact({ keys: [ADVENTURE_KEY] }, (values) => {
    const raw = values[ADVENTURE_KEY]
    const next = applyAdventureOp(sanitizeAdventure(raw), op, now)
    // Seule l'entrée visée est réécrite ; les champs que cette version ne connaît pas (obtained/level exceptés) y sont conservés.
    const stored: Record<string, unknown> = { ...(isPlainObject(raw) ? raw : {}) }
    const rawEntry = isPlainObject(stored[op.id]) ? (stored[op.id] as Record<string, unknown>) : {}
    const { obtained: _o, level: _l, ...unknown } = rawEntry
    const merged = { ...unknown, ...next[op.id] }
    if (Object.keys(merged).length) stored[op.id] = merged
    else delete stored[op.id]
    return { ops: { set: [[ADVENTURE_KEY, stored]] }, result: next }
  })
}
