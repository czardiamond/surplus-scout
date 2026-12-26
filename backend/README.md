# SurplusScout free backend (Supabase free tier)
1. Create a free Supabase project (supabase.com). Copy Project URL + anon key.
2. Run schema.sql in the SQL editor. Row Level Security is ON with public
   read of live listings and insert-only seller listings (the boardmang lesson:
   never ship a public table without RLS).
3. Put URL + anon key in v2/.env as VITE_SUPABASE_URL / VITE_SUPABASE_ANON_KEY.
4. Enable Realtime on the listings table: every phone updates instantly.
Until keys are added, the site runs in local live mode: listings sync across
tabs on the same device instantly (BroadcastChannel + storage events).
Paystack: add VITE_PAYSTACK_PUBLIC_KEY to switch on 20% commitment checkout.
No setup/monthly fee; ~1.5% + ₦100 per successful payment.
WhatsApp bot: Meta WhatsApp Cloud API, first 1,000 conversations/month free.
Webhook replies with tonight's bags per area and reserves with a pickup code.
