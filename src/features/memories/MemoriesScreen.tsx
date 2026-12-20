import { useEffect, useMemo, useState, type ReactNode } from 'react'
import { BottomSheet } from '../../components/BottomSheet'
import { FilterChips } from '../../components/FilterChips'
import { ProgressBar } from '../../components/ProgressBar'
import { COLLECTIONS } from '../../data/characters'
import { WIKI_BASE } from '../../data/portraits'
import { hrefFor } from '../../lib/router'
import {
  ACTIVITY_HELP,
  ACTIVITY_LABEL,
  COLOR_LABEL,
  DEFAULT_MEMORY_FILTERS,
  filterMemories,
  groupLabel,
  KIND_LABEL,
  loadMemoryCatalog,
  memoryImage,
  memoryName,
  type MemoryCatalog,
  type MemoryFilters,
} from './catalog'
import { shardsOf, shardTotal, summarizeMemories, type MemoryOp } from './model'
import type { MemoryActivity, MemoryKind, MemoryRecord } from './types'
import type { MemoriesState } from './useMemories'

const PAGE = 60
const collectionLabel = (id: string) => COLLECTIONS.find((c) => c.id === id)?.label ?? id
const EXTENSIONS = ['base', 'eternity', 'storybook', 'wishblossom', 'honeyglow', 'keepsake'] as const

function useCatalog() {
  const [state, setState] = useState<{ catalog: MemoryCatalog | null; failed: boolean }>({ catalog: null, failed: false })
  const [attempt, setAttempt] = useState(0)
  useEffect(() => {
    let cancelled = false
    loadMemoryCatalog().then(
      (catalog) => !cancelled && setState({ catalog, failed: false }),
      () => !cancelled && setState({ catalog: null, failed: true }),
    )
    return () => {
      cancelled = true
    }
  }, [attempt])
  return { ...state, retry: () => (setState({ catalog: null, failed: false }), setAttempt((n) => n + 1)) }
}

export function MemoriesScreen({ memories }: { memories: MemoriesState }) {
  const { data, apply, error } = memories
  const { catalog, failed, retry } = useCatalog()
  const [filters, setFilters] = useState<MemoryFilters>(DEFAULT_MEMORY_FILTERS)
  const [limit, setLimit] = useState(PAGE)
  const [openId, setOpenId] = useState<string | null>(null)
  const [message, setMessage] = useState<string | null>(null)
  const summary = summarizeMemories(data)

  const set = <K extends keyof MemoryFilters>(key: K, value: MemoryFilters[K]) => {
    setFilters((f) => ({ ...f, [key]: value }))
    setLimit(PAGE)
  }
  const shown = useMemo(() => (catalog ? filterMemories(catalog, data, filters) : []), [catalog, data, filters])
  const open = catalog && openId ? catalog.byId.get(openId) : undefined
  const run = async (op: MemoryOp) => setMessage(await apply(op))

  return (
    <div className="animate-fade-up">
      <div className="sticky top-0 z-20 -mx-4 bg-night-900/80 px-4 pt-[max(0.5rem,env(safe-area-inset-top))] pb-2 backdrop-blur-md">
        <a href={hrefFor({ name: 'collection' })} className="text-xs font-semibold text-gold-200">
          ‹ Collection
        </a>
        <h1 className="text-gold font-magic text-3xl font-bold">Souvenirs</h1>
      </div>

      {(error || message) && (
        <p role="alert" className="mt-3 rounded-2xl bg-rose-100 p-3 text-sm text-rose-800">
          {error ?? message}
        </p>
      )}

      <section className="glass mt-3 rounded-3xl p-4" aria-label="Résumé">
        <ProgressBar done={summary.done} total={summary.total} label="Souvenirs obtenus" />
        <p className="mt-2 text-sm font-semibold text-plum-900" data-testid="memories-progress">
          {summary.done} obtenu{summary.done > 1 ? 's' : ''} sur {summary.total}
          {summary.started > 0 && ` · ${summary.started} commencé${summary.started > 1 ? 's' : ''}`}
        </p>
        <p className="mt-1 text-xs text-plum-600">
          Fragments d’activité : orbes au hasard, toujours de la même activité pour un souvenir donné, sans emplacement. Emplacement fixe : un papier scintillant à ramasser une fois.
        </p>
      </section>

      {failed ? (
        <div className="glass mt-4 rounded-3xl p-4 text-center" role="alert">
          <p className="text-plum-900">Le catalogue des souvenirs n’a pas pu être chargé (connexion ?). Ton suivi est intact.</p>
          <button onClick={retry} className="mt-3 rounded-full bg-plum-700 px-4 py-2 font-semibold text-white">
            Réessayer
          </button>
        </div>
      ) : !catalog ? (
        <p className="mt-10 animate-pulse text-center font-display text-lg text-gold-200">🔮 Rassemblement des souvenirs…</p>
      ) : (
        <>
          <input
            type="search"
            value={filters.query}
            onChange={(e) => set('query', e.target.value)}
            placeholder="Rechercher (nom, lieu, quête, en anglais)…"
            aria-label="Rechercher un souvenir"
            className="mt-3 w-full rounded-2xl border-0 bg-white px-4 py-3 text-base text-plum-900 shadow-sm ring-1 ring-gold-300/40 outline-none placeholder:text-plum-300 focus:ring-2 focus:ring-gold-400"
          />
          <FilterChips
            label="Statut"
            chips={[
              { id: 'all', label: `Tous (${summary.total})` },
              { id: 'missing', label: `Manquants (${summary.total - summary.done})` },
              { id: 'started', label: `Commencés (${summary.started})` },
              { id: 'done', label: `✓ Obtenus (${summary.done})` },
            ]}
            value={filters.status}
            onChange={(v) => set('status', v)}
          />
          <FilterChips<'all' | MemoryKind>
            label="Type d’obtention"
            chips={[{ id: 'all', label: 'Tous types' }, ...(Object.keys(KIND_LABEL) as MemoryKind[]).map((k) => ({ id: k, label: KIND_LABEL[k] }))]}
            value={filters.kind}
            onChange={(v) => set('kind', v)}
          />
          <FilterChips<'all' | MemoryActivity>
            label="Activité"
            chips={[{ id: 'all', label: 'Toutes activités' }, ...(Object.keys(ACTIVITY_LABEL) as MemoryActivity[]).map((k) => ({ id: k, label: ACTIVITY_LABEL[k] }))]}
            value={filters.activity}
            onChange={(v) => set('activity', v)}
          />
          <FilterChips<MemoryFilters['collection']>
            label="Extension"
            chips={[
              { id: 'all', label: 'Toutes extensions' },
              ...EXTENSIONS.map((c) => ({ id: c, label: collectionLabel(c) })),
              { id: 'unknown', label: 'Non indiquée' },
            ]}
            value={filters.collection}
            onChange={(v) => set('collection', v)}
          />
          <div className="mt-3 flex items-center gap-2">
            <label className="text-xs font-semibold text-plum-100" htmlFor="memory-group">
              Univers ou série
            </label>
            <select id="memory-group" value={filters.group} onChange={(e) => set('group', e.target.value)} className="min-w-0 flex-1 rounded-xl bg-white px-3 py-2 text-sm text-plum-900">
              <option value="all">Tous</option>
              {catalog.groups.map((g) => (
                <option key={g} value={g}>
                  {groupLabel(g)}
                </option>
              ))}
            </select>
            <span className="text-xs text-plum-100" data-testid="memories-count">
              {shown.length} souvenir{shown.length > 1 ? 's' : ''}
            </span>
          </div>

          {shown.length === 0 ? (
            <p className="mt-8 text-center text-plum-100/80">Aucun souvenir ne correspond.</p>
          ) : (
            <ul className="mt-3 space-y-2" aria-label="Souvenirs">
              {shown.slice(0, limit).map((m) => {
                const done = !!data.done[m.id]
                const total = shardTotal(m.id)
                const name = memoryName(m)
                return (
                  <li key={m.id} data-testid="memory-row" className="glass flex items-center gap-2 rounded-2xl p-2">
                    <button
                      onClick={() => run({ type: 'set-done', id: m.id, done: !done })}
                      role="checkbox"
                      aria-checked={done}
                      aria-label={`Obtenu : ${name}`}
                      className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-lg ${done ? 'bg-emerald-600 text-white' : 'bg-plum-100 text-plum-400'}`}
                    >
                      {done ? '✓' : '○'}
                    </button>
                    <button onClick={() => setOpenId(m.id)} className="flex min-w-0 flex-1 items-center gap-2 text-left" aria-label={`Ouvrir ${name}`}>
                      <img src={memoryImage(m)} alt="" loading="lazy" className="h-9 w-16 shrink-0 rounded-lg bg-plum-100 object-cover" />
                      <span className="min-w-0">
                        <span className="block truncate font-semibold text-plum-900">{name}</span>
                        <span className="block truncate text-xs text-plum-600">
                          {m.activity ? ACTIVITY_LABEL[m.activity] : KIND_LABEL[m.kind]}
                          {total > 1 && ` · ${shardsOf(data, m.id)}/${total} fragments`}
                          {m.collection && m.collection !== 'base' && <span className="ml-1 rounded-full bg-indigo-100 px-1.5 text-indigo-800">{collectionLabel(m.collection)}</span>}
                        </span>
                      </span>
                    </button>
                  </li>
                )
              })}
            </ul>
          )}
          {shown.length > limit && (
            <button onClick={() => setLimit((n) => n + PAGE)} className="mt-3 w-full rounded-full bg-white/15 px-4 py-3 font-semibold text-plum-50 ring-1 ring-white/20">
              Afficher plus ({shown.length - limit} restants)
            </button>
          )}
          <p className="mt-6 px-1 pb-2 text-center text-xs text-plum-200/70">
            Catalogue : Dreamlight Valley Wiki ({catalog.memories.length} souvenirs), relevé le {new Date(`${catalog.verified}T12:00:00`).toLocaleDateString('fr-FR')}. Noms, lieux et quêtes en anglais : aucune traduction officielle connue. Les souvenirs de The Keepsake Sea sont encore incomplets sur le wiki (notes de version : « TBA »).
          </p>
        </>
      )}

      {open && <MemorySheet memory={open} done={!!data.done[open.id]} shards={shardsOf(data, open.id)} onOp={run} onClose={() => setOpenId(null)} />}
    </div>
  )
}

function MemorySheet({ memory: m, done, shards, onOp, onClose }: { memory: MemoryRecord; done: boolean; shards: number; onOp: (op: MemoryOp) => void; onClose: () => void }) {
  const total = shardTotal(m.id)
  const page = m.kind === 'story' || m.kind === 'event' ? m.en.replace(/ /g, '_') : 'Memories'
  const row = (label: string, value: ReactNode) => (
    <div className="py-1.5">
      <dt className="text-xs font-semibold text-plum-500">{label}</dt>
      <dd className="text-sm text-plum-900">{value}</dd>
    </div>
  )
  return (
    <BottomSheet onClose={onClose} labelledBy="memory-title" panelClassName="max-h-[90dvh] overflow-y-auto overscroll-contain bg-white px-5 pt-3 pb-[max(1.25rem,env(safe-area-inset-bottom))]">
      <h2 id="memory-title" className="font-display text-2xl font-semibold text-plum-900">
        {memoryName(m)}
      </h2>
      {memoryName(m) !== m.en && <p className="text-xs text-plum-500">Nom du wiki : {m.en}</p>}
      <img src={memoryImage(m)} alt={`Image du souvenir ${m.en}`} className="mt-3 w-full rounded-2xl bg-plum-100 object-cover" />

      <button
        onClick={() => onOp({ type: 'set-done', id: m.id, done: !done })}
        role="checkbox"
        aria-checked={done}
        className={`mt-3 w-full rounded-full px-4 py-3 font-semibold ${done ? 'bg-emerald-600 text-white' : 'bg-plum-100 text-plum-800'}`}
      >
        {done ? '✓ Obtenu' : 'Marquer comme obtenu'}
      </button>

      {total > 1 && (
        <div className="mt-3 flex items-center gap-3 rounded-2xl bg-plum-50 p-3" data-testid="memory-shards">
          <button onClick={() => onOp({ type: 'set-shards', id: m.id, shards: shards - 1 })} disabled={shards === 0} aria-label="Un fragment de moins" className="h-10 w-10 rounded-full bg-white text-xl font-bold text-plum-800 ring-1 ring-plum-200 disabled:opacity-40">
            −
          </button>
          <span className="flex-1 text-center text-sm font-semibold text-plum-900">
            {shards}/{total} fragments
          </span>
          <button onClick={() => onOp({ type: 'set-shards', id: m.id, shards: shards + 1 })} disabled={shards === total} aria-label="Un fragment de plus" className="h-10 w-10 rounded-full bg-white text-xl font-bold text-plum-800 ring-1 ring-plum-200 disabled:opacity-40">
            +
          </button>
        </div>
      )}
      {m.kind === 'activity' && <p className="mt-2 text-xs text-amber-800">10 fragments selon GameRant et le wiki Fandom ; TheGamer en compte 5. À vérifier en jeu.</p>}

      <dl className="mt-3 divide-y divide-plum-100">
        {row('Type d’obtention', KIND_LABEL[m.kind])}
        {row('Univers ou série', groupLabel(m.group))}
        {m.activity && row('Comment', `Orbes ${m.color ? COLOR_LABEL[m.color] : '(couleur non relevée)'} obtenues au hasard ${ACTIVITY_HELP[m.activity]}, n’importe où.`)}
        {row('Extension', m.collection ? collectionLabel(m.collection) : 'Non indiquée par le wiki')}
        {m.where && row('Lieu (texte du wiki)', <span lang="en">{m.where}</span>)}
        {m.how && row('Obtention (texte du wiki)', <span lang="en">{m.how}</span>)}
        {m.quests && m.quests.length > 0 && row(m.quests.length > 1 ? 'Quêtes' : 'Quête', <span lang="en">{m.quests.join(' · ')}</span>)}
        {m.kind === 'event' && row('Disponibilité', 'Seulement pendant l’événement concerné ; l’application ne suit pas son retour.')}
        {(m.kind === 'story' || m.kind === 'event') && !m.piecesKnown && row('Pièces', 'Nombre non indiqué par le wiki')}
        {m.added && row('Ajouté en', `version ${m.added} (historique du wiki)`)}
      </dl>
      <p className="mt-3 text-xs text-plum-500">
        Source :{' '}
        <a href={`${WIKI_BASE}/${page}`} target="_blank" rel="noreferrer" className="font-semibold text-plum-700 underline">
          Dreamlight Valley Wiki
        </a>
        , relevé le 06/12/2026.
      </p>
    </BottomSheet>
  )
}
