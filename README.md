# Summer Swipes

A tiny PWA for tracking CSU meal swipes with a small group of friends. One URL, no passwords — pick a username and you're in.

## 1. Create a Supabase project

1. Go to [supabase.com](https://supabase.com) and sign in (free tier is fine).
2. Click **New project**. Name it whatever, pick any region, and set a database password (you won't need it later).
3. Wait ~1 minute for the project to provision.

## 2. Create the tables

In the Supabase dashboard, open the **SQL Editor** (left sidebar) and paste the block below, then click **Run**.

```sql
create table users (
  id uuid primary key default gen_random_uuid(),
  username text unique not null,
  created_at timestamptz default now()
);

create table swipes (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references users(id) on delete cascade,
  swiped_at timestamptz not null,
  created_at timestamptz default now()
);

alter table users enable row level security;
alter table swipes enable row level security;

create policy "anyone can insert users" on users for insert with check (true);
create policy "anyone can select users" on users for select using (true);
create policy "anyone can insert swipes" on swipes for insert with check (true);
create policy "anyone can select swipes" on swipes for select using (true);
create policy "anyone can delete swipes" on swipes for delete using (true);
```

## 3. Grab your env vars

In the Supabase dashboard go to **Project Settings → API**. Copy:

- **Project URL** → this is your `NEXT_PUBLIC_SUPABASE_URL`
- **anon / public** key (under *Project API keys*) → this is your `NEXT_PUBLIC_SUPABASE_ANON_KEY`

Create a file called `.env.local` in the project root with:

```
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
```

## 4. Run it locally

```
npm install
npm run dev
```

Open <http://localhost:3000>.

## 5. Deploy to Vercel

1. Push this repo to GitHub.
2. Go to [vercel.com](https://vercel.com), click **Add New → Project**, and import the repo.
3. In the project's **Settings → Environment Variables**, add both env vars from step 3.
4. Click **Deploy**. Vercel will hand you a URL like `summer-swipes.vercel.app`.

## 6. Friends install it as an app

Share the Vercel URL. On iPhone:

1. Open the URL in **Safari** (must be Safari for the home-screen install to work right).
2. Tap the **Share** button.
3. Scroll down and tap **Add to Home Screen**.

It now launches fullscreen like a native app, with offline support for logging swipes when off-campus or in spotty WiFi spots.

## How offline works

If you swipe while offline, the swipe is queued in `localStorage` and the count updates immediately. When you're back online, the queue automatically flushes to Supabase and you get a brief `synced ✓` confirmation.

## Stack

- Next.js 14 (App Router)
- Supabase (DB only — no Supabase Auth)
- Tailwind CSS + Poppins
- `next-pwa` for the service worker

That's the whole list. No component libraries, no extra state managers, no auth provider.
