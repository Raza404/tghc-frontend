# TGHC Newsletter Platform — Vue 3

A Vue 3 signup-through-personalization flow: OTP signup, verify, pick
health goals, see personalized article recommendations. Originally a
pixel-faithful port of a React/Babel-CDN prototype; since then the goals
and success pages have been substantially redesigned (see below) — the
auth pages (signup/verify) are still close to the original.

> **Note on this README:** an earlier version of this doc described an AWS
> Amplify + Cognito backend (`amplifyConfig.js`, `VITE_COGNITO_*` env vars).
> That file was never actually in the repo and the code has only ever called
> a plain REST API via `VITE_API_URL`. This version matches what's actually
> here.

## What changed under the hood

| Original (React/CDN)                          | This version (Vue 3)                              |
|-------------------------------------------------|-----------------------------------------------------|
| `React.useState` + manual `switch(page)` router | Vue Router (`src/router/index.js`), with route guards on `/goals` and `/success` |
| `onNavigate(to, state)` passing data by hand     | `src/store/flowState.js` (tiny reactive singleton)   |
| Mocked `authService` / `userService` (fake `setTimeout`) | Real calls to your REST API (`src/services/*.js`) |
| Single `.html` file, Babel-in-browser             | Vite-built Vue SFCs, one component per concern      |
| Photo grid for goal selection, fetched from an API | Hand-drawn clipart icons (`GoalIcon.vue`), no image fetch at all |
| Password-based `/login` route                    | Removed entirely — signup is OTP-only, there's no separate login |

## Project structure

```
tghc-vue/
├── index.html                  # Vite entry HTML — loads Inter, Space Grotesk, IBM Plex Mono; mounts #app
├── vite.config.js
├── package.json
├── .env.example                # Copy to .env.local and fill in your values
└── src/
    ├── main.js                 # Mounts the app
    ├── App.vue                 # Just <router-view />
    ├── assets/
    │   └── main.css            # Global styles — mostly original, goals/success pages have local overrides
    ├── router/
    │   └── index.js            # /signup /verify /goals /success, with guards
    ├── store/
    │   └── flowState.js        # Cross-page data (signupData, goals, user, token)
    ├── services/
    │   ├── authService.js      # sendOtp / verifyOtp / logout → your REST API
    │   ├── userService.js      # saveGoals → your REST API
    │   ├── blogService.js      # getBlogsByKeywords → your REST API (see below)
    │   ├── goalKeywords.js     # goal name -> blog search phrase (was goalImageService.js)
    │   └── constants.js        # TGHC_GOALS list, TGHC_SITE_URL
    ├── components/
    │   ├── TGHCLogo.vue
    │   ├── TGHCBackground.vue
    │   ├── AuthCard.vue
    │   ├── InputField.vue
    │   ├── Alert.vue
    │   ├── GoogleIcon.vue
    │   ├── GoalIcon.vue        # Clipart icon set — all 26 TGHC_GOALS ids, no fetch involved
    │   ├── GoalCard.vue        # Selection card for GoalsPage — icon + name, no photo
    │   └── BlogCard.vue        # Blog preview on SuccessPage — thumbnail if present, GoalIcon otherwise
    └── pages/
        ├── SignupPage.vue
        ├── VerifyPage.vue
        ├── GoalsPage.vue       # Progressive disclosure: pick primary -> locks in -> pick up to 4 supporting
        └── SuccessPage.vue
```

Lambda source (`send-otp`, `blogs-by-goals`) is managed directly in AWS now, not tracked in this repo.

## Getting it running locally

```bash
npm install
cp .env.example .env.local   # then fill in the values below
npm run dev
```

## Wiring up your backend

All of this hits a plain REST API at `VITE_API_URL` — there's no Amplify/
Cognito SDK involved. Endpoints the frontend expects:

### Auth

```
POST {VITE_API_URL}/auth/send-otp    { firstName, lastName, email }
POST {VITE_API_URL}/auth/verify-otp  { email, otp }
```

Both should return `{ success: boolean, message?: string, token?: string, user?: {...} }`.
`success: false` (or a non-2xx status) is treated as a failure and shown to
the user — this used to be silently ignored, so make sure your API actually
sets it correctly rather than always returning 200.

If a response includes `token`, it's held in memory (`flowState.token`, not
localStorage) for the rest of the session and sent as
`Authorization: Bearer <token>` on `saveGoals`.

There's no login flow — signup is OTP-only, and that's the whole account
model. `LoginPage.vue`, `authService.login()`, and the `/login` route all
existed in an earlier version (a password-based login with no password
field anywhere in signup, which never made sense) and have been removed
outright rather than patched.

### Goals

```
POST {VITE_API_URL}/user/goals
{ "email": "user@email.com", "primaryGoal": "Improve Sleep Quality", "secondaryGoals": ["Manage Stress Levels"] }
```

Note: `primaryGoal`/`secondaryGoals` are the **display names** from
`TGHC_GOALS` (e.g. `"Improve Sleep Quality"`), not the short `id`
(`"sleep"`). This is what the code has always actually sent — left as-is
since changing the payload shape could break whatever your Lambda currently
expects. If your backend expects ids instead, that's a one-line change in
`GoalsPage.vue`'s `handleContinue`.

### Blog recommendations (success page)

The success page shows one recommended article per goal you picked (up to
5 — primary plus up to 4 supporting), matched purely against your
`TGHC_Blogs` table's `title`/`summary` text:

```
GET {VITE_API_URL}/blogs/by-goals?q=fatty liver,sleep quality&limit=20
```

`TGHC_Blogs`' actual schema (confirmed, not guessed): partition key
`blogId`, plus `goalId` (a single string), `title`, `summary`, `url`. No
`thumbnail` attribute exists on rows currently — `BlogCard.vue` shows a
clipart icon (`GoalIcon.vue`) instead, for whichever goal earned that blog
its slot.

Matching went through two iterations, both worth knowing about if you're
touching this code:
1. **First**: matched by `goalId`. Turned out unreliable — the one
   confirmed sample row had `goalId: "general_health"`, which isn't in
   `TGHC_GOALS`' id list at all, and real goals were returning zero matches.
2. **Current**: `blogService.js`'s `getBlogsByKeywords` sends free-text
   phrases derived from goal names instead (e.g. "Reverse Fatty Liver" ->
   `"fatty liver"`, via `goalKeywords.js`), and the Lambda does a
   case-insensitive substring match against `title`/`summary`. `goalId` is
   still returned per blog as passthrough metadata but no longer used to
   decide matches.

`SuccessPage.vue` requests a pool of up to 20 candidates, then locally
picks at most one blog per selected goal (`pickOneBlogPerGoal`) rather than
trusting the Lambda's aggregate ranking, which could otherwise return
several matches for one goal and none for another.

Expected response:

```json
{
  "success": true,
  "blogs": [
    {
      "id": "01743f7d-f00f-4a1d-b652-13f6397eec7b",
      "title": "What Are Pre-Menopause, Perimenopause, And Menopause?",
      "excerpt": "Educational guide explaining the stages of menopause transition...",
      "thumbnail": "",
      "url": "https://www.TGHClinic.com/post/what-are-pre-menopause-perimenopause-and-menopause",
      "goals": ["general_health"]
    }
  ]
}
```

If this doesn't match your actual Lambda's shape, `src/services/blogService.js`
is the one place to adjust — `SuccessPage.vue` just renders whatever it returns.
Clicking a card opens `blog.url` directly (`target="_blank"`); nothing is
proxied through the frontend.

### Goal icons (no image fetch anywhere)

`GoalsPage.vue` used to fetch a photo per goal from a `/goals/images`
endpoint (two full 26-card grids of them, all at once). That's gone
entirely — `GoalIcon.vue` is a hand-drawn line-icon set covering all 26
`TGHC_GOALS` ids, rendered inline as SVG, no network request involved.
`BlogCard.vue` uses the same component as its thumbnail fallback. If you
add new goals to `TGHC_GOALS` in `constants.js`, add a matching entry to
`GoalIcon.vue`'s `PATHS` map — it falls back to a generic sparkle icon for
any id it doesn't recognize, so nothing breaks, but it won't look
intentional.

`GoalsPage.vue` itself also changed shape: instead of showing all 26 goals
twice (once for primary selection, once for secondary) at the same time,
it's now progressive — pick one primary goal, it locks in and collapses to
a compact strip, then up to 4 supporting goals are chosen from the
remaining 25. Picking a 5th supporting goal doesn't get blocked; it shows
a dismissible "maximum of 4" message and the card stays clickable, per the
redesign direction (nothing on this page is ever actually disabled).

### OTP email

The Lambda behind `/auth/send-otp` (Python 3.x, SES) is managed directly
in AWS now, not tracked in this repo — history here for context: it loads
a table-based branded HTML email template (matching the app's color
palette) and fills in `{{FIRST_NAME}}`, `{{OTP_CODE}}`, `{{EXPIRY_MINUTES}}`,
`{{SITE_URL}}` at send time. `firstName` is HTML-escaped before insertion —
it's caller-supplied and this endpoint sends to arbitrary addresses by
design, so escaping it is what stops the endpoint being usable as a
phishing relay.

### Environment variables

```
VITE_API_URL=https://your-api-id.execute-api.us-east-1.amazonaws.com/prod
VITE_SITE_URL=https://tghclinic.com   # optional, defaults to this
```

`VITE_SITE_URL` replaces what used to be the literal string
`'https://tghclinic.com'` hardcoded in `SuccessPage.vue` — now defined once
in `src/services/constants.js` (`TGHC_SITE_URL`) so it's configurable per
environment instead of requiring a code change to point a staging build
somewhere else.

## Notes

- The original referenced a `spinner` CSS class on loading buttons that was
  never actually defined in its stylesheet (so it rendered as an empty,
  invisible span). A small spinner animation was added for it in
  `main.css` — purely additive, doesn't change any existing visual element.
- "Continue with Google" still shows the same placeholder `alert(...)` as the
  original. Wire it to your identity provider's OAuth flow when ready —
  `authService.js` is where that call would go.
- `/goals` and `/success` now redirect to `/signup` if you land on them
  without having gone through signup/verify first (previously they'd just
  render against empty state).
- There's no login flow, on purpose — see the Auth section above.
- Fonts: `index.html` loads Inter (body/UI, original), Space Grotesk
  (headlines and the locked-goal name on `GoalsPage.vue`), and IBM Plex
  Mono (step counters, "2 / 4" readouts) — the latter two only showed up
  with the goals/success redesign, everything else still uses Inter.
