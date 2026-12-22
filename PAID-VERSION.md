# TekGuide paid version

This branch (`paid`) is the subscription version of TekGuide. The free test version
stays on `main` until launch.

## How it works

| Piece | Service | Job |
|---|---|---|
| App files (screens, code, icons) | Cloudflare Pages, from a **private** GitHub repo | Serves the app. Holds no guides or data. |
| Accounts and locked content | Supabase | Logins, subscription status, the content bundle and photos |
| Payments | Stripe (Checkout + Customer Portal) | Monthly billing, cancel, update card |

Open the app → **log in** → the app asks Supabase for the content → Supabase checks
**(1) paid up** and **(2) this is the user's current device** → sends the content →
the app saves it on the phone for use with no signal.

## Phase 1 (done on this branch)

- All guides, flowcharts, brand data and example photo credits live in `content/`.
- `node tools/build-content.js` bundles them into `build/content.json`. That bundle is what
  gets stored behind the login. Right now `loader.js` reads it as a plain file.
- `loader.js` fetches the content first, then loads and starts the app.
- Workplace photos removed. The "Your building" manuals heading is now "Exact model manuals".
- `node tools/build-preview.js <out.html>` still makes the single-file preview.
- `build/` is not saved in git. The host must run `node tools/build-content.js` as its build step.

## Phase 3 (code written and tested with fake servers)

- `supabase/migrations/001_paid.sql`: subscriptions, devices and app_content tables, locked to the server.
- `supabase/functions/`: claim-device, get-content, create-checkout, customer-portal, stripe-webhook.
- `loader.js` + `config.js`: sign in, subscribe screen, one-device check, 3-day offline grace,
  account button (manage subscription, sign out).
- `tools/build-site.js`: builds `dist/`, the public site, with no guide data (it checks).
- `tools/upload-content.js`, `tools/deploy-functions.js`: push the guides and functions to Supabase.

Supabase Edge Function secrets the owner adds in the Supabase dashboard:
`STRIPE_SECRET_KEY`, `STRIPE_PRICE_ID`, `STRIPE_WEBHOOK_SECRET`, `APP_URL`.

## Phase 3 design notes

### Subscription check
- Table `subscriptions`: `user_id`, `stripe_customer_id`, `status`, `current_period_end`.
- A Supabase Edge Function receives Stripe webhooks (checkout completed, subscription
  updated or deleted, payment failed) and updates that table. Stripe's signing secret is
  checked on every webhook.
- Access is allowed when `status` is `active` or `trialing`.

### One device at a time
- Table `devices`: `user_id` (primary key), `session_id`, `claimed_at`.
- On every login the app calls `claim_device()`, which stores the new login's session id.
  That makes this phone the user's only allowed device.
- The content is only returned when the request's session id matches the stored one
  (checked in the database, not in the app, so it can't be bypassed from the phone).
- The old phone gets refused on its next check and shows:
  "You're signed in on another device. Sign in here to use TekGuide on this phone,"
  and it deletes its saved copy of the content.
- Offline grace: a phone with no signal keeps working from its saved copy for up to
  3 days since its last successful check, then asks for a signal. (Number can be changed.)
- To confirm when building: that Supabase login tokens carry a session id the database
  can read. If not, the app will create its own device id at login and send it instead.

### Locking down the old version (at launch)
- Make the GitHub repo private and turn off GitHub Pages, so the old free link stops.
- Note: files that were ever public, including old workplace photos, were visible before
  that. Making the repo private hides the history from now on; it can't undo past copies.

## My Building (optional)

- Off by default. A quiet card on the home page offers it; "No thanks" hides the card for good.
  Turning it off later hides everything and keeps what was saved.
- `mybuilding.js` saves on the phone first (IndexedDB), then backs up through the
  `my-building` function to `building_records` and `building_photos` (migration 002).
  Newest change wins. Photos are shrunk on the phone, which also removes their location data.
- Signing out wipes the phone's copy once everything is backed up.
- Entries belong to one user for now. Company accounts would add a shared owner.

## Troubleshooting pages

- `guide.js` shows one problem per page, one step open at a time. In `content/`, a guide's
  `mode` is empty (try steps until fixed), `'do'` (a procedure) or `'pick'` (choose what matches).

## Still for the owner to decide
- Price, and whether to offer a free trial.
- Terms of use and privacy policy (a lawyer or template service), and sales tax setup.
- Web address (optional).
