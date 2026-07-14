# TGHC Newsletter Platform — Vue 3

A pixel-faithful Vue 3 port of the original React/Babel-CDN prototype. Same
gradient backgrounds, same auth card, same OTP boxes, same goal-selection
grid — every CSS rule, every SVG icon, every layout detail was carried over
1:1 into `src/assets/main.css` and the corresponding `.vue` components.

> **Note on this README:** an earlier version of this doc described an AWS
> Amplify + Cognito backend (`amplifyConfig.js`, `VITE_COGNITO_*` env vars).
> That file was never actually in the repo and the code has only ever called
> a plain REST API via `VITE_API_URL`. This version matches what's actually
> here.

## What changed under the hood

The visual layer is identical. What changed is how state and data flow:

| Original (React/CDN)                          | This version (Vue 3)                              |
|-------------------------------------------------|-----------------------------------------------------|
| `React.useState` + manual `switch(page)` router | Vue Router (`src/router/index.js`), with route guards on `/goals` and `/success` |
| `onNavigate(to, state)` passing data by hand     | `src/store/flowState.js` (tiny reactive singleton)   |
| Mocked `authService` / `userService` (fake `setTimeout`) | Real calls to your REST API (`src/services/*.js`) |
| Single `.html` file, Babel-in-browser             | Vite-built Vue SFCs, one component per concern      |

## Project structure

```
tghc-vue/
├── index.html                  # Vite entry HTML (loads Inter font, mounts #app)
├── vite.config.js
├── package.json
├── .env.example                # Copy to .env.local and fill in your values
├── lambda/
│   ├── send-otp/
│   │   ├── lambda_function.py   # POST /auth/send-otp — sends OTP via SES using otp_email_template.html
│   │   └── otp_email_template.html  # Branded OTP email, loaded directly by lambda_function.py
│   └── blogs-by-goals/
│       ├── lambda_function.py   # GET /blogs/by-goals — see README in that folder
│       └── README.md
└── src/
    ├── main.js                 # Mounts the app
    ├── App.vue                 # Just <router-view />
    ├── assets/
    │   └── main.css            # Every CSS rule from the original, verbatim
    ├── router/
    │   └── index.js            # /login /signup /verify /goals /success, with guards
    ├── store/
    │   └── flowState.js        # Cross-page data (signupData, goals, user, token)
    ├── services/
    │   ├── authService.js      # sendOtp / verifyOtp / login / logout → your REST API
    │   ├── userService.js      # saveGoals → your REST API
    │   ├── blogService.js      # getBlogsByGoals → your REST API (see below)
    │   └── constants.js        # TGHC_GOALS list, TGHC_SITE_URL
    ├── components/
    │   ├── TGHCLogo.vue
    │   ├── TGHCBackground.vue
    │   ├── AuthCard.vue
    │   ├── InputField.vue
    │   ├── Alert.vue
    │   ├── GoogleIcon.vue
    │   ├── GoalCard.vue
    │   └── BlogCard.vue
    └── pages/
        ├── LoginPage.vue
        ├── SignupPage.vue
        ├── VerifyPage.vue
        ├── GoalsPage.vue
        └── SuccessPage.vue
```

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
POST {VITE_API_URL}/auth/login       { email, password }
```

All three should return `{ success: boolean, message?: string, token?: string, user?: {...} }`.
`success: false` (or a non-2xx status) is treated as a failure and shown to
the user — this used to be silently ignored, so make sure your API actually
sets it correctly rather than always returning 200.

If a response includes `token`, it's held in memory (`flowState.token`, not
localStorage) for the rest of the session and sent as
`Authorization: Bearer <token>` on `saveGoals`. **Important:** the signup
flow is OTP-only (no password field on SignupPage), so `/auth/login` only
makes sense for accounts that actually have a usable password. Pick one:
- Add a password field to `SignupPage.vue`'s form, or
- Have your backend's OTP-verify step also mint a session token, and treat
  that as the "login" — the `/login` page/route can then just redirect to
  `/signup` or be removed entirely.

This is a product decision, not something safe to guess in code.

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

The success page no longer shows per-goal images — it now shows up to 6
recommended articles from your `TGHC_Blogs` table, matched against the
goals the user picked, with optional keyword search:

```
GET {VITE_API_URL}/blogs/by-goals?goals=sleep,stress&q=magnesium&limit=6
```

`TGHC_Blogs`' actual schema (confirmed, not guessed): partition key
`blogId`, plus `goalId` (a **single string**, not a list — one goal per
blog post), `title`, `summary`, `url`. No `thumbnail` attribute currently
exists on rows; `BlogCard.vue` falls back to a goal-matched image when a
blog has none of its own.

`goals` matches against `TGHC_GOALS.id` values (e.g. `"sleep"`). ⚠️ Worth
checking: the one confirmed sample row had `goalId: "general_health"`,
which isn't in `TGHC_GOALS`' id list at all — if the two vocabularies
don't overlap, some/all selected goals may never match a blog. Compare the
distinct `goalId` values in the table against `constants.js`.

`q` is a free-text keyword, matched case-insensitively against `title` and
`summary` (done in Python post-scan — DynamoDB filter expressions have no
case-insensitive compare). At least one of `goals`/`q` is required. Not
wired to any UI yet — `blogService.js`'s `getBlogsByGoals` accepts an
optional `keyword`, ready if you want a search box somewhere.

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

### OTP email

`lambda/send-otp/lambda_function.py` is the actual Lambda behind
`/auth/send-otp` (Python 3.x, SES). It loads
`lambda/send-otp/otp_email_template.html` — a table-based HTML email
matching the app's color palette (same gradient as the background, same
purple accent as buttons/OTP boxes) — and fills in `{{FIRST_NAME}}`,
`{{OTP_CODE}}`, `{{EXPIRY_MINUTES}}`, `{{SITE_URL}}` at send time.
`firstName` is HTML-escaped before insertion — it's caller-supplied and
this endpoint sends to arbitrary addresses by design, so escaping it is
what stops the endpoint being usable as a phishing relay.

Env vars this Lambda needs: `OTP_TABLE`, `SES_FROM_EMAIL`, and optionally
`SITE_URL` (defaults to `https://tghclinic.com`).

### Environment variables

```
VITE_API_URL=https://your-api-id.execute-api.us-east-1.amazonaws.com/prod
VITE_SITE_URL=https://tghclinic.com   # optional, defaults to this
```

`VITE_SITE_URL` replaces what used to be the literal string
`'https://tghclinic.com'` hardcoded separately in `LoginPage.vue` and
`SuccessPage.vue` — now defined once in `src/services/constants.js`
(`TGHC_SITE_URL`) so it's configurable per environment instead of requiring
a code change to point a staging build somewhere else.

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