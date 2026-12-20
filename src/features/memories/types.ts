import type { CollectionId } from '../../data/characters'

/**
 * - `activity` : fragments aléatoires (orbes) donnés par UNE activité, n'importe où ; aucun emplacement.
 * - `fixed`    : papier scintillant à un emplacement fixe (journaux, carnets…), ramassé une fois.
 * - `story`    : souvenir de la Vallée lié à une quête ou à la progression.
 * - `event`    : souvenir d'événement (disponible seulement pendant l'événement).
 */
export type MemoryKind = 'activity' | 'fixed' | 'story' | 'event'
export type MemoryActivity = 'cooking' | 'thorns' | 'digging' | 'fishing' | 'mining' | 'gardening' | 'flowers' | 'critters' | 'snippets'

export interface MemoryRecord {
  id: string
  /** Nom du wiki (anglais) : aucun nom français officiel connu */
  en: string
  /** Univers (fragments d'activité) ou série (journaux…), en anglais comme sur le wiki */
  group: string
  kind: MemoryKind
  activity?: MemoryActivity
  /** Couleur des orbes (relevé communautaire du wiki) */
  color?: 'blue' | 'green' | 'pink' | 'red' | 'yellow'
  /** Seulement quand le wiki l'indique (jamais déduit pour les fragments d'activité) */
  collection?: Exclude<CollectionId, 'free-upcoming'>
  /** Nombre de fragments suivis quand il dépasse 1 */
  shards?: number
  /** Le wiki donne le nombre de pièces (story / event) */
  piecesKnown?: true
  where?: string
  how?: string
  quests?: string[]
  /** Version du jeu qui l'a ajouté, d'après l'historique de la fiche */
  added?: string
  /** Chemin `h/hh/Fichier.png` sous /images/thumb/ du wiki */
  img: string
}
