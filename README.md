# LIGHTUP — condition-aware walking routes

LIGHTUP is a pedestrian navigation prototype that compares walking routes using OpenStreetMap lighting tags and moderator-approved community condition reports. Its score describes **recorded route conditions only**; it is not a personal-safety score or a guarantee.

## Implemented in this project

| Feature | Implementation |
|---|---|
| Map, GPS, place search and walking routes | MapLibre, browser geolocation, Photon geocoding and OpenRouteService (ORS) |
| Route condition scoring | Lighting coverage, mapped pedestrian-infrastructure coverage, unknown-data coverage, approved report proximity, confidence and route trade-off UI |
| Live lighting data | OpenStreetMap `lit` tags via Overpass; missing tags remain `unknown` |
| Authentication | Supabase email/password signup, sign-in and sign-out |
| Community reporting | Authenticated report form, coordinates, optional private image upload, submission status |
| Moderation | Admin-only pending report queue with approve/reject actions |
| AI image assistance | Optional Gemini image review endpoint; analysis is stored as a moderation hint and never approves reports |
| Route integration | Only `approved` reports are loaded by the backend scoring service |
| Security | Supabase RLS, private storage bucket, server-only Supabase secret and AI key, request rate limits |

## What still needs your accounts / credentials

The code is prepared, but a live project cannot be honestly called fully operational until you create and configure your Supabase project, provide your own ORS and Gemini keys if you want live routing and AI, run the migration, and deploy the frontend/backend to accounts you control. Those external account actions cannot be completed from this source archive. Demo routing is labelled synthetic when ORS is not configured. AI is optional and reports still require human review.

## 1. Create and configure Supabase

1. Create a Supabase project.
2. In **SQL Editor**, run `supabase/migrations/202611260001_initial_lightup_schema.sql`.
3. In Project Connect settings, copy the project URL and publishable key.
4. Copy `frontend/.env.example` to `frontend/.env.local`; set `VITE_SUPABASE_URL` and `VITE_SUPABASE_PUBLISHABLE_KEY`.
5. Copy `backend/.env.example` to `backend/.env`; set `SUPABASE_URL` and the server-only `SUPABASE_SECRET_KEY`. Never put the secret key in frontend variables or commit it.
6. In Supabase Auth URL settings, allow `http://localhost:5174/**` for local development. Set email confirmation according to your testing needs.
7. Create an account through `/auth`. To make your own account an administrator, find its Auth user UUID and run this in SQL Editor: `update public.profiles set role = 'admin' where id = '<AUTH_USER_UUID>';`. Do not add an admin role selector to the frontend.

The migration creates `profiles`, `reports`, role/status enums, RLS policies and a private `report-images` bucket. Images are restricted to JPG/PNG/WEBP and 5 MB. New reports start as `pending`; only moderators can change status.

## 2. Configure live route and AI providers

- Add an OpenRouteService key to backend `ORS_API_KEY` for real pedestrian routes. Without it, the backend uses synthetic demo routes and clearly labels them.
- Optional: create a Gemini API key and set backend `GEMINI_API_KEY`. `GEMINI_MODEL` defaults to `gemini-3.8-flash`. Keep this key on the backend only. The image-analysis endpoint is `POST /api/v1/reports/:id/analyze`; it verifies the signed-in user and report ownership before accessing the private photo.
- AI output is an observation aid, not proof. It cannot establish when/where a photo was taken or whether an area is safe. A human admin must independently review every report.

## 3. Run locally (Windows PowerShell or macOS/Linux)

Open two terminals in the `lightup` folder.

**Terminal 1 — backend**
```bash
cd backend
npm install
# create backend/.env from backend/.env.example and add keys
npm run dev
```

**Terminal 2 — frontend**
```bash
cd frontend
npm install
# create frontend/.env.local from frontend/.env.example
npm run dev
```

Open `http://localhost:5174`. API health check: `http://localhost:4000/api/v1/health`.

## 4. Admin workflow

1. Sign up and sign in.
2. Promote your account with the SQL command in section 1.
3. Open `/admin` while signed in as that account.
4. Review each pending report, photo and optional AI suggestion.
5. Approve only reports you can reasonably verify, or reject them.
6. Approved reports may then be considered by route scoring.

## 5. Verification checklist

- [ ] Apply the migration in the intended Supabase project.
- [ ] Confirm signup creates a `profiles` row.
- [ ] Confirm a user can read only their own pending reports.
- [ ] Confirm report image upload is private and another user cannot read it.
- [ ] Confirm a normal user cannot approve/reject a report or change their role.
- [ ] Confirm an admin can review and moderate reports.
- [ ] Confirm only approved reports reach the route scoring backend.
- [ ] Test with ORS configured and confirm the UI does not label demo data as real.
- [ ] Test AI with a Gemini key; verify the AI result never changes `status`.
- [x] Run scoring-engine tests (10 passed in the available workspace).
- [ ] Run full frontend build, backend build and backend tests after installing all dependencies.
- [ ] Configure production origins, HTTPS, Auth redirect URLs, hosting secrets and monitoring before launch.

## Known limitations

- OSM lighting tags are incomplete and vary by area; absent data is `unknown`, not `unlit`.
- Pedestrian infrastructure is estimated only from explicit OSM sidewalk/footway tags; missing tags remain unknown. Scoring weights are documented engineering assumptions, not validated safety metrics.
- Community reports are user-submitted observations and can be inaccurate; moderation is required.
- AI can make mistakes and must never automatically approve reports.
- Live end-to-end testing and deployment are not complete until external credentials and hosting are configured.
