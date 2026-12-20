import { isPlainObject, readKey, transact } from '../../lib/db'
import { applyMemoryOp, isMemoryId, MEMORIES_KEY, sanitizeMemories, type MemoriesData, type MemoryOp } from './model'

export async function loadMemories(): Promise<MemoriesData> {
  return sanitizeMemories(await readKey(MEMORIES_KEY))
}

/** Entrées brutes dont l'identifiant est inconnu de cette version (souvenirs d'une version plus récente) : jamais supprimées. */
const unknownEntries = (part: unknown): Record<string, unknown> =>
  isPlainObject(part) ? Object.fromEntries(Object.entries(part).filter(([id]) => !isMemoryId(id))) : {}

/** Une opération = une lecture-modification-écriture atomique (deux onglets ne s'écrasent pas). Champs et identifiants inconnus gardés. */
export function updateMemories(op: MemoryOp, now: Date = new Date()): Promise<MemoriesData> {
  return transact({ keys: [MEMORIES_KEY] }, (values) => {
    const raw = values[MEMORIES_KEY]
    const next = applyMemoryOp(sanitizeMemories(raw), op, now)
    const base = isPlainObject(raw) ? raw : {}
    const stored = { ...base, done: { ...unknownEntries(base.done), ...next.done }, shards: { ...unknownEntries(base.shards), ...next.shards } }
    return { ops: { set: [[MEMORIES_KEY, stored]] }, result: next }
  })
}
