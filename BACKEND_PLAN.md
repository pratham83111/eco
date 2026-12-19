# Backend Plan — System Design Website ko Top Platform Banana

Goal: static website ko ek real product banana — login, cloud progress, AI tutor, voice mock interview, community, leaderboard aur payments ke saath. Ye plan Pratham ke existing skills (Python, FastAPI) par based hai taaki seekhna aur banana dono saath ho.

---

## 1. Recommended Architecture

```
User (Browser / Mobile)
        |
   Cloudflare (CDN, DNS, SSL, DDoS protection)
        |
   Frontend (GitHub Pages / Vercel)  ---- static site, fast, free
        |
        +---- Supabase (Auth + Postgres + Storage + Realtime)
        |        - Google/GitHub/Email login
        |        - Progress, notes, bookmarks, XP, leaderboard
        |        - Row Level Security (har user sirf apna data)
        |
        +---- FastAPI Backend (Render)
                 - AI tutor (RAG over lesson content)
                 - AI mock interview evaluation
                 - Voice mock session tokens (WebRTC)
                 - Payments webhooks (Razorpay)
                 - Email/reminders, admin APIs
                        |
                 +------+-------+
                 |              |
              Redis (Upstash)  AI APIs (LLM + Voice)
              cache, rate      tutor, mock scoring,
              limit, queues    speech-to-speech
```

### Kyun ye stack?
- **Supabase:** Auth + Postgres + Storage ek saath. Free tier me 50,000 monthly active users, 500 MB database, 1 GB storage. Mumbai region (ap-south-1) available hai, Indian users ke liye fast. Dhyaan: free project 1 week inactivity par pause ho jata hai aur backups nahi hote — production me Pro ($25/month) lena hoga.
- **FastAPI (Render):** Pratham ko already aata hai. Free tier par service 15 minute idle ke baad sleep ho jati hai (wake hone me ~1 minute); always-on ke liye $7/month wala instance.
- **Frontend static hi rakho:** GitHub Pages/Vercel free hai, CDN se fast hai, backend sirf wahan lagao jahan zaroorat hai. Ye khud ek achha system design lesson hai.
- **Redis (Upstash):** leaderboard, rate limiting, AI response cache, mock session state.

---

## 2. Database Schema (Postgres / Supabase)

| Table | Kaam |
|---|---|
| `profiles` | user id, name, avatar, level, xp, streak, created_at |
| `topics` | 30 topics ka content (slug, title, level, body, video_url) — baad me CMS se edit |
| `case_studies` | 15+ cases (requirements, estimation, apis, data_model, deep_dives, tradeoffs) |
| `user_progress` | user_id, topic_slug, status, completed_at |
| `notes` | user_id, topic_slug, note text |
| `bookmarks` | user_id, item_type, item_slug |
| `quiz_attempts` | user_id, score, weak_topics, answers, created_at |
| `flashcard_reviews` | user_id, card_id, rating, ease, interval, next_due |
| `mock_attempts` | user_id, question, transcript, diagram_json, score, rubric, feedback |
| `diagrams` | user_id, title, diagram_json, is_public |
| `badges` / `user_badges` | achievements |
| `discussions` / `comments` | community doubts, har topic ke neeche |
| `subscriptions` | plan, status, razorpay ids, valid_till |
| `ai_usage` | user_id, feature, tokens, cost — AI kharcha control karne ke liye |
| `embeddings` (pgvector) | lesson content ke vectors, AI tutor RAG ke liye |

Har table par **Row Level Security**: user sirf apni rows padh/likh sakta hai. Public content (topics, cases) sab padh sakte hain.

---

## 3. API Design (FastAPI)

```
POST /api/ai/tutor            {topic_slug, question} -> jawab + sources
POST /api/ai/mock/evaluate    {question, answer_text, diagram_json} -> score, rubric, feedback
POST /api/ai/mock/voice-token {} -> short-lived WebRTC token (voice mock ke liye)
GET  /api/leaderboard         -> top users (Redis sorted set se)
POST /api/payments/order      -> Razorpay order banao
POST /api/payments/webhook    -> payment confirm, subscription activate
POST /api/reminders/subscribe -> daily revision reminder (email)
GET  /api/admin/stats         -> users, attempts, AI cost (sirf admin)
```

Rules:
- Har AI endpoint par **rate limit** (free user: din me 10 tutor sawal, 1 mock; premium: zyada).
- AI jawab **cache** karo common sawalo ke liye (Redis) — kharcha kam hoga.
- API keys sirf backend par, kabhi frontend me nahi.

---

## 4. AI Features ka Plan

### Phase A — AI Tutor (pehle ye)
1. Lesson content ko chunks me todo, embeddings banao, pgvector me rakho.
2. User sawal poochhe -> relevant chunks dhundho (RAG) -> LLM ko context + sawal bhejo -> Hinglish me jawab + "is topic me padho" link.
3. Har jawab ke saath source topic dikhao taaki galat jawab pakda ja sake.

### Phase B — Text Mock Evaluation
1. User jawab likhe + diagram banaye.
2. LLM rubric par score de: requirements, estimation, API, high-level design, deep dive, trade-offs, communication.
3. Hire / No-hire style verdict + 3 specific sudhaar.

### Phase C — Voice Mock (sabse mehenga, sabse baad me)
- WebRTC se browser seedha voice AI se connect hoga, backend sirf token dega aur transcript/diagram save karega.
- Cost ka andaza: mini voice model par lagbhag $0.02–0.05 per minute, flagship par $0.06–0.11 per minute. 35-minute mock = mini par takreeban $0.70–1.75, flagship par $2–4.
- Isliye voice mock sirf premium/paid feature rakho, free me 1 trial.

---

## 5. Payments (India-first)

- **Razorpay** — UPI, cards, netbanking. Free plan hamesha free rakho (mind graph, topics, quiz).
- **Premium (₹299/month ya ₹1,499/year jaisa kuch):** AI tutor unlimited, voice mocks, certificate, offline download, company-wise packs.
- Webhook se subscription activate karo, kabhi frontend ke bharose mat raho.

---

## 6. Phase-wise Roadmap

### Phase 1 — Login + Cloud Progress (Week 1–2)
- Supabase project (Mumbai region), Google + GitHub + email login
- `profiles`, `user_progress`, `notes`, `bookmarks`, `quiz_attempts`, `flashcard_reviews` tables + RLS
- Website me login button, localStorage progress ko cloud se sync karo (pehle login par purana data upload)
- Leaderboard (XP based), streak server-side
- **Cost: ₹0** (free tiers)

### Phase 2 — Content Backend + Community (Week 3–4)
- Topics/cases database me, admin page se naya lesson add karo bina code chhuye
- Har topic ke neeche discussion/comments, doubt poochho
- Email reminders (Resend free tier), weekly revision email
- Analytics (PostHog) + error tracking (Sentry) — pata chale users kahan atak rahe hain
- **Cost: ₹0–500/month** (domain ~₹800/year alag)

### Phase 3 — AI Tutor + Text Mock (Week 5–6)
- FastAPI backend Render par, pgvector RAG tutor
- Text mock evaluation rubric ke saath, attempts history
- Rate limits + AI usage table + cost dashboard
- **Cost: AI usage ke hisaab se, shuruaat me $5–20/month**

### Phase 4 — Payments + Premium (Week 7–8)
- Razorpay integration, premium gates, verifiable certificate (unique link)
- Supabase Pro ($25/month) jab real users aane lagein — pause/backup ki tension khatam
- Render always-on ($7/month) taaki backend soye nahi
- **Cost: ~$32/month + AI usage**

### Phase 5 — Voice Mock + Scale (Month 3+)
- Voice mock WebRTC, transcript + diagram replay, hire/no-hire report
- Redis cache, CDN, database indexes, read replica jab traffic badhe
- Mobile app (PWA pehle, phir React Native agar zaroorat pade)

---

## 7. Cost Summary

| Stage | Monthly cost | Kya milega |
|---|---|---|
| Shuruaat (Phase 1–2) | ₹0 | Login, cloud progress, leaderboard, community |
| AI ke saath (Phase 3) | $5–20 | AI tutor + text mock |
| Real users (Phase 4) | ~$32 + AI | No pause, backups, always-on backend, payments |
| Scale (Phase 5) | Usage based | Voice mock sirf premium users ke liye |

Domain: ~₹800–1,200/year. Ye sabse pehle lena chahiye, brand yahi se banta hai.

---

## 8. Security Checklist

- Row Level Security har table par, bina iske Supabase public mat karo
- API keys/secret sirf backend environment variables me
- Rate limiting har AI aur auth endpoint par
- User input sanitize karo (notes, comments, diagram JSON, import files)
- Backups: Supabase Pro par daily, usse pehle hafte me ek manual export
- Privacy policy + terms page, account delete ka option (ye trust ke liye zaroori hai)

---

## 9. Repo Structure (jab backend shuru karo)

```
eco/
├── index.html              # abhi ki website
├── frontend/               # baad me alag app (agar Next.js par jao)
├── backend/
│   ├── main.py             # FastAPI app
│   ├── routers/            # ai.py, payments.py, leaderboard.py, admin.py
│   ├── services/           # rag.py, mock_eval.py, voice.py
│   ├── models.py
│   └── requirements.txt
├── supabase/
│   ├── migrations/         # SQL schema, RLS policies
│   └── seed.sql            # topics/cases ka data
└── BACKEND_PLAN.md         # ye file
```

---

## 10. Pehla Kadam (is hafte)

1. Domain khareedo aur GitHub Pages par site live karo.
2. Supabase free project banao (Mumbai region), Google login on karo.
3. `profiles` + `user_progress` table aur RLS lagao.
4. Website me login + progress sync jodo.

Itna ho jate hi website "prototype" se "product" ban jayegi — phir AI aur payments aaram se judte jayenge.
