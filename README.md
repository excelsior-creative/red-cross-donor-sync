# Red Cross Donor Sync

Sync nearby Red Cross blood drives to Google Calendar based on your donation eligibility window.

## Features
- Searches Red Cross drives within 10 miles of 92694 (Ladera Ranch, CA)
- Filters out drives before your next eligible date
- Syncs drives to Google Calendar (upsert by drive ID)
- Vercel cron runs weekly (Sunday 8am PT)

## Setup

### 1) Install
```bash
pnpm install
```

### 2) Configure environment
Copy `.env.local.example` → `.env.local` and fill values.

### 3) Google Calendar OAuth refresh token
Create OAuth credentials + refresh token once, then set the env vars.

**Steps:**
1. Create a Google Cloud project (or use existing).
2. Enable **Google Calendar API**.
3. Create OAuth Client ID (Web).
4. Use OAuth Playground to generate a refresh token:
   - Visit https://developers.google.com/oauthplayground
   - Click ⚙️ and enable “Use your own OAuth credentials”
   - Scope: `https://www.googleapis.com/auth/calendar`
   - Authorize, exchange for tokens
   - Copy `refresh_token`
5. Set env vars:
```
GOOGLE_CLIENT_ID=
GOOGLE_CLIENT_SECRET=
GOOGLE_REFRESH_TOKEN=
GOOGLE_CALENDAR_ID=primary
```

### 4) Red Cross auth (optional)
The `/drives/search` endpoint often works without auth. If it starts failing, set:
```
RC_USERNAME=
RC_PASSWORD=
```

## Local dev
```bash
pnpm dev
```

## API
- `GET /api/drives` — list eligible drives
- `POST /api/sync` — fetch + upsert to Google Calendar

## Deploy (Vercel)
Add env vars in Vercel dashboard, then deploy. Cron is configured in `vercel.json`.
