# Backend Plan — 100% FREE Version (₹0 hamesha)

Rule: **koi paid plan nahi, koi domain nahi, koi card nahi.** Har cheez free tier par chalegi. Free tiers ki limits hoti hain — ye plan un limits ke aas-paas design kiya gaya hai taaki website bina paise ke top level tak ja sake.

---

## 1. Free Stack (sab ₹0)

| Kaam | Service | Free limit | Limit ka jugaad |
|---|---|---|---|
| Website hosting | GitHub Pages ya Cloudflare Pages | Free, SSL ke saath | `pratham83111.github.io/eco` jaisa free address — domain khareedna hi nahi |
| Login + Database | Supabase Free | 50,000 monthly users, 500 MB DB, 1 GB storage | 1 week idle par pause hota hai → GitHub Actions se roz ek chhoti query (keep-alive) bhejkar jagaye rakho |
| Backend API | FastAPI on Render Free | 750 hours/month | 15 min idle par sota hai, jaghne me ~1 min → frontend par "server jag raha hai…" message dikhao; AI wale kaam hi backend se karo, baaki sab Supabase se seedha |
| Cache / Rate limit | Upstash Redis Free | 500K commands/month, 256 MB | Sirf AI rate-limit aur leaderboard ke liye use karo, har request par nahi |
| AI Tutor / Mock scoring | Groq Free + Gemini Free (dono) | Groq: ~1,000 requests/day (200K tokens/day); Gemini Flash-Lite: ~500 requests/day | Dono ko fallback chain me rakho — ek ki limit khatam, dusra chalega. Jawab cache karo taaki wahi sawal dobara AI ko na jaye |
| Voice mock | Browser ki Web Speech API + Groq Whisper Free | Browser speech bilkul free; Whisper ~2,000 requests/day | User bole → browser/Whisper text banaye → free LLM follow-up poochhe → browser ki awaaz (TTS) bole. Paid voice API ki zaroorat hi nahi |
| Email | Resend Free ya Brevo Free | Resend: 3,000/month (100/day); Brevo: 300/day | Sirf zaroori email — welcome, weekly revision. Roz ke reminder email mat bhejo, website par streak dikhao |
| Analytics | PostHog Free / Cloudflare Analytics | 1M events/month | Kaafi se zyada hai shuruaat ke liye |
| Error tracking | Sentry Free | 5,000 errors/month | — |
| Cron jobs / Backup | GitHub Actions Free | Public repo me unlimited minutes | Keep-alive ping, hafte me ek database backup export, reminder emails |
| Videos | YouTube (apna channel) | Free, unlimited | Apne Hindi videos banao, website me embed karo — hosting free, views se audience bhi |
| Community | Supabase tables (khud ka) ya GitHub Discussions | Free | Topic ke neeche comments khud banao; ya GitHub Discussions embed |
| Certificate | Website par hi banao | Free | Unique verify link database se — paisa kahin nahi lagta |

**Payments/premium: plan se hata diya.** Website sabke liye free rahegi — ye khud sabse badi marketing hai ("ByteByteGo ₹10,000 ka, hum free").

---

## 2. Architecture

```
User
  |
GitHub Pages / Cloudflare Pages (free hosting, free address)
  |
  +---- Supabase Free ---- login, progress, notes, XP, leaderboard,
  |                        discussions, certificates (RLS security)
  |
  +---- FastAPI (Render Free) ---- sirf AI wale kaam
              |
              +---- Groq Free API (pehla choice)
              +---- Gemini Free API (fallback)
              +---- Upstash Redis Free (rate limit + jawab cache)

GitHub Actions (free) ---- roz Supabase keep-alive, weekly backup
YouTube (free) ---------- apne videos
```

Dhyaan do: zyada tar kaam frontend seedha Supabase se karega (login, progress, notes) — backend sirf AI ke liye hai kyunki API keys chhupani hoti hain. Isse Render ke sone se website ka main hissa kabhi slow nahi hoga.

---

## 3. Database Schema (Supabase Postgres)

| Table | Kaam |
|---|---|
| `profiles` | name, avatar, xp, level, streak |
| `user_progress` | kaun sa topic complete |
| `notes`, `bookmarks` | user ke notes aur saved items |
| `quiz_attempts` | score, weak topics |
| `flashcard_reviews` | spaced repetition schedule |
| `mock_attempts` | sawal, jawab, AI score, feedback |
| `diagrams` | saved architecture diagrams |
| `discussions`, `comments` | community doubts |
| `certificates` | unique verify code |
| `ai_cache` | common AI sawalo ke jawab (dobara AI call nahi) |
| `ai_usage` | roz ka AI istemal, limit control ke liye |

Har table par **Row Level Security** — har user sirf apna data dekhega.

---

## 4. AI ko Free me Chalana (sabse important hissa)

Free AI ki roz ki limit hoti hai, isliye 4 tricks:

1. **Cache:** "Caching kya hai?" jaise common sawal ka jawab ek baar AI se lo, database me rakho, phir sabko wahi do. 80% sawal repeat hote hain.
2. **Do provider fallback:** Pehle Groq, limit khatam ho toh Gemini. Dono milakar roz ~1,500 AI jawab free.
3. **Per-user limit:** Har user ko roz 10 tutor sawal + 2 mock evaluation. Isse ek user poori limit nahi kha sakta.
4. **Chhota context:** Poori lesson mat bhejo, sirf relevant hissa (RAG). Tokens kam = limit der se khatam.

**Voice mock free me:** Browser ki speech recognition (Chrome me free) user ki awaaz ko text banayegi, free LLM interviewer banega, browser ki TTS awaaz me jawab dega. Quality paid voice jitni smooth nahi hogi, lekin kaam karega aur ₹0 lagega. Jahan browser support na kare, wahan Groq Whisper free tier backup hai.

---

## 5. Free Limits aur Unka Sach

| Limit | Asar | Hal |
|---|---|---|
| Supabase 1 week idle = pause | Website ka data band | GitHub Actions roz ping karega — pause hoga hi nahi |
| Supabase backup nahi (free) | Data kho sakta hai | GitHub Actions se hafte me backup export (private jagah par) |
| Render backend sota hai | Pehli AI request ~1 min slow | "AI jag raha hai, 30 second ruko" message + cache se zyada tar jawab turant |
| AI roz ~1,500 jawab | Bahut zyada users aaye toh limit | Cache + per-user limit; limit khatam ho toh saaf message "aaj ka AI quota khatam, kal phir aao" |
| Free address (github.io) | Brand thoda kamzor | Naam achha rakho, baad me kabhi domain lena ho toh lena — abhi nahi |
| Email 100/day | Sabko roz email nahi | Sirf weekly email, batches me |

Sach ye hai: **hazaaron users tak ye sab free chalega.** Jab lakhon users aayenge tab sochna padega — tab tak website khud kamaane layak ho jayegi, aur faisla tab ka hai, abhi ka nahi.

---

## 6. Phase-wise Roadmap (sab free)

### Phase 1 — Live + Login (Week 1–2)
- GitHub Pages par website live (free address)
- Supabase free project (Mumbai region), Google/GitHub/email login
- Progress, notes, bookmarks, XP cloud sync; leaderboard
- GitHub Actions keep-alive taaki Supabase pause na ho

### Phase 2 — Community + Content (Week 3–4)
- Topic ke neeche discussions/comments
- Apna YouTube channel, pehle 5 Hindi videos embed
- Weekly revision email (Resend/Brevo free)
- PostHog analytics + Sentry errors

### Phase 3 — Free AI Tutor + Mock (Week 5–6)
- FastAPI Render free par, Groq + Gemini fallback
- AI tutor lesson content se jawab de, jawab cache ho
- Text mock evaluation rubric + hire/no-hire style feedback
- Per-user daily limits

### Phase 4 — Voice Mock + Certificate (Week 7–8)
- Browser speech se voice mock (bilkul free)
- Verifiable certificate unique link ke saath
- Simulators: consistent hashing, cache, load balancer (frontend me hi, free)

---

## 7. Security (free me bhi poori)

- Row Level Security har table par
- AI API keys sirf backend me, kabhi website ke code me nahi
- Rate limit har AI endpoint par
- User input sanitize (notes, comments, import files)
- Weekly backup GitHub Actions se
- Privacy policy + account delete option

---

## 8. Repo Structure

```
eco/
├── index.html              # website
├── backend/
│   ├── main.py             # FastAPI (sirf AI endpoints)
│   ├── ai.py               # Groq/Gemini fallback + cache
│   └── requirements.txt
├── supabase/
│   └── schema.sql          # tables + RLS policies
├── .github/workflows/
│   ├── keep-alive.yml      # Supabase ko jagaye rakho
│   └── backup.yml          # weekly backup
└── BACKEND_PLAN.md         # ye file
```

---

## 9. Pehla Kadam

1. GitHub Pages on karo — website aaj hi live, ₹0.
2. Supabase free account banao (card nahi lagega), Mumbai region project.
3. Login + progress sync jodo.

Teeno kaam bina ek rupaya diye ho jayenge.
