import { useStoredFeature, type StoredFeature } from '../../lib/useStoredFeature'
import { applyMemoryOp, emptyMemories, MemoryError, type MemoriesData, type MemoryOp } from './model'
import { loadMemories, updateMemories } from './storage'

export type MemoriesState = StoredFeature<MemoriesData, MemoryOp>

const OPTIONS = {
  load: loadMemories,
  update: updateMemories,
  applyOp: applyMemoryOp,
  empty: emptyMemories,
  isRefusal: (err: unknown): err is Error => err instanceof MemoryError,
  what: 'les souvenirs',
}

export const useMemories = (): MemoriesState => useStoredFeature(OPTIONS)
