# Campus Catch

Campus Catch is a mobile-first lost and found portal for colleges. Students can post lost or found items with a photo, description, location, and date, then browse an Instagram-like swipe feed of probable matches.

## What is included

- Lost and found item posting with title, photo upload, description, category, color, location, and date/time.
- Seeded sample item data with more than 15 realistic campus items.
- Swipe/search discovery for quickly filtering likely items.
- Match scoring across category, color, keywords, location, date proximity, synonyms, and a browser-side image average hash.
- Claim flow with hidden owner-only proof, preferred handover location, and a chat.
- Poster controls to accept, reject, or request more proof.
- Multi-claim handling: accepting one claim reunites the item and rejects other pending claims for that item.
- Google sign-in through Google Identity Services using the configured browser client ID.
- Email/WhatsApp-style in-app notifications when matches or claims happen.
- Mobile-responsive interface designed as a swipe card product, not a generic admin CRUD portal.

## Run locally

```bash
npm install
npm run dev -- --host 127.0.0.1 --port 3000
```

Open `http://localhost:3000/`. Google OAuth origin checks are exact, so use `localhost` consistently instead of switching between `localhost` and `127.0.0.1`.

## Google sign-in setup

The local `.env` includes this Google browser client ID:

```text
59073646679-ura48juum56jql2jpqnt8blhvqbt2plf.apps.googleusercontent.com
```

The app uses Google Identity Services directly in the browser, so it does not call the Supabase Google provider and does not require a Supabase OAuth secret. The Google Cloud OAuth client must allow the exact local/deployed origins that will run the app.

For local testing, add these under **Google Cloud Console -> APIs & Services -> Credentials -> OAuth 2.0 Client IDs -> Authorized JavaScript origins**:

```text
http://localhost:3000
http://127.0.0.1:3000
```

If Google shows `Error 400: origin_mismatch`, the current browser origin is missing from that list. This cannot be fixed by frontend code because Google validates it before returning an identity token.

## Walkthrough

1. Sign in with Google.
2. Tap **Post Item** and choose **I Lost Something**.
3. Add a title, description, photo, category, color, location, and loss date.
4. Submit the post. If a probable opposite-type item exists, a match notification appears.
5. Sign in from another Google account.
6. Post a matching found item or search for the item in the opposite feed.
7. Send a claim with a hidden identifying detail.
8. The item poster opens chats, reviews the proof, and accepts, rejects, or asks for more proof.

## Deployment

This is a Vite/TanStack Start app and can be deployed to Vercel, Netlify, Cloudflare, or Lovable. Build with:

```bash
npm run build
```

The supplied repository currently does not include a live deployment URL or walkthrough video. Those should be added here after deployment and recording:

- Deployed URL: `TODO`
- Walkthrough video: `TODO`

## Prototype storage note

For this prototype, posts, uploaded photos, claims, chats, swipes, notifications, and the signed-in Google profile persist in browser `localStorage`. Production persistence can replace the local item/claim store with Postgres/Supabase and image storage such as Supabase Storage, Cloudinary, or S3 without changing the main product flow.
