# Decisions Log

## Stack choice

The app uses React with TanStack Router/Start, Vite, TypeScript, Tailwind CSS, shadcn-style primitives, Framer Motion, and Google Identity Services for sign-in.

This stack fits the case because the main differentiator is product experience: fast interactions, mobile-first motion, swipe cards, sheets, and chat-style claim handling. TypeScript keeps the item, claim, notification, and user flows explicit enough for a one-day build.

## Authentication choice

The app uses Google sign-in through Google Identity Services as the authentication path.

This keeps the public app aligned with a real campus deployment: each student signs in with their own Google account, and the poster/claimant relationship is based on authenticated user IDs. In production, the browser sign-in should be paired with server-side token verification, Google Workspace restrictions, college email allowlists, or backend auth rules for verified campus domains.

## Data and image storage choice

Prototype data is stored in browser `localStorage`. Uploaded images are converted to data URLs and stored locally with the item.

This avoids paid setup and lets the full lost-post, found-post, match, claim, chat, and confirmation flow run immediately. For production, item rows would move to Postgres/Supabase and images would move to Supabase Storage, Cloudinary, or S3.

## Matching logic

The match score compares only opposite item types. It combines:

- Category match.
- Color match.
- Keyword and synonym overlap across title, description, and tags.
- Location overlap.
- Date proximity.
- Basic image similarity using an 8x8 average hash from uploaded photos.

Scores above 85 are labeled **Strong Catch**, scores above 65 are **Possible Catch**, and scores above 45 are **Maybe Catch**. This is deliberately explainable for a campus admin and good enough for a prototype; a production version could add embeddings or object detection.

## Claim and confirmation UX

A student does not directly take an item. They send a claim with:

- Why they think it is theirs.
- A hidden detail only the owner should know.
- Preferred handover location.
- A message that opens chat.

The poster reviews the hidden proof in chat and can accept, reject, or ask for more proof. If one claim is accepted, the item is marked reunited and other pending claims on the same item are rejected. This handles the messy edge case where multiple people claim the same item.

## Notification choice

The prototype uses in-app notifications labeled as email-style or WhatsApp-style notifications. This demonstrates the notification trigger points without requiring external providers. In production, those hooks can be connected to Resend, SendGrid, Twilio, or WhatsApp Business APIs.
