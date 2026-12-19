# System Design Website

System Design aur Architecture seekhne ki Hinglish website — videos, interactive mind graph / mind map, case studies, diagram builder aur interview practice ke saath.

## Features

- **42-node interactive mind graph** — search, zoom, category filter, node click par explanation
- **30 topics** — HLD building blocks, LLD/OOP patterns, API design, security, Raft/consensus, Saga, event-driven systems, ML system design, GenAI/RAG, SRE/cost
- **15 case studies** — URL Shortener, WhatsApp, YouTube, Instagram Feed, Rate Limiter, Notifications, Uber, Netflix, Google Maps, Google Drive, Payments, News Feed, Typeahead, Distributed KV Store, Web Crawler — requirements, estimation, APIs, data model, deep dives aur trade-offs ke saath
- **Diagram builder** — components add/drag/connect/delete karo, JSON/SVG/PNG/text export-import, case study ko builder me kholo
- **60-question quiz** weak-topic mode ke saath, **60 spaced-repetition flashcards**
- **Mock interview** — question picker, 45-minute 7-step phases, answer box, self-scoring rubric, feedback checklist, saved attempts
- **Profile, XP, levels, streak, badges, certificate**, per-topic notes, bookmarks
- **Capacity calculator, cheat sheets, 60-term glossary**, company-wise practice prompts
- Global search (Ctrl/⌘+K), dark/light theme, progress export/import JSON
- SEO/OpenGraph, PWA manifest/icons, mobile-friendly

## Note

Ye ek static website hai: login/cloud sync aur real AI mock evaluation ke liye backend chahiye hoga. Tab tak progress, notes, attempts aur diagrams JSON export/import se device badal sakte hain.

## Run locally

Bas `index.html` ko browser me khol do — koi build step nahi chahiye.

```bash
open index.html
```

Ya kisi bhi static server se:

```bash
python3 -m http.server 8000
# phir http://localhost:8000 kholo
```
