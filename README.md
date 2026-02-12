# 🔖 Smart Bookmark App

A simple, secure, and realtime bookmark manager built with **Next.js App Router**, **Supabase**, and **Tailwind CSS**.

Users can sign in with Google, save personal bookmarks, and see changes update instantly across multiple tabs.

---

## 🚀 Live Demo

> Deployed on Vercel  
(Add your Vercel URL here after deployment)

---

## 🛠 Tech Stack

- **Next.js (App Router)**
- **Supabase**
  - Authentication (Google OAuth)
  - PostgreSQL Database
  - Realtime Subscriptions
  - Row Level Security (RLS)
- **Tailwind CSS**
- **react-hot-toast** (for notifications)
- **Vercel** (deployment)

---

## ✨ Features

- 🔐 Google OAuth login (no email/password)
- 📌 Add bookmarks (Title + URL)
- 🔒 Bookmarks are private per user
- 🔄 Realtime updates across tabs
- ❌ Delete bookmarks
- 📋 Copy URL with one click
- 📱 Fully responsive design


---

## 🧱 Architecture

- Built using **Next.js App Router**
- Supabase client configured in `lib/supabase.js`
- Realtime subscription using `postgres_changes`
- Proper cleanup of realtime channels using `unsubscribe()`
- Row Level Security enforced using policies
- `REPLICA IDENTITY FULL` enabled for correct DELETE realtime events

---

## 🔐 Database Design

Table: `bookmarks`

Columns:
- `id` (UUID, Primary Key)
- `created_at` (timestamp)
- `user_id` (UUID, foreign key → auth.users)
- `title` (text, required)
- `url` (text, required)

RLS Policies:
- Users can only SELECT their own bookmarks
- Users can only INSERT their own bookmarks
- Users can only DELETE their own bookmarks

---

## ⚙️ Local Setup

1. Clone the repository:

```bash
git clone https://github.com/irfanzmohammed/smart-bookmark-app.git
cd smart-bookmark-app
```

2. Install dependencies:

```bash
npm install
```

3. Create a `.env.local` file:

```
NEXT_PUBLIC_SUPABASE_URL=your_project_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_anon_key
```

4. Run the development server:

```bash
npm run dev
```

---

## 🚀 Deployment

Deployed using **Vercel**.

Environment variables configured in Vercel dashboard:
- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`

Google OAuth redirect URL updated to include:
```
https://your-vercel-url.vercel.app
```

---

## 🧩 Challenges Faced & Solutions

### 1️⃣ Realtime DELETE Not Syncing Across Tabs

**Problem:**  
DELETE events were not propagating correctly to other tabs.

**Cause:**  
PostgreSQL does not replicate full row data for DELETE by default.

**Solution:**  
Enabled:

```sql
ALTER TABLE bookmarks REPLICA IDENTITY FULL;
```

This allowed Supabase Realtime to broadcast DELETE events properly.

---


### 2️⃣ WebSocket Realtime TIMED_OUT Errors

**Problem:**  
Realtime channel was repeatedly closing.

**Cause:**  
Incorrect policy configuration and improper cleanup.

**Solution:**  
- Verified RLS policies
- Ensured proper `unsubscribe()` in `useEffect` cleanup

---


## 📌 Assignment Requirements Checklist

- ✅ Google OAuth login only
- ✅ Private bookmarks per user
- ✅ Add bookmarks (title + URL)
- ✅ Delete bookmarks
- ✅ Realtime updates without refresh
- ✅ Deployed on Vercel
- ✅ Uses Next.js App Router
- ✅ Uses Supabase Auth, DB, and Realtime

---

## 👨‍💻 Author

Mohammed Irfan

