import { KEEPSAKE_GUIDES, KEEPSAKE_GUIDES_VERIFIED_AT } from '../data/keepsakeGuides'
import { WIKI_BASE } from '../data/portraits'

/** Guide de déblocage, quêtes et récompenses d'un habitant (seulement ceux qui en ont un). */
export function VillagerGuide({ id }: { id: string }) {
  const g = Object.hasOwn(KEEPSAKE_GUIDES, id) ? KEEPSAKE_GUIDES[id] : undefined
  if (!g) return null
  const list = (items: string[]) => <span lang="en">{items.join(' · ')}</span>
  return (
    <details className="mt-4 rounded-2xl bg-sky-50 p-3 text-sm text-plum-900" data-testid="villager-guide">
      <summary className="cursor-pointer font-semibold text-plum-800">🧭 Guide : déblocage, quêtes et récompenses</summary>
      <p className="mt-2 text-xs text-plum-600">
        Quête de déblocage : <strong lang="en">{g.unlockQuest}</strong>
      </p>
      <ol className="mt-2 list-decimal space-y-1 pl-5">
        {g.steps.map((s) => (
          <li key={s}>{s}</li>
        ))}
      </ol>
      <dl className="mt-3 space-y-1">
        <div>
          <dt className="inline font-semibold">Maison : </dt>
          <dd className="inline">
            <span lang="en">{g.house}</span>
            {g.houseCost !== undefined && ` (${g.houseCost.toLocaleString('fr-FR')} pièces étoilées)`}
          </dd>
        </div>
        {g.companion && (
          <div>
            <dt className="inline font-semibold">Compagnon offert : </dt>
            <dd className="inline" lang="en">
              {g.companion}
            </dd>
          </div>
        )}
        <div>
          <dt className="inline font-semibold">Quêtes d’histoire : </dt>
          <dd className="inline">{list(g.storyQuests)}</dd>
        </div>
        <div>
          <dt className="inline font-semibold">Quêtes d’amitié : </dt>
          <dd className="inline">{list(g.friendshipQuests)}</dd>
        </div>
      </dl>
      <p className="mt-3 font-semibold">Récompenses d’amitié</p>
      <ul className="mt-1 space-y-0.5">
        {g.rewards.map((r) => (
          <li key={r.level}>
            <span className="font-semibold">Niv. {r.level} :</span> {list(r.items)}
          </li>
        ))}
      </ul>
      <p className="mt-3 text-xs text-plum-500">
        D’après la{' '}
        <a href={`${WIKI_BASE}/${g.wikiPage.replace(/ /g, '_')}`} target="_blank" rel="noreferrer" className="underline">
          fiche du Dreamlight Valley Wiki
        </a>{' '}
        relevée le {new Date(`${KEEPSAKE_GUIDES_VERIFIED_AT}T12:00:00`).toLocaleDateString('fr-FR')}. Noms de quêtes et d’objets en anglais : traduction officielle non relevée.
      </p>
    </details>
  )
}
