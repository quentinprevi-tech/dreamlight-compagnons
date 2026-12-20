import { isPlainObject } from '../../lib/db'
import { MEMORY_SHARDS } from './ids'

/**
 * Suivi des souvenirs. Clé IndexedDB : `memories` → { done, shards }.
 * - `done[id]`   : date (ISO) à laquelle le souvenir a été marqué obtenu.
 * - `shards[id]` : fragments trouvés (1 … total - 1) pour un souvenir à plusieurs fragments ; absent = 0.
 * Le catalogue n'est jamais écrit ici, seulement des identifiants (qui ne changent jamais).
 */
export const MEMORIES_KEY = 'memories'
export const MEMORY_TOTAL = Object.keys(MEMORY_SHARDS).length

export interface MemoriesData {
  done: Record<string, string>
  shards: Record<string, number>
}

export const emptyMemories = (): MemoriesData => ({ done: {}, shards: {} })

export const isMemoryId = (id: unknown): id is string => typeof id === 'string' && Object.hasOwn(MEMORY_SHARDS, id)
/** Nombre de fragments suivis (1 = obtenu d'un seul coup, ou nombre inconnu) */
export const shardTotal = (id: string): number => (isMemoryId(id) ? MEMORY_SHARDS[id] : 1)

const isIso = (v: unknown): v is string => typeof v === 'string' && !Number.isNaN(Date.parse(v))

export function sanitizeMemories(raw: unknown): MemoriesData {
  const out = emptyMemories()
  if (!isPlainObject(raw)) return out
  if (isPlainObject(raw.done)) for (const [id, at] of Object.entries(raw.done)) if (isMemoryId(id) && isIso(at)) out.done[id] = at
  if (isPlainObject(raw.shards))
    for (const [id, n] of Object.entries(raw.shards)) if (isMemoryId(id) && Number.isInteger(n) && (n as number) > 0 && (n as number) < shardTotal(id)) out.shards[id] = n as number
  return out
}

export type MemoryOp = { type: 'set-done'; id: string; done: boolean } | { type: 'set-shards'; id: string; shards: number }

export class MemoryError extends Error {
  constructor(message: string) {
    super(message)
    this.name = 'MemoryError'
  }
}

/**
 * Marquer obtenu ne touche pas aux fragments ; trouver le dernier fragment marque le souvenir obtenu
 * (le compteur est alors effacé : obtenu = tous les fragments).
 */
export function applyMemoryOp(data: MemoriesData, op: MemoryOp, now: Date): MemoriesData {
  if (!isMemoryId(op.id)) throw new MemoryError('Souvenir inconnu.')
  const done = { ...data.done }
  const shards = { ...data.shards }
  if (op.type === 'set-done') {
    if (op.done) done[op.id] = data.done[op.id] ?? now.toISOString()
    else delete done[op.id]
    return { done, shards }
  }
  const total = shardTotal(op.id)
  if (!Number.isInteger(op.shards) || op.shards < 0 || op.shards > total) throw new MemoryError(`Nombre de fragments invalide (0 à ${total}).`)
  delete shards[op.id]
  if (op.shards === total) done[op.id] = data.done[op.id] ?? now.toISOString()
  else {
    if (op.shards > 0) shards[op.id] = op.shards
    delete done[op.id]
  }
  return { done, shards }
}

/** Fragments à afficher : tous quand le souvenir est obtenu. */
export const shardsOf = (data: MemoriesData, id: string): number => (data.done[id] ? shardTotal(id) : (data.shards[id] ?? 0))

export function summarizeMemories(data: MemoriesData) {
  // « commencés » : fragments trouvés et souvenir pas encore obtenu (un souvenir obtenu à la main peut garder un compteur)
  return { done: Object.keys(data.done).length, started: Object.keys(data.shards).filter((id) => !data.done[id]).length, total: MEMORY_TOTAL }
}
