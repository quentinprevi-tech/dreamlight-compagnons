/**
 * Guides des habitants de « The Keepsake Sea » (extension payante, sortie le 18/11/2026).
 * Source : fiches du Dreamlight Valley Wiki (Milo, Captain Jack Sparrow, Megara, Captain Hook, Wendy), relevées le 06/12/2026.
 * Les étapes sont résumées en français ; les noms de quêtes, de lieux et d'objets restent en anglais (aucun nom français
 * officiel relevé). Coût de la maison : seulement quand la fiche le chiffre.
 */
export const KEEPSAKE_GUIDES_VERIFIED_AT = '2026-12-06'

export interface VillagerGuide {
  /** Nom de la fiche du wiki */
  wikiPage: string
  unlockQuest: string
  /** Étapes de déblocage, dans l'ordre */
  steps: string[]
  house: string
  houseCost?: number
  /** Compagnon donné par l'amitié (fiche du wiki) */
  companion?: string
  storyQuests: string[]
  friendshipQuests: string[]
  /** Récompenses par niveau d'amitié (le niveau 10 suit la dernière quête d'amitié) */
  rewards: { level: number; items: string[] }[]
}

const coins = (n: number) => `${n} pièces étoilées`
// Niveaux 3 et 6 : un « Design Motif » (motif de design) propre à l'univers
const rewards = (l2: string, l5: string, l8: string, l10: string[]) => [
  { level: 2, items: [l2] },
  { level: 3, items: ['Design Motif'] },
  { level: 4, items: [coins(500)] },
  { level: 5, items: [l5] },
  { level: 6, items: ['Design Motif'] },
  { level: 7, items: [coins(1000)] },
  { level: 8, items: [l8] },
  { level: 9, items: ['Touch of Magic Material'] },
  { level: 10, items: l10 },
]

export const KEEPSAKE_GUIDES: Record<string, VillagerGuide> = {
  milo: {
    wikiPage: 'Milo',
    unlockQuest: 'The Four Guardians',
    steps: [
      'Posséder l’extension, avoir débloqué Ursula et terminé les premières quêtes principales (With Great Power…, Friendship Is Everything, Making Cents of Things, Scrooge McDuck’s Grand Re-opening, Fishing Expedition).',
      'Récupérer la lettre d’Ursula au courrier : la quête Just Keep Swimming apprend la forme sirène.',
      'A Kingdom Across the Sea : poser la statue dans l’eau de Dazzle Beach, plonger dans le tourbillon et trouver le sous-marin de Milo ; terminer Sunken Echo: The Binoculars.',
      'The Four Guardians : suivre Dory jusqu’à la clé de Milo, ouvrir la porte de Peddler’s Post, réparer l’arche du bateau pirate et terminer Sunken Echo: The Rain Boots.',
      'Placer Milo’s Submarine à Shipwreck Shores et payer 2 500 pièces.',
    ],
    house: 'Milo’s Submarine',
    houseCost: 2500,
    storyQuests: ['A Kingdom Across the Sea', 'The Four Guardians'],
    friendshipQuests: ['Field Research', 'The Ungrateful Dead', 'Mssng Lttrs', 'The Curious Curator'],
    rewards: rewards('Historian’s Desk', 'Antique Submarine Model', 'Vintage Museum Projector', ['Expedition Jacket', 'Expedition Gloves', 'Expedition Boots (2 modèles)']),
  },
  'jack-sparrow': {
    wikiPage: 'Captain Jack Sparrow',
    unlockQuest: 'The Enchanted Ship',
    steps: [
      'Suivre l’histoire de l’extension jusqu’à la fin de The Four Guardians (Milo).',
      'Captain of the Dead : fabriquer une Tattered Phantom Cloak pour franchir la porte de l’Infernal Fortress, cuisiner Kraken’s Catch et Sea Biscuit pour le capitaine squelette.',
      'Terminer Sunken Echo: First Aid Kit et revenir voir le capitaine squelette : rencontre avec Jack Sparrow.',
      'The Enchanted Ship : retrouver les cinq pièces du navire à Shipwreck Shores, terminer Sunken Echo: The Helmet, prendre Jack dans l’équipage et naviguer jusqu’à l’île du Guardian of Resilience.',
      'Placer sa maison à Shipwreck Shores et payer la construction (montant non relevé).',
    ],
    house: 'Captain Jack Sparrow’s Hideout',
    storyQuests: ['Captain of the Dead', 'The Enchanted Ship'],
    friendshipQuests: ['Bring Me That Horizon', 'Shellfish Behavior', 'Not All Treasure Is Gold', 'Them Crooked Pirates'],
    rewards: rewards('Cavalier’s Hair', 'Fossilized Sea Creature Display', 'Pirate Den Counter', ['Red Sailor’s Trophy Necklace', 'Sailing Sparrow Rings', 'Red Cavalier’s Coat', 'Sailing Sparrow Shirt']),
  },
  megara: {
    wikiPage: 'Megara',
    unlockQuest: 'A Piece of Cake',
    steps: [
      'Suivre l’histoire jusqu’à la fin de The Enchanted Ship (Jack Sparrow).',
      'A Slippery Situation : réussir l’épreuve du Guardian of Resilience, naviguer jusqu’à Candy Cove et accoster à Frosted Fjord.',
      'Aider Megara à réparer le Ribbon Candy Bridge et le Broken Gumball Machine, puis la suivre jusqu’à l’Oracle.',
      'A Piece of Cake (Shortcake Summit) : résoudre les trois énigmes, porter la tenue Legendary Confectioner, allumer dix bougies jusqu’au sommet, puis terminer Sunken Echo: The Art Supplies.',
      'Placer Megara’s House et payer 7 500 pièces.',
    ],
    house: 'Megara’s House',
    houseCost: 7500,
    companion: 'Baby Pegasus',
    storyQuests: ['A Slippery Situation', 'A Piece of Cake'],
    friendshipQuests: ['The Statue’s Secret', 'Oceans of Truth', 'The Unbreakable Parchment', 'Worst! Pirates! Ever!'],
    rewards: rewards('Muse Mirror', 'Divine Grapes Basin', 'Divine Grapes Bed', ['Purple Classical Chiton Top', 'Golden Classical Muse Armlets', 'Purple Classical Chiton Shorts', 'Golden Classical Muse Sandals']),
  },
  'captain-hook': {
    wikiPage: 'Captain Hook',
    unlockQuest: 'No Pirates Allowed',
    steps: [
      'Suivre l’histoire jusqu’à la fin de A Piece of Cake (Megara).',
      'Donut of Destiny : fouiller la cachette pirate de Peppermint Plaza, naviguer jusqu’à Donut Island, réparer les Enchanted Candy Glasses, terminer Sunken Echo: The Fancy Hat et naviguer avec Crochet jusqu’à Sweetwater Wharf.',
      'I CaaAAAannn SpeeeaAAAAAAKKkk WWWHHAAAAALEeee!!! (Dory nécessaire) : réparer le navire de Crochet, cuisiner Candied Oyster et Cute Cake Pops pour le narval, terminer Sunken Echo: The Cookie Cutters et apporter les trois Keepsakes au Guardian of Expression.',
      'No Pirates Allowed : au Kingdom of Oublié, Crochet est enfermé dans le Grand Garden ; préparer Gourd-geous Casserole, Taro Turtle Bread et Mermaid Milkshake, pêcher le Rare Mango Wrasse.',
      'Placer The Jolly Roger et payer la construction (montant non relevé).',
    ],
    house: 'The Jolly Roger',
    companion: 'Classic Crocodile',
    storyQuests: ['Donut of Destiny', 'I CaaAAAannn SpeeeaAAAAAAKKkk WWWHHAAAAALEeee!!!', 'No Pirates Allowed'],
    friendshipQuests: ['Smeecoming Smee', 'The Calamitous Crew', 'The Treasure Trap', 'Hook’s Souvenirs'],
    rewards: rewards('Pirate Ship Painting', 'Peter Pan’s Wanted Poster', 'Jolly Roger Windows', ['Red Cavalier’s Hat', 'Captain’s Cravat with Ruby Pin', 'Red Cavalier’s Breeches', 'Brown Cavalier’s Boots']),
  },
  wendy: {
    wikiPage: 'Wendy',
    unlockQuest: 'Forging Friendships',
    steps: [
      'Suivre l’histoire jusqu’à la fin de No Pirates Allowed (Crochet).',
      'The Pinky Promise : retrouver Wendy dans le Grand Garden, réparer les fontaines à axolotls, rassembler les morceaux de son dessin dans les Coral Depths et terminer Sunken Echo: The Pool Floatie.',
      'The Forgotten Throne Room : repêcher les trois clés dans des épaves, ouvrir la salle du trône de Saltwater Square et terminer Sunken Echo: The Seashell.',
      'Forging Friendships : fabriquer la Narwhal Treat, demander à chaque membre de l’équipage ce que signifie l’audace, reforger le Keepsake et réveiller le Guardian of Boldness dans la Forgotten Lagoon.',
      'Placer Wendy’s House et payer la construction (montant non relevé).',
    ],
    house: 'Wendy’s House',
    companion: 'Nana',
    storyQuests: ['The Pinky Promise', 'The Forgotten Throne Room', 'Forging Friendships', 'You Have to Believe'],
    friendshipQuests: ['Journal to Adventure', 'Picture Perfect', 'A Villainous Twist', 'Back to Page One'],
    rewards: rewards('Never Land Light', 'Wooden Ship Toy Box', 'Wendy’s Darling Dress-Up Tent', ['Silhouette Cameo Earrings', 'Summer Vintage Academy Bow', 'Summer Vintage Academy Dress', 'Summer Vintage Academy Shoes']),
  },
}
