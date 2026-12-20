#!/usr/bin/env python3
"""
Génère le catalogue des souvenirs (Memories) à partir de scripts/data/memories-wiki.psv.

Source : Dreamlight Valley Wiki, relevé le 2026-12-06 dans le navigateur (page « Memories », ses tableaux
« Location », et les fiches « Dreamlight Valley Memory N » / « Events Memory N »). Format compact, une ligne par
groupe (A) ou par souvenir (F, S, E), champs séparés par « | » :
  A|univers|préfixe des fichiers|activité:couleur;…          souvenirs à fragments d'activité, numérotés 1…N
  F|série|n°|collection|fichier image|emplacement            papiers à emplacement fixe
  S|nom|collection|fragments|version|quêtes;…|où|comment|fichier image   souvenirs de la Vallée (quêtes, progression)
  E|… (mêmes champs que S)                                  souvenirs d'événements
Empreinte SHA-256 du fichier relevé (fins de ligne LF) : SOURCE_SHA256 ci-dessous.

Sorties :
- src/features/memories/catalog.data.ts : catalogue complet (chargé à la demande)
- src/features/memories/ids.ts          : identifiant → nombre de fragments suivis (paquet principal, sert à valider)

Usage : python -I scripts/build-memories.py
"""
import hashlib
import json
import re
import unicodedata
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
SRC = ROOT / 'scripts' / 'data' / 'memories-wiki.psv'
OUT = ROOT / 'src' / 'features' / 'memories'
# Relevé du 2026-12-06, plus « Dreamlight Valley Memory 99 » (Keepsake) et « 101 » (mise à jour 1.26), fiches lues le 2026-12-20
SOURCE_SHA256 = 'b2eafbf1ef86d720da30f2b8271da0cd954728ed9c130f9ec6cd7827068ef4a7'
# Empreinte de la liste triée « id chemin-image » relevée sur le wiki (vignettes réellement servies)
# (Memory 99 : 4/4c/…, Memory 101 : 6/63/…, vérifiés sur leurs fiches le 2026-12-20)
IMAGES_SHA256 = '5a8f8d0acfb0f79f818f80c5e734a94b99776d02f0dba88aff67c2bb4c29b901'
# Fragments d'un souvenir d'activité : 10 selon GameRant et le wiki Fandom, 5 selon TheGamer (divergence, décision D4)
ACTIVITY_SHARDS = 10
ACTIVITIES = {'cooking', 'thorns', 'digging', 'fishing', 'mining', 'gardening', 'flowers', 'critters', 'snippets'}
COLORS = {'blue', 'green', 'pink', 'red', 'yellow'}
COLLECTIONS = {'base', 'eternity', 'storybook', 'wishblossom', 'honeyglow', 'keepsake'}


def slug(s: str) -> str:
    s = unicodedata.normalize('NFD', s)
    s = ''.join(c for c in s if unicodedata.category(c) != 'Mn').lower().replace('&', 'and')
    return re.sub(r'[^a-z0-9]+', '-', s).strip('-')


def image(name: str) -> str:
    """Chemin MediaWiki d'un fichier : md5 du nom (espaces → _), dossiers h[0]/h[0:2]."""
    file = name.replace(' ', '_') + '.png'
    h = hashlib.md5(file.encode('utf-8')).hexdigest()
    return f'{h[0]}/{h[:2]}/{file}'


def text(s: str) -> str | None:
    s = s.strip().strip('{}').strip()
    s = s.replace('»This', '». This')
    if not s or s == 'TBA' or 'XXXXXX' in s:
        return None
    return s


def how(s: str) -> str | None:
    s = text(s)
    # Le relevé coupe le texte d'acquisition à 400 caractères : on le signale
    if s and len(s) >= 390 and not s.endswith(('.', '»', ')')):
        s = s.rstrip(' ;,') + '…'
    return s


def quests_in(s: str | None) -> list[str]:
    return re.findall(r'« (.+?) »', s or '')


def build():
    raw = SRC.read_bytes().decode('utf-8').replace('\r\n', '\n')
    digest = hashlib.sha256(raw.encode('utf-8')).hexdigest()
    if digest != SOURCE_SHA256:
        raise SystemExit(f'Empreinte inattendue de {SRC.name} : {digest}')
    out: list[dict] = []
    for line in raw.splitlines():
        if not line:
            continue
        f = line.split('|')
        kind = f[0]
        if kind == 'A':
            group, prefix, items = f[1], f[2], f[3].split(';')
            for n, item in enumerate(items, 1):
                act, color = item.split(':')
                assert act in ACTIVITIES, line
                en = f'{prefix} Memory {n}'
                out.append({'id': slug(en), 'en': en, 'group': group, 'kind': 'activity', 'activity': act,
                            'color': color if color in COLORS else None, 'shards': ACTIVITY_SHARDS, 'img': image(en)})
        elif kind == 'F':
            group, n, col, file, where = f[1], f[2], f[3], f[4], text(f[5])
            assert col in COLLECTIONS, line
            out.append({'id': f'{slug(group)}-{n}', 'en': f'{group} #{n}', 'group': group, 'kind': 'fixed', 'collection': col,
                        'where': where, 'quests': quests_in(where), 'img': image(file)})
        elif kind in ('S', 'E'):
            en, col, pieces, added, quests, where, how_, file = f[1:9]
            assert col in COLLECTIONS, line
            where, how_ = text(where), how(how_)
            event = kind == 'E' or 'Memory Mania' in (where or '') + (how_ or '')
            qs = [q for q in quests.split(';') if q and 'XXXXXX' not in q]
            out.append({'id': slug(en), 'en': en, 'group': 'Events' if kind == 'E' else 'Dreamlight Valley',
                        'kind': 'event' if event else 'story', 'collection': col,
                        'shards': int(pieces) if pieces and int(pieces) > 1 else None, 'piecesKnown': bool(pieces),
                        'where': where, 'how': how_, 'quests': qs, 'added': added or None, 'img': image(file or en)})
        else:
            raise SystemExit(f'Ligne inconnue : {line}')

    ids = [o['id'] for o in out]
    assert len(ids) == len(set(ids)), 'identifiants en double'
    check = '\n'.join(sorted(f"{o['id']} {o['img']}" for o in out)) + '\n'
    got = hashlib.sha256(check.encode('utf-8')).hexdigest()
    if got != IMAGES_SHA256:
        raise SystemExit(f'Chemins d’images différents du relevé du wiki : {got}')
    return out


KEYS = ['id', 'en', 'group', 'kind', 'activity', 'color', 'collection', 'shards', 'piecesKnown', 'where', 'how', 'quests', 'added', 'img']


def write(out: list[dict]):
    OUT.mkdir(parents=True, exist_ok=True)
    rows = []
    for o in out:
        clean = {k: o[k] for k in KEYS if k in o and o[k] not in (None, [], '')}
        if clean.get('piecesKnown') is not True:
            clean.pop('piecesKnown', None)
        rows.append('  ' + json.dumps(clean, ensure_ascii=False) + ',')
    head = (
        '// FICHIER GÉNÉRÉ par scripts/build-memories.py — ne pas modifier à la main.\n'
        '// Source : Dreamlight Valley Wiki (https://dreamlightvalleywiki.com/Memories et fiches individuelles), relevé le 06/12/2026.\n'
        '// `where`, `how` et les noms de quêtes sont les textes du wiki, en anglais. `img` : chemin sous /images/thumb/ du wiki.\n'
        "import type { MemoryRecord } from './types'\n\n"
        "export const MEMORIES_VERIFIED = '2026-12-06'\n\n"
        'export const MEMORIES: MemoryRecord[] = [\n'
    )
    (OUT / 'catalog.data.ts').write_text(head + '\n'.join(rows) + '\n]\n', encoding='utf-8', newline='\n')
    shards = {o['id']: o.get('shards') or 1 for o in out}
    body = ',\n'.join(f"  {json.dumps(k)}: {v}" for k, v in shards.items())
    (OUT / 'ids.ts').write_text(
        '// FICHIER GÉNÉRÉ par scripts/build-memories.py — ne pas modifier à la main.\n'
        '// Identifiant de chaque souvenir → nombre de fragments suivis (1 = souvenir obtenu d’un seul coup ou nombre inconnu).\n'
        '// Les identifiants sont enregistrés chez la joueuse : ils ne changent jamais.\n'
        f'export const MEMORY_SHARDS: Record<string, number> = {{\n{body},\n}}\n',
        encoding='utf-8', newline='\n')
    kinds: dict[str, int] = {}
    for o in out:
        kinds[o['kind']] = kinds.get(o['kind'], 0) + 1
    print(f'{len(out)} souvenirs', kinds)


if __name__ == '__main__':
    write(build())
