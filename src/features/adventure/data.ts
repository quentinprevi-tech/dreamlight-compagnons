/**
 * Compagnons d'aventure (« Adventure Companions »), nouveau type de compagnon de « The Keepsake Sea ».
 * Source : fiches Dory, Flounder, Sebastian et page Companions du Dreamlight Valley Wiki, relevées le 06/12/2026.
 * Ils suivent le joueur sous l'eau (forme sirène) et sur terre dans une bulle ; ils ont des discussions et reçoivent des cadeaux.
 * Ce ne sont PAS des animaux : aucun nourrissage ni seuil d'apprivoisement.
 * Amitié : la page Companions indique 5 niveaux pour tout compagnon ; les fiches listent 4 récompenses sans préciser
 * leur niveau (ordre du wiki conservé).
 */
export const ADVENTURE_VERIFIED_AT = '2026-12-06'
export const ADVENTURE_MAX_LEVEL = 5

export interface AdventureCompanion {
  id: string
  /** Nom français : celui des films (Dory, Polochon, Sébastien) */
  name: string
  nameEn: string
  universe: string
  /** `standard` : toute personne qui possède l'extension ; `deluxe` : éditions Deluxe ou Ultimate seulement */
  edition: 'standard' | 'deluxe'
  howTo: string
  quest?: string
  /** Récompenses d'amitié, dans l'ordre du wiki */
  rewards: string[]
  wikiPage: string
  /** Vignette du wiki (chemin sous /images/thumb/, 120 px) */
  img: string
}

export const ADVENTURE_COMPANIONS: AdventureCompanion[] = [
  {
    id: 'dory',
    name: 'Dory',
    nameEn: 'Dory',
    universe: 'Le Monde de Nemo',
    edition: 'standard',
    howTo: 'Rencontrée et obtenue pendant la quête d’histoire de Milo « The Four Guardians ».',
    quest: 'The Four Guardians',
    rewards: ['Electric Eel Kelp ×3', 'Inventaire +4', 'Tarnished Doubloons ×3', 'Coral Companion Cavern (meuble)'],
    wikiPage: 'Dory',
    img: '3/3d/Dory.png',
  },
  {
    id: 'flounder',
    name: 'Polochon',
    nameEn: 'Flounder',
    universe: 'La Petite Sirène',
    edition: 'deluxe',
    howTo: 'Contenu des éditions Deluxe ou Ultimate : à réclamer au courrier, puis débloqué par la quête « Undersea Reunion », qui commence après « The Four Guardians ». Peut aussi accompagner Ariel ou le prince Éric.',
    quest: 'Undersea Reunion',
    rewards: ['Dark Pearl ×3', 'Inventaire +4', 'Ancient Artifact ×3', 'Gilded Shell Bracers (vêtement)'],
    wikiPage: 'Flounder',
    img: '8/85/Flounder.png',
  },
  {
    id: 'sebastian',
    name: 'Sébastien',
    nameEn: 'Sebastian',
    universe: 'La Petite Sirène',
    edition: 'deluxe',
    howTo: 'Contenu des éditions Deluxe ou Ultimate : à réclamer au courrier, puis débloqué par la quête « Undersea Reunion », qui commence après « The Four Guardians ». Peut aussi accompagner Ariel ou le prince Éric.',
    quest: 'Undersea Reunion',
    rewards: ['Mermaid’s Purse ×3', 'Inventaire +4', 'Treasure Map ×3', 'Royal Coral Crown (vêtement)'],
    wikiPage: 'Sebastian',
    img: 'a/a8/Sebastian.png',
  },
]
