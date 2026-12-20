import type { CritterVariant } from './data'

/**
 * Ce que chaque compagnon (animal obtenu) aide à ramasser : « capacité de collecte ».
 *
 * Source : champ « Hangout Bonus » de la fiche de CHAQUE variante sur le wiki
 * (https://dreamlightvalleywiki.com/<Nom_anglais>, infobox `hangout`), relevé le 06/12/2026 pour les
 * 105 variantes (texte des fiches : « It can collect <X> resources near to the player »).
 * Toutes les variantes d'une même espèce ont la même valeur, y compris les variantes « Toon » (Parts) et le
 * bébé dragon bleu sarcelle (Snippets), que la version précédente laissait « non renseignés ».
 *
 * Recoupement : pour les 14 espèces qu'ils couvrent, les trois guides consultés le 12/11/2026 (liens ci-dessous)
 * concordent avec le wiki (ils détaillent parfois la ressource : « fruits » pour la cueillette de l'écureuil,
 * « fruits de mer » pour la pêche de la tortue).
 *
 * Les catégories reprennent celles du wiki ; leurs libellés français sont ceux des métiers de l'app
 * (Pêche, Jardinage…), indicatifs, non vérifiés en jeu. Pour corriger : SPECIES_GATHER (jamais un identifiant).
 */

export const GATHERING_VERIFIED_AT = '2026-12-06'
export const GATHERING_SOURCES = [
  { label: 'fiches du wiki (06/12/2026)', url: 'https://dreamlightvalleywiki.com/Critters' },
  { label: 'Destructoid (31/10/2025)', url: 'https://www.destructoid.com/all-companion-abilities-and-rewards-in-disney-dreamlight-valley/' },
  { label: 'GameGrin (22/06/2025)', url: 'https://www.gamegrin.com/news/what-does-each-companion-in-disney-dreamlight-valley-help-with/' },
  { label: 'guide Steam (08/2025)', url: 'https://steamcommunity.com/sharedfiles/filedetails/?id=3542603620' },
] as const

export type GatherId = 'foraging' | 'gardening' | 'fishing' | 'flowers' | 'mining' | 'digging' | 'parts' | 'snippets'

export interface GatherType {
  id: GatherId
  /** Libellé français indicatif (non vérifié en jeu) */
  label: string
  emoji: string
  /** Terme anglais du wiki (« Hangout Bonus ») */
  termEn: string
}

export const GATHER_TYPES: GatherType[] = [
  { id: 'foraging', label: 'Cueillette', emoji: '🧺', termEn: 'Foraging' },
  { id: 'gardening', label: 'Jardinage', emoji: '🌱', termEn: 'Gardening' },
  { id: 'fishing', label: 'Pêche', emoji: '🎣', termEn: 'Fishing' },
  { id: 'flowers', label: 'Fleurs', emoji: '🌸', termEn: 'Flowers' },
  { id: 'mining', label: 'Extraction', emoji: '⛏️', termEn: 'Mining' },
  { id: 'digging', label: 'Excavation', emoji: '🪏', termEn: 'Digging' },
  { id: 'parts', label: 'Courbage temporel', emoji: '⏳', termEn: 'Parts' },
  { id: 'snippets', label: 'Anigamis', emoji: '✨', termEn: 'Snippets' },
]

export const GATHER_BY_ID = Object.fromEntries(GATHER_TYPES.map((g) => [g.id, g])) as Record<GatherId, GatherType>

/** Capacité par identifiant d'espèce (`SPECIES` dans `data.ts`). Absente = non renseignée. */
export const SPECIES_GATHER: Record<string, GatherId> = {
  sunbird: 'flowers',
  squirrel: 'foraging',
  crocodile: 'fishing',
  rabbit: 'gardening',
  raven: 'digging',
  'sea-turtle': 'fishing',
  fox: 'fishing',
  raccoon: 'mining',
  capybara: 'parts',
  cobra: 'parts',
  monkey: 'parts',
  owl: 'snippets',
  'baby-dragon': 'snippets',
  pegasus: 'snippets',
  goose: 'gardening',
  skunk: 'gardening',
  'sweet-bee': 'flowers',
  hedgehog: 'foraging',
  toucan: 'flowers',
  meringuin: 'foraging',
  axolotl: 'fishing',
}

/** Exceptions par variante (`null` = non renseignée malgré l'espèce). Aucune selon le wiki au 06/12/2026. */
export const VARIANT_GATHER_OVERRIDE: Record<string, GatherId | null> = {}

/** Capacité de collecte d'une variante, ou `undefined` si elle n'est pas renseignée. */
export function gatherOf(variant: Pick<CritterVariant, 'id' | 'species'>): GatherId | undefined {
  if (Object.hasOwn(VARIANT_GATHER_OVERRIDE, variant.id)) return VARIANT_GATHER_OVERRIDE[variant.id] ?? undefined
  return Object.hasOwn(SPECIES_GATHER, variant.species) ? SPECIES_GATHER[variant.species] : undefined
}

export function gatherLabel(id: GatherId): string {
  const g = GATHER_BY_ID[id]
  return `${g.emoji} ${g.label}`
}
