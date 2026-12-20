# Guide complet : The Keepsake Sea et mise à jour ʻOhana Holidays (décembre 2026)

Journal de la mission « guide complet de Disney Dreamlight Valley » : ce qui a été ajouté, d'où viennent les données, ce qui reste incertain.
Dernière relève des sources : **20/12/2026**. Rien n'a été vérifié en jeu.

## Sources et règles

- Priorité : Gameloft officiel > Dreamlight Valley Wiki (communautaire) > guides > communautés. Le site officiel n'a pas été consulté directement ;
  les notes de mise à jour 26 sont lues **via le wiki**, qui les recopie (référence `disneydreamlightvalley.com/news/update-dec-9-2026`).
- Le wiki n'est lisible que depuis un navigateur (la recherche par `action=query` est bloquée par Cloudflare : jamais contournée). Les fiches
  sont lues par `action=parse`. Aucun appel du navigateur vers un serveur local n'a été forcé.
- Les noms français ne sont **jamais inventés** : un nom sans source française reste en anglais « À confirmer » (personnalisable par la joueuse).
- Les chemins d'images sont recalculés par MD5 du nom de fichier (méthode MediaWiki) et **comparés** à ce que sert le wiki ; les images restent
  hébergées sur le wiki (jamais copiées dans le dépôt).

## Ce qui a été ajouté

| Domaine | Contenu | Où |
|---|---|---|
| Animaux (P0) | 105 variantes (15 de The Keepsake Sea : toucans, meringuins, axolotls), zones, jours et heures, aliment préféré et apprécié, ressources de cueillette, recherche par aliment, rappel quand une extension est ajoutée après la configuration | `src/features/critters/` |
| Recettes (P0) | **517 recettes** (37 de The Keepsake Sea, données du wiki), 217 ingrédients (19 nouveaux, images vérifiées), groupes « au choix » d'après les catégories du wiki, filtre par extension | `scripts/build-recipes.py`, `src/features/recipes/` |
| Habitants Keepsake (P0) | 5 habitants : quête de déblocage, étapes, maison, compagnon, quêtes d'amitié, récompenses par niveau, dans la fiche de l'habitant ; le suivi d'amitié existant est conservé | `src/data/keepsakeGuides.ts`, `src/components/VillagerGuide.tsx` |
| Compagnons d'aventure (P0) | Dory, Polochon, Sébastien : obtention, édition requise, amitié 1 à 5, récompenses ; structure extensible, aucun niveau d'animal imposé | `src/features/adventure/` |
| Souvenirs (P1) | 470 souvenirs : image, obtenu, fragments, 4 types (activité, emplacement fixe, quête, événement), filtres manquants / type / activité / extension / univers | `scripts/build-memories.py`, `src/features/memories/` |
| Anigamis (P1) | Image de chacun des 21 types, zones en français d'après les guides (nom anglais conservé), conseils de capture, « Où le trouver » ; le système de comptage et de puzzles est réutilisé tel quel | `src/features/tales/` |
| ʻOhana Holidays | Lilo sortie le 09/12/2026 (collection libellée en conséquence), souvenir 101 | `src/data/characters.ts` |

## Décisions

- **D1 Nouvelles clés IndexedDB uniquement** (`memories`, `adventureCompanions`) : aucune clé existante n'est modifiée, aucune migration, compatibilité avec les anciennes sauvegardes (section absente = conservée telle quelle).
- **D2 Identifiants de catalogue immuables** ; les nouveaux identifiants sont ajoutés, jamais renommés.
- **D3 Fragments d'un souvenir d'activité : 10** (wiki, GameRant). TheGamer en compte 5 : divergence signalée à l'écran.
- **D4 Extension d'un souvenir d'activité jamais devinée** (filtre « Non indiquée »).
- **D5 Valeurs de recettes saisies comme minimum** (« à partir de X ») : les fiches des 37 recettes Keepsake ne disent pas « or more », mais la qualité des ingrédients fait monter énergie et prix comme pour les autres recettes ; présenter une valeur de base comme exacte aurait été plus risqué.
- **D6 Prix du wiki prioritaire sur un guide** : Sushi Ship Platter 338 (wiki) contre 377 (guide de joueurs).
- **D7 Pas de suivi séparé des puzzles « Sunken Echo »** : ce sont des étapes de quêtes (Milo et histoire principale), faites une seule fois, sans récompense à comptabiliser. Un suivi serait du bruit. À reconsidérer si Quentin le souhaite.
- **D8 Compagnons d'aventure : clé séparée** des animaux, car leurs règles (nourrissage, niveaux d'animal) ne s'appliquent pas.

## Revue indépendante

Un agent `relecteur` (Sonnet, effort high, lecture seule) a relu le stockage des souvenirs et des compagnons. Trois constats, tous traités :
identifiants inconnus supprimés par `updateMemories` (corrigé, fusion par sous-objet), champs inconnus d'une entrée de compagnon réécrits (corrigé,
seule l'entrée visée est modifiée), compteur « commencés » qui doublait un souvenir obtenu (corrigé). Un test couvre chacun.
Modèle et effort réellement appliqués : non vérifiés (trace du sous-agent non consultée).

## Limites connues

- **Aucun nom français officiel** pour les recettes, ingrédients et poissons de The Keepsake Sea, ni pour 8 types d'anigamis : anglais « À confirmer ».
- **Lieux, quêtes et objets des souvenirs en anglais** (texte du wiki, aucune traduction officielle).
- **Souvenirs de The Keepsake Sea : 6 relevés** ; les n° 96 à 98 n'ont aucune fiche sur le wiki. La liste peut s'allonger.
- **Récompenses des compagnons d'aventure** : 4 par compagnon, niveaux non précisés par le wiki ; l'ordre affiché est celui du wiki.
- **Amitié des compagnons en 5 niveaux** : d'après la page « Companions » du wiki (règle générale), pas d'une fiche propre à Dory, Polochon ou Sébastien.
- **Images hébergées sur le wiki** : absentes hors ligne si elles n'ont jamais été chargées ; l'application reste utilisable (emoji ou aucune vignette).
- **Anigamis** : aucun guide consulté ne donne d'heure, de météo ni de repère plus précis que la zone. Zone « Everafter » et quelques lieux de quête : nom français inconnu.
- **Recettes** : les ingrédients des 37 recettes ont été saisis depuis leurs fiches mais n'ont pas été rejoués contre le jeu. Le groupe « Any Meat » reste déduit (déjà signalé).
- **Contenus d'édition** : Polochon et Sébastien demandent l'édition Deluxe ou Ultimate (wiki). La mise à jour ʻOhana Holidays est gratuite ; son Star Path (Bébé dragon aux clochettes) et la boutique (Scratch) ne sont pas dans le catalogue des animaux.

## Feuille de route (non faite)

- **P2** : recherche globale entre sections ; progression par extension (animaux + recettes + souvenirs + compagnons) sur l'accueil de la Collection.
- **P3** : mode « recettes réalisables avec mes ingrédients » ; export de la liste des souvenirs manquants ; cache hors ligne des images ; relecture des noms français quand un guide français couvrira The Keepsake Sea.
- Surveiller le wiki : nouveaux souvenirs Keepsake, nouveaux compagnons d'aventure, noms français.

## Tests

`npx tsc --noEmit`, `npm test` (vitest + jsdom + fake-indexeddb), `npm run test:e2e` (Playwright sur Edge, vrai IndexedDB) et `npm run build` passent à la date de cette relève.
