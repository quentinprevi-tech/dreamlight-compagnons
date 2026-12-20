import { useState } from 'react'
import { Stepper } from '../../components/Stepper'
import { WIKI_BASE } from '../../data/portraits'
import { hrefFor } from '../../lib/router'
import { useStoredFeature, type StoredFeature } from '../../lib/useStoredFeature'
import { ADVENTURE_COMPANIONS, ADVENTURE_MAX_LEVEL, ADVENTURE_VERIFIED_AT } from './data'
import { AdventureError, applyAdventureOp, emptyAdventure, loadAdventure, updateAdventure, type AdventureData, type AdventureOp } from './model'

export type AdventureState = StoredFeature<AdventureData, AdventureOp>
const OPTIONS = {
  load: loadAdventure,
  update: updateAdventure,
  applyOp: applyAdventureOp,
  empty: emptyAdventure,
  isRefusal: (err: unknown): err is Error => err instanceof AdventureError,
  what: 'les compagnons d’aventure',
}
export const useAdventure = (): AdventureState => useStoredFeature(OPTIONS)

const thumb = (img: string) => {
  const file = img.split('/').pop()!
  return `${WIKI_BASE}/images/thumb/${img}/120px-${file}`
}

/** Compagnons d'aventure de The Keepsake Sea : obtention, édition requise, amitié (1 à 5) et récompenses. */
export function AdventureScreen({ adventure }: { adventure: AdventureState }) {
  const { data, apply, error } = adventure
  const [message, setMessage] = useState<string | null>(null)
  const run = async (op: AdventureOp) => setMessage(await apply(op))
  const obtained = ADVENTURE_COMPANIONS.filter((c) => data[c.id]?.obtained).length

  return (
    <div className="animate-fade-up">
      <div className="sticky top-0 z-20 -mx-4 bg-night-900/80 px-4 pt-[max(0.5rem,env(safe-area-inset-top))] pb-2 backdrop-blur-md">
        <a href={hrefFor({ name: 'collection' })} className="text-xs font-semibold text-gold-200">
          ‹ Collection
        </a>
        <h1 className="text-gold font-magic text-3xl font-bold">Compagnons d’aventure</h1>
      </div>
      {(error || message) && (
        <p role="alert" className="mt-3 rounded-2xl bg-rose-100 p-3 text-sm text-rose-800">
          {error ?? message}
        </p>
      )}
      <p className="mt-3 text-sm text-plum-100/90" data-testid="adventure-progress">
        {obtained} obtenu{obtained > 1 ? 's' : ''} sur {ADVENTURE_COMPANIONS.length}. Ils nagent avec toi en forme sirène et te suivent sur terre dans une bulle ; ce ne sont pas des animaux (ni nourrissage ni apprivoisement).
      </p>
      <ul className="mt-3 space-y-3" aria-label="Compagnons d’aventure">
        {ADVENTURE_COMPANIONS.map((c) => {
          const entry = data[c.id] ?? {}
          return (
            <li key={c.id} className="glass rounded-3xl p-4" data-testid="adventure-card">
              <div className="flex items-center gap-3">
                <img src={thumb(c.img)} alt="" loading="lazy" className="size-16 shrink-0 rounded-2xl bg-plum-100 object-contain" />
                <div className="min-w-0">
                  <h2 className="font-display text-xl font-semibold text-plum-900">{c.name}</h2>
                  <p className="text-xs text-plum-600">
                    {c.universe}
                    {c.nameEn !== c.name && <span lang="en"> · {c.nameEn}</span>}
                  </p>
                  <span className={`mt-1 inline-block rounded-full px-2 py-0.5 text-xs font-semibold ${c.edition === 'deluxe' ? 'bg-amber-100 text-amber-800' : 'bg-emerald-100 text-emerald-800'}`}>
                    {c.edition === 'deluxe' ? 'Édition Deluxe ou Ultimate' : 'Inclus dans l’extension'}
                  </span>
                </div>
              </div>
              <p className="mt-3 text-sm text-plum-900">{c.howTo}</p>
              <div className="mt-3 space-y-2 rounded-2xl bg-plum-50 p-3">
                <label className="flex items-center gap-3 text-sm font-semibold text-plum-800">
                  <input type="checkbox" className="size-5 accent-plum-700" checked={!!entry.obtained} onChange={(e) => run({ type: 'set-obtained', id: c.id, obtained: e.target.checked })} />
                  Obtenu dans ma partie
                </label>
                <div className="flex items-center justify-between gap-2">
                  <span className="text-sm font-semibold text-plum-800">Amitié</span>
                  <Stepper
                    label={`Amitié de ${c.name}`}
                    value={entry.level}
                    min={1}
                    max={ADVENTURE_MAX_LEVEL}
                    format={(v) => (v === undefined ? 'Non renseignée' : `Niveau ${v}/${ADVENTURE_MAX_LEVEL}`)}
                    onChange={(v) => run({ type: 'set-level', id: c.id, level: v ?? null })}
                  />
                </div>
              </div>
              <p className="mt-3 text-xs font-semibold text-plum-700">Récompenses d’amitié (ordre du wiki, niveaux non précisés)</p>
              <p className="text-sm text-plum-900" lang="en">
                {c.rewards.join(' · ')}
              </p>
              <a href={`${WIKI_BASE}/${c.wikiPage}`} target="_blank" rel="noreferrer" className="mt-2 inline-block text-xs text-plum-600 underline">
                Fiche du wiki
              </a>
            </li>
          )
        })}
      </ul>
      <p className="mt-6 px-1 pb-2 text-center text-xs text-plum-200/70">
        D’après les fiches Dory, Flounder, Sebastian et la page Companions du Dreamlight Valley Wiki, relevées le {new Date(`${ADVENTURE_VERIFIED_AT}T12:00:00`).toLocaleDateString('fr-FR')}. Amitié en 5 niveaux selon la page Companions (règle générale des compagnons).
      </p>
    </div>
  )
}
