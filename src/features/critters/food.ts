import type { CritterVariant } from './data'

/**
 * Nourriture des animaux : aliment PRÉFÉRÉ (« Favorite Food ») et aliments APPRÉCIÉS (« Liked Foods »).
 *
 * Source : infobox de la fiche de chaque variante sur le wiki (`favfood`, `likedfoods`), relevée le 06/12/2026
 * pour les 105 variantes. Le texte des fiches précise : « It will reject any other food ».
 * - La préférence est la même pour toutes les variantes d'une espèce, SAUF les passereaux (une paire de couleurs
 *   de fleurs par variante) : d'où VARIANT_FOOD.
 * - `fr` d'un ingrédient : nom du catalogue des recettes (relevé dans des guides français, non vérifié en jeu).
 *   Absent : aucun nom français connu, le nom anglais est affiché « à confirmer ».
 * - `fr` d'une catégorie (« N'importe quel fruit », « Plats 5 étoiles ») : description française de l'app, pas un
 *   nom officiel.
 * Recoupement : l'agent de recherche du 06/12/2026 (guides Gamewave, GameGrin, Output Lag…) concorde pour
 * écureuil, lapin, crocodile, tortue, renard, raton laveur, capybara, cobra, hibou, oie, toucan, meringue et
 * axolotl ; les guides divergent entre eux pour corbeau, singe, pégase, bébé dragon et mouffette : le wiki fait foi.
 */
export const FOOD_VERIFIED_AT = '2026-12-06'

export interface FoodItem {
  /** Nom ou description en français ; absent = à confirmer */
  fr?: string
  /** Terme anglais du wiki (sert aussi à la recherche) */
  en: string
}

export interface CritterFood {
  favorite: FoodItem[]
  liked: FoodItem[]
}

const i = (en: string, fr?: string): FoodItem => (fr ? { en, fr } : { en })

const ANY_FRUIT = i('Any Fruit', 'N’importe quel fruit')
const ANY_SEAFOOD = i('Any Seafood', 'N’importe quel fruit de mer')
const ANY_FISH = i('Any Fish', 'N’importe quel poisson')
const OTHER_FLOWERS = i('Any other color Flower', 'Fleurs des autres couleurs')

export const SPECIES_FOOD: Record<string, CritterFood> = {
  squirrel: { favorite: [i('Peanut', 'Cacahuète')], liked: [ANY_FRUIT] },
  crocodile: { favorite: [i('Lobster', 'Homard')], liked: [i('Fish and Seafood from the Glade of Trust', 'Poissons et fruits de mer de Glade of Trust')] },
  rabbit: {
    favorite: [i('Carrot', 'Carotte')],
    liked: [i('Grains, Spices & Herbs, Vegetables (Collection menu categories)', 'Céréales, épices et herbes, légumes (catégories du menu Collection)')],
  },
  raven: { favorite: [i('5-Star Meals', 'Plats 5 étoiles')], liked: [i('3-Star and 4-Star Meals', 'Plats 3 et 4 étoiles')] },
  'sea-turtle': { favorite: [i('Seaweed', 'Algue')], liked: [ANY_SEAFOOD] },
  fox: { favorite: [i('White Sturgeon', 'Esturgeon blanc')], liked: [i('Fish and Seafood from the Frosted Heights', 'Poissons et fruits de mer de Frosted Heights')] },
  raccoon: { favorite: [i('Blueberry', 'Myrtille')], liked: [i('Gooseberry', 'Groseille'), i('Raspberry', 'Framboise'), i('Strawberry', 'Fraise')] },
  capybara: { favorite: [i('Cabbage', 'Chou')], liked: [i('Grains', 'Céréales')] },
  cobra: { favorite: [i('Egg', 'Œuf')], liked: [i('Dairy and Oil (Cooking category)', 'Produits laitiers et huiles (catégorie de cuisine)')] },
  monkey: { favorite: [i('5-Star Desserts', 'Desserts 5 étoiles')], liked: [i('3-Star Meals or higher', 'Plats 3 étoiles ou plus')] },
  owl: { favorite: [i('Barley', 'Orge')], liked: [i('Grains (Collection menu category, Corn included)', 'Céréales (catégorie du menu Collection, maïs compris)')] },
  'baby-dragon': { favorite: [i('Pure Ice'), i('Shiny Pure Ice'), i('Magma'), i('Shiny Magma')], liked: [i('Gems', 'Gemmes')] },
  pegasus: {
    favorite: [i('5-Star and 4-Star Vegetable-Based Meals', 'Plats à base de légumes 4 et 5 étoiles')],
    liked: [i('3-Star or lower Vegetable-Based Meals', 'Plats à base de légumes 3 étoiles ou moins')],
  },
  goose: { favorite: [i('Red Currants', 'Groseilles')], liked: [i('Blueberry', 'Myrtille'), i('Gooseberry', 'Groseille'), i('Raspberry', 'Framboise'), i('Strawberry', 'Fraise')] },
  skunk: {
    favorite: [i('Button Mushroom', 'Champignon bouton'), i('Pincushion Peach', 'Pêche à aiguilles')],
    liked: [i('Cheese', 'Fromage'), i('Egg', 'Œuf'), ANY_FRUIT, i('Any Vegetables', 'N’importe quel légume')],
  },
  'sweet-bee': { favorite: [i('Honey Coral', 'Corail de miel')], liked: [i('Flowers', 'Fleurs')] },
  hedgehog: { favorite: [i('Pufflebud Pods'), i('Golden Honey')], liked: [ANY_FRUIT] },
  toucan: { favorite: [i('Lychee')], liked: [ANY_FRUIT] },
  meringuin: { favorite: [i('Candy Pebbles')], liked: [ANY_FISH] },
  axolotl: { favorite: [i('Pink Coral')], liked: [ANY_SEAFOOD] },
}

/** Passereaux : une préférence par variante (couleurs des fleurs). */
export const VARIANT_FOOD: Record<string, CritterFood> = {
  'emerald-sunbird': { favorite: [i('Green and Yellow Flowers', 'Fleurs vertes et jaunes')], liked: [OTHER_FLOWERS] },
  'golden-sunbird': { favorite: [i('Orange and Yellow Flowers', 'Fleurs orange et jaunes')], liked: [OTHER_FLOWERS] },
  'orchid-sunbird': { favorite: [i('Pink and Purple Flowers', 'Fleurs roses et violettes')], liked: [OTHER_FLOWERS] },
  'red-sunbird': { favorite: [i('Blue and Red Flowers', 'Fleurs bleues et rouges')], liked: [OTHER_FLOWERS] },
  'turquoise-sunbird': { favorite: [i('Green and Pink Flowers', 'Fleurs vertes et roses')], liked: [OTHER_FLOWERS] },
}

export function foodOf(variant: Pick<CritterVariant, 'id' | 'species'>): CritterFood | undefined {
  if (Object.hasOwn(VARIANT_FOOD, variant.id)) return VARIANT_FOOD[variant.id]
  return Object.hasOwn(SPECIES_FOOD, variant.species) ? SPECIES_FOOD[variant.species] : undefined
}

/** « Cacahuète », ou le nom anglais suivi de « (nom français à confirmer) ». */
export function foodText(item: FoodItem): string {
  return item.fr ?? `${item.en} (nom français à confirmer)`
}

/** Texte de recherche (français et anglais) des aliments d'une variante. */
export function foodSearchText(variant: Pick<CritterVariant, 'id' | 'species'>): string {
  const food = foodOf(variant)
  return food ? [...food.favorite, ...food.liked].map((f) => `${f.fr ?? ''} ${f.en}`).join(' ') : ''
}
