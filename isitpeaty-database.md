# Is It Peaty? — Database Schema

Turso (SQLite). Atte tabeller.

---

## entries

Hovedtabellen. Alt som er vurdert -- mat, vaner, produkter, medisiner, hva som helst.

| Felt | Type | Beskrivelse |
|------|------|-------------|
| id | TEXT (ULID) | Primaernokkel |
| slug | TEXT | URL-vennlig identifikator, unik |
| query | TEXT | Originalt sok fra bruker |
| title | TEXT | Ryddig visningsnavn |
| score | INTEGER | Peaty Score 1-10 |
| verdict | TEXT | One-liner vurdering |
| breakdown | TEXT | 2-4 setninger mekanisme-logikk |
| peat_quote | TEXT | Ekte Peat-sitat, null hvis ikke relevant |
| sources | TEXT (JSON) | Kilder brukt |
| assumptions | TEXT (JSON) | Antakelser som ble gjort |
| category_id | TEXT | FK -> categories |
| subtype | TEXT | Subtype innen kategori |
| version | INTEGER | Inkrementeres ved self-healing, starter pa 1 |
| status | TEXT | pending / complete / flagged / reviewing |
| created_at | TEXT (ISO) | |
| updated_at | TEXT (ISO) | |

---

## entry_versions

Snapshot av en entry for den ble oppdatert av self-healing. Bevarer historikk.

| Felt | Type | Beskrivelse |
|------|------|-------------|
| id | TEXT (ULID) | |
| entry_id | TEXT | FK -> entries |
| version | INTEGER | Versjonsnummer som ble erstattet |
| score | INTEGER | |
| verdict | TEXT | |
| breakdown | TEXT | |
| peat_quote | TEXT | |
| sources | TEXT (JSON) | |
| assumptions | TEXT (JSON) | |
| created_at | TEXT (ISO) | Nar denne versjonen opprinnelig ble laget |

---

## categories

Hovedkategorier for browsing og gruppering.

| Felt | Type | Beskrivelse |
|------|------|-------------|
| id | TEXT (ULID) | |
| name | TEXT | Visningsnavn ("Mat & drikke") |
| slug | TEXT | URL-vennlig, unik |
| description | TEXT | Kort beskrivelse |

---

## search_aliases

Mapper alternative sokeord til entries. Muliggjor fuzzy matching.

| Felt | Type | Beskrivelse |
|------|------|-------------|
| id | TEXT (ULID) | |
| alias | TEXT | Alternativt sokeord ("OJ", "orange juice") |
| entry_id | TEXT | FK -> entries |

---

## arena_sessions

En kjoring av AI-pipelinen. Opprettes hver gang en ny entry lages eller en eksisterende re-evalueres.

| Felt | Type | Beskrivelse |
|------|------|-------------|
| id | TEXT (ULID) | |
| entry_id | TEXT | FK -> entries |
| trigger | TEXT | new_search / flag_review / subtype_added |
| agents_selected | TEXT (JSON) | Liste av agent-slugs moderator valgte |
| rounds | INTEGER | Antall moderator-loops |
| started_at | TEXT (ISO) | |
| completed_at | TEXT (ISO) | Null til ferdig |

---

## arena_messages

Individuelle meldinger i diskusjonen. Dette er det brukeren ser i chatboxen.

| Felt | Type | Beskrivelse |
|------|------|-------------|
| id | TEXT (ULID) | |
| session_id | TEXT | FK -> arena_sessions |
| agent_slug | TEXT | Hvilken agent (biochemist/moderator/etc) |
| phase | TEXT | research / arena / synthesis |
| content | TEXT | Fullt svar (vises for bruker) |
| summary | TEXT | Sammendrag (sendes til moderator), null for moderator selv |
| round_number | INTEGER | Hvilken runde i moderator-loopen |
| arena_group | TEXT | ID for sub-diskusjonen, null for fase 1 (research) |
| created_at | TEXT (ISO) | |

---

## flags

Bruker-feedback pa entries. Anonymt (ingen auth).

| Felt | Type | Beskrivelse |
|------|------|-------------|
| id | TEXT (ULID) | |
| entry_id | TEXT | FK -> entries |
| reason | TEXT | wrong_score / outdated / missing_context / other |
| comment | TEXT | Valgfri utdyping |
| created_at | TEXT (ISO) | |

---

## flag_reviews

Logg over self-healing. Nar nok flags trigges en ny arena_session som re-evaluerer.

| Felt | Type | Beskrivelse |
|------|------|-------------|
| id | TEXT (ULID) | |
| entry_id | TEXT | FK -> entries |
| session_id | TEXT | FK -> arena_sessions (den nye kjoringen) |
| flags_reviewed | INTEGER | Antall flags som trigget denne reviewen |
| outcome | TEXT | updated / unchanged |
| changes_made | TEXT (JSON) | Hva ble endret (score, verdict, etc), null hvis unchanged |
| created_at | TEXT (ISO) | |

---

## Relasjoner

```
entries 1--* entry_versions
entries 1--* search_aliases
entries 1--* arena_sessions
entries 1--* flags
entries *--1 categories
arena_sessions 1--* arena_messages
flag_reviews *--1 entries
flag_reviews *--1 arena_sessions
```

## Notater

- Ingen brukerdata/auth -- flags er anonyme
- Clarifier-samtaler lagres ikke
- ULID brukes som ID for sorterbarhet + unikhet
- JSON-felter (sources, assumptions, agents_selected, changes_made) lagres som TEXT i SQLite
