# Phase 1 Setup — Free Login (Pratham ke liye steps)

Sab kuch free hai, card nahi lagega. Kul ~10 minute lagenge.
Code wala hissa taiyaar hai — tumhe sirf Supabase account banakar 2 cheezein mujhe deni hain.

## Step 1 — Supabase free account banao (2 min)
1. https://supabase.com par jao → **Start your project** → GitHub se login karo.
2. **New project** banao:
   - Name: `system-design-website`
   - Database password: kuch bhi strong rakho aur kahin note kar lo (mujhe mat bhejna)
   - Region: **Mumbai (ap-south-1)** chuno
   - Plan: **Free**
3. Project banne me 1–2 minute lagenge.

## Step 2 — Database tables banao (1 min)
1. Left menu me **SQL Editor** kholo → **New query**.
2. Is repo ki `supabase/schema.sql` file ka poora content paste karo → **Run**.
3. "Success" aana chahiye. Isse profiles + user_state tables aur security (RLS) ban jayegi.

## Step 3 — Login ke tareeke on karo (3 min)
Left menu → **Authentication** → **Providers**:
- **Email**: pehle se on hota hai (magic link chalega). Confirm email wala option on rakho.
- **GitHub**: on karo. Callback URL jo wahan dikhe, use copy rakho.
  Phir GitHub → Settings → Developer settings → OAuth Apps → New OAuth App:
  - Homepage URL: website ka address (abhi ke liye repo ka link chalega)
  - Authorization callback URL: Supabase wala callback URL paste karo
  - Client ID + Client Secret Supabase ke GitHub provider me dalo.
- **Google** (optional, baad me bhi ho sakta hai): Google Cloud Console me OAuth client banana padta hai.
  Chaho toh pehle Email + GitHub se shuru karo, Google baad me jod denge.

## Step 4 — Website ka address allow karo (1 min)
Authentication → **URL Configuration**:
- Site URL: jahan website live hogi (GitHub Pages ka address)
- Redirect URLs me wahi address add karo.
(Ye GitHub Pages live hone ke baad final hoga — main bata dunga kya dalna hai.)

## Step 5 — Mujhe ye 2 cheezein bhejo (1 min)
Project Settings → **API** me se:
1. **Project URL** — jaise `https://abcdefgh.supabase.co`
2. **anon public key** — lambi si key, ye public hoti hai, bhejna safe hai

⚠️ **service_role key kabhi mat bhejna** — woh secret hai, sirf tumhare paas rahegi.

Jaise hi ye 2 cheezein milengi, main `auth-config.js` me daalkar login live kar dunga,
progress sync test karke dunga.

## Step 6 — Keep-alive secrets (1 min, optional lekin recommended)
Free project 1 week idle rehne par pause ho jata hai. Rokne ke liye:
GitHub repo → Settings → Secrets and variables → Actions → New repository secret:
- `SUPABASE_URL` = Project URL
- `SUPABASE_ANON_KEY` = anon public key

Phir GitHub repo me **Actions** tab → **New workflow** → **set up a workflow yourself** →
file ka naam `keep-alive.yml` rakho aur ye paste karke commit kar do
(Muse ke GitHub access ko workflow files push karne ki permission nahi hai, isliye ye ek file tumhe dalni hai):

```yaml
name: Supabase keep-alive
on:
  schedule:
    - cron: "17 4 * * *"
  workflow_dispatch:
jobs:
  ping:
    runs-on: ubuntu-latest
    steps:
      - name: Ping Supabase
        env:
          SUPABASE_URL: ${{ secrets.SUPABASE_URL }}
          SUPABASE_ANON_KEY: ${{ secrets.SUPABASE_ANON_KEY }}
        run: |
          if [ -z "$SUPABASE_URL" ]; then echo "Secrets set nahi hain, skip."; exit 0; fi
          curl -sf "$SUPABASE_URL/rest/v1/profiles?select=id&limit=1" \
            -H "apikey: $SUPABASE_ANON_KEY" \
            -H "Authorization: Bearer $SUPABASE_ANON_KEY" > /dev/null
          echo "Supabase jag gaya."
```

Ye roz Supabase ko jagaye rakhega, bilkul free.
