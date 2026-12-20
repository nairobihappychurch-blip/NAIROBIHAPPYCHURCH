# Nairobi Happy Church — HCM International

Next.js App Router starter for the Nairobi Happy Church website.

## Local setup
1. Install Node.js 20.9+.
2. Copy `.env.example` to `.env.local` and add the Supabase project URL and publishable/anon key.
3. Run `npm install`, then `npm run dev`.
4. Visit http://localhost:3000.

## Current foundation
- Responsive church homepage in HCM-inspired navy, lime and red brand palette.
- Supabase browser/server client setup.
- Admin sign-in and staff-role gate using the existing `profiles` table.
- Initial admin dashboard shell.

## Before public launch
Replace the temporary hero image and monogram with the church-approved logo and photographs. Confirm official service times, address, contact details, leadership and ministry descriptions. Add remaining page modules, content workflows, booking and payment integrations. Configure Supabase environment variables in Vercel and review RLS policies.

Do not commit secrets. Never expose a Supabase service-role key to browser code.
