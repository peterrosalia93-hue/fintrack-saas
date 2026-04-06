# FinTrack SaaS - Supabase Setup Guide

## Option 1: Create via Web UI (Recommended)

### Step 1: Create Supabase Project
1. Go to https://supabase.com
2. Click "Start your project" → Sign in with GitHub or Email
3. Click "New Project"
4. Fill in:
   - **Name:** fintrack-saas
   - **Database Password:** Create a strong password (save this!)
   - **Region:** closest to you (EU or US)
5. Click "Create new project"
6. Wait 1-2 minutes for setup to complete

### Step 2: Get Credentials
1. In your project dashboard, click **Settings** (gear icon) → **API**
2. Find and copy:
   - **Project URL** → This is your `VITE_SUPABASE_URL`
   - **anon public** key → This is your `VITE_SUPABASE_ANON_KEY`
3. Save these in a `.env` file in the project root:
   ```
   VITE_SUPABASE_URL=https://your-project.supabase.co
   VITE_SUPABASE_ANON_KEY=your-anon-key
   ```

### Step 3: Run SQL Setup
1. In Supabase dashboard, click **SQL Editor** (left sidebar)
2. Click **New query**
3. Copy the contents of `supabase-setup.sql` from this project
4. Paste into the SQL Editor
5. Click **Run** (or press Ctrl+Enter)
6. You should see "Success" messages for each table created

### Step 4: Connect to App
1. Add your credentials to Vercel environment variables
2. Redeploy the app
3. The app will automatically switch from Demo Mode to real Supabase!

---

## Option 2: CLI Setup (Advanced)

```bash
# Install Supabase CLI
npm install -g supabase

# Login
supabase login

# Link to project (if you have existing project)
supabase link --project-ref your-project-ref

# Push SQL schema
supabase db push
```

---

## What the SQL Creates

| Table | Purpose |
|-------|---------|
| `profiles` | User profiles, subscription tier |
| `transactions` | Income/expense records |
| `assets` | Things user owns |
| `liabilities` | Things user owes |

Each table has **Row Level Security (RLS)** - users can only see their own data!

---

## Next Steps After Setup

1. **M-Pesa Integration:**
   - Go to https://developer.safaricom.co.ke
   - Create account → Get API keys
   - Add to your `.env` file
   - Deploy serverless function for payment callbacks

2. **Launch!**
   - Share the app URL
   - Start getting users

Let me know once you've created the Supabase project and I'll help connect it!