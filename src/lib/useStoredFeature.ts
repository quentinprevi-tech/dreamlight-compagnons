import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { NewerDataError, readEntries } from './db'
import { MigrationError, prepareDatabase } from './migrations'
import { createSync, type Sync } from './sync'
import type { LoadError } from './useCompanions'

export interface StoredFeature<D, O> {
  ready: boolean
  /** Le chargement a échoué : l'app reste bloquée */
  failure: LoadError | null
  data: D
  /** Résout avec `null` si l'opération est enregistrée, sinon avec le message de refus (rien n'est écrit). */
  apply: (op: O) => Promise<string | null>
  /** Relit l'état enregistré (après une restauration dans cet onglet) */
  reload: () => void
  error: string | null
}

interface Options<D, O> {
  load: () => Promise<D>
  update: (op: O, at: Date) => Promise<D>
  applyOp: (data: D, op: O, at: Date) => D
  empty: () => D
  /** Refus métier (affiché là où l'action a lieu, pas dans le bandeau global) */
  isRefusal: (err: unknown) => err is Error
  /** « les souvenirs », « les compagnons »… pour le message d'échec d'actualisation */
  what: string
}

/**
 * Suivi d'une clé IndexedDB (même fonctionnement que useRecipes) : affichage immédiat, l'état ENREGISTRÉ fait foi,
 * synchronisation entre onglets. Les options doivent être stables (définies hors du composant).
 */
export function useStoredFeature<D, O>({ load, update, applyOp, empty, isRefusal, what }: Options<D, O>): StoredFeature<D, O> {
  const [ready, setReady] = useState(false)
  const [failure, setFailure] = useState<LoadError | null>(null)
  const [data, setData] = useState<D>(empty)
  const [error, setError] = useState<string | null>(null)
  const loadedRef = useRef(false)
  const syncRef = useRef<Sync | null>(null)

  const refresh = useCallback(() => {
    if (!loadedRef.current) return
    load().then(setData, () => setError(`Impossible d’actualiser ${what}. Ferme puis rouvre l’app.`))
  }, [load, what])

  useEffect(() => {
    let cancelled = false
    const sync = createSync(() => refresh())
    syncRef.current = sync
    prepareDatabase()
      .then(() => load())
      .then((d) => {
        if (cancelled) return
        setData(d)
        loadedRef.current = true
      })
      .catch(async (err: unknown) => {
        if (cancelled) return
        const readable = await readEntries().then(
          () => true,
          () => false,
        )
        const detail = err instanceof Error ? err.message : String(err)
        if (!cancelled) setFailure({ kind: err instanceof MigrationError ? 'migration' : 'load', detail, readable })
      })
      .finally(() => !cancelled && setReady(true))
    return () => {
      cancelled = true
      loadedRef.current = false
      sync.close()
      syncRef.current = null
    }
  }, [refresh, load])

  const apply = useCallback(
    async (op: O): Promise<string | null> => {
      if (!loadedRef.current) return 'Les données ne sont pas chargées.'
      const at = new Date()
      setData((prev) => {
        try {
          return applyOp(prev, op, at)
        } catch {
          return prev
        }
      })
      try {
        const saved = await update(op, at)
        setError(null)
        setData(saved)
        syncRef.current?.notify('changed')
        return null
      } catch (err) {
        const message = isRefusal(err) || err instanceof NewerDataError ? err.message : 'L’enregistrement a échoué. Vérifie l’espace disponible sur le téléphone.'
        if (!isRefusal(err)) setError(message)
        refresh()
        return message
      }
    },
    [refresh, update, applyOp, isRefusal],
  )

  return useMemo(() => ({ ready, failure, data, apply, reload: refresh, error }), [ready, failure, data, apply, refresh, error])
}
