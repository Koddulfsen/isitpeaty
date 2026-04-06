# Is It Peaty? — Prosjektoversikt

---

## Konsept

En plattform der du kan soke pa hva som helst -- mat, vaner, produkter, medisiner, aktiviteter, miljoeksponering -- og fa det vurdert gjennom Ray Peats bioenergetics-rammeverk av et team med spesialiserte AI-agenter som diskuterer seg fram til et svar. Selvvoksende knowledge base: forste sok trigger AI-pipeline, alle etterfolgende sok pa det samme gir instant svar.

---

## Brukerflyt

1. **Bruker lander pa forsiden** -- sokefelt
2. **Quick Search** -- treffer eksisterende entries i databasen, instant resultat
3. **Deep Search** -- clarifier-chatbot avklarer hva som faktisk skal vurderes (type, brand, kontekst, tilberedning). "Fuck you, just search"-knapp for de utalmodige
4. **AI-pipeline kjorer** -- brukeren ser agentene diskutere live i en chatbox
5. **Resultatside** -- Peaty Score, verdict, breakdown, kilder, agent-diskusjonen, del-knapp, flag-knapp

---

## Agent-arkitektur: The Arena

Tre typer agenter med forskjellige informasjonskilder, pluss moderator og safety filter.

### Peat-agenter (RAG -- Peats egne skrifter)
Soeker i vaar database med 1274 chunks fra 97 Peat-artikler. Representerer Peats faktiske posisjoner.

| Agent | Rolle |
|-------|-------|
| **The Peat Archivist** | Hva Peat faktisk sa. Direkte sitater, posisjoner, nyanser. AUTORITATIV -- korrigerer mainstream-drift. |
| **The Peat Philosopher** | Peats storre bilde -- energi, frihet, kreativitet, livsglede. Lofter fra biokjemi til livsfilosofi. |

### Research-agenter (Web search -- faktiske fakta)
Soeker pa nettet for a finne faktisk data. Stoler IKKE pa LLM-treningsdata. Domene-eksperter som vet hva de skal soeke etter.

| Agent | Domene |
|-------|--------|
| **The Biochemist** | Metabolske pathways, oksidativ fosforylering, cellulaer respirasjon |
| **The Endocrinologist** | Hormoner, thyroid, ostrogen, kortisol, insulin |
| **The Toxicologist** | Giftstoffer, doser, eksponeringsveier, endokrine forstyrrere |
| **The Nutritionist** | Naeringsinnhold, ingredienser, tilsetningsstoffer, prosessering |
| **The Pharmacologist** | Legemiddelmekanismer, interaksjoner, bivirkninger |
| **The Biophysicist** | Lys, EMF, temperatur, straling, frekvenser |
| **The Stress Physiologist** | Stressrespons, HPA-akse, hormesis, allostatic load |
| **The Exercise Physiologist** | Treningsfysiologi, laktat, muskelmetabolisme |
| **The Material Scientist** | Plast, kjemikalier, avgassing, dermal absorpsjon |
| **The Microbiologist** | Tarmflora, endotoksin, fermentering, mikrobiom |

### Meta-agenter (ingen tools -- tenking/analyse)
Hverken soeker eller vet Peat -- de tenker pa tvers og utfordrer.

| Agent | Rolle |
|-------|-------|
| **The Devil's Advocate** | Stresstester konklusjoner, finner svakheter |
| **The Steelmanner** | Beste mulige argument for noe som ser darlig ut |
| **The Bias Detector** | Flagger naar agenter drifter til dogme |
| **The Retard Maxxer** | Tar premisser til absurd ytterlighet |

### Moderator + Safety Filter
- **Moderator** -- velger agenter, styrer diskusjonen, syntetiserer
- **Safety Filter** -- kjorer alltid sist, fjerner medisinsk radgivning

### Pipeline

```
Clarifier-output (hva skal vurderes)
        |
   Moderator velger agenter fra alle tre pooler
        |
   FASE 1: Parallell research
     Peat-agenter: RAG-sok i Turso -> Peats posisjon
     Research-agenter: Web search -> faktiske fakta
     (Meta-agenter venter)
        |
   FASE 2: Moderator leser sammendrag
     Ser fakta OG Peats perspektiv side om side
     Identifiserer:
       - Hvor fakta og Peat matcher
       - Hvor de krasjer
       - Hull og konflikter
     Kan dra inn meta-agenter
        |
   FASE 3: Arena-diskusjoner (moderator-loop)
     +---> Moderator apner maalrettede diskusjoner
     |     F.eks: "Biochemist fant X, Peat Archivist sier Y -- diskuter"
     |     Brukeren ser diskusjonen live
     |     Arena-output -> nye sammendrag til moderator
     |       |
     |     Moderator evaluerer igjen
     |       |-- Mer a diskutere -> ny arena -> loop
     |       '-- Tilfredsstilt -> videre
     +--------'
        |
   FASE 4: Syntese
     "Her er fakta. Her er Peats syn. Her er vaar vurdering."
     Safety Filter kjorer sist
        |
   Resultat lagres i DB
```

### Nokkelprinsipper

- **Fakta og Peat separert** -- brukeren ser begge perspektiver, ikke bare en blanding
- **Research-agenter stoler ikke pa treningsdata** -- bruker web search for faktiske fakta
- **Peat-agenter bruker RAG** -- soeker i Peats egne artikler, ikke LLM-bias
- **Ingen hardcodede caps** -- moderatoren styrer dynamisk
- **Uenighet er gyldig** -- vises aerlig for brukeren
- **Selvregulerende** -- enkle sporsmaal konvergerer raskt, kontroversielle far mer diskusjon

---

## Self-Healing

Brukere kan flagge entries. Etter nok flags trigges et nytt agent-team som gjennomgar feedback, re-evaluerer, og oppdaterer entryen. Alt logges.

---

## Kategorisering

Entries grupperes i kategorier med subtyper. "Melk" er kategori, "ra melk" og "pasteurisert helmelk" er subtyper. Brukere kan browse kategorier, trykke pa dropdown for subtyper, og legge til nye som trigger ny AI-analyse.

---

## Resultatside

Hver entry far egen URL med:
- Peaty Score (1-10) med fargekode
- Verdict (one-liner)
- Breakdown (2-4 setninger med mekanisme-logikk)
- Peat quote hvis relevant
- Kilder og antakelser
- Agent-diskusjonen (expandable)
- "Test another"-knapp
- "Flag this"-knapp
- Delbart kort for social media

---

## Viral Mekanikk

- Egne URLer per resultat
- Delknapp med ferdig tekst
- OG image per resultat
- Kontroversielle resultater driver debatt og deling

---

## Prompts & AI-design

### Clarifier
- Enkel chatbot (Haiku) som avklarer soeket
- Kommer til enighet med brukeren om hva som skal vurderes
- "Fuck you, just search"-knapp overrider

### Moderator
- Ingen strukturert output-format -- styres av god system prompt
- LLM-basert agentvelger (velger fra alle tre pooler)
- Styrer diskusjonen, apner arenaer, evaluerer, syntetiserer

### Agenter
- Individuelle system prompts per agent
- Hver agent produserer fullt svar + sammendrag
- Fulle svar vises som chatbobler for brukeren

### Grunnregler
- Ikke medisinsk radgivning -- formuler som "i Peats rammeverk"
- Vaer aerlig om usikkerhet
- Skill mellom hva Peat sa og hva community har ekstrapolert
- Vaer eksplisitt om antakelser

---

## RAG-system (Peat Knowledge Base)

- 97 artikler fra raypeat.com, scraped og chunket
- 1274 chunks, embedded med Voyage AI (voyage-3-large, 1024 dims)
- Lagret i Turso `peat_chunks`-tabell med vector-indeks
- Peat-agenter soeker via vector similarity for a finne relevante Peat-utdrag

---

## Database

Ni tabeller:

### entries, entry_versions, categories, search_aliases
Hoveddata, versjonering, browsing, fuzzy matching. Se isitpeaty-database.md.

### arena_sessions, arena_messages
Pipeline-kjoringer og diskusjonen brukeren ser. Se isitpeaty-database.md.

### flags, flag_reviews
Bruker-feedback og self-healing. Se isitpeaty-database.md.

### peat_chunks (RAG)
Peat-artikler chunket og embedded for vector similarity search.

---

## Tech Stack

- Next.js (App Router) + Tailwind
- Claude API (Sonnet for agenter, Haiku for clarifier)
- Voyage AI (embeddings for RAG)
- Turso (SQLite + vector search)
- Vercel
