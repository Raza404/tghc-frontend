# TGHC Newsletter Platform — Vue 3 + AWS Amplify

A pixel-faithful Vue 3 port of the original React/Babel-CDN prototype. Same
gradient backgrounds, same auth card, same OTP boxes, same goal-selection
grid, same success screen — every CSS rule, every SVG icon, every layout
detail was carried over 1:1 into `src/assets/main.css` and the corresponding
`.vue` components. Nothing was redesigned.

## What changed under the hood

The visual layer is identical. What changed is how state and data flow:

| Original (React/CDN)                          | This version (Vue 3)                              |
|-------------------------------------------------|-----------------------------------------------------|
| `React.useState` + manual `switch(page)` router | Vue Router (`src/router/index.js`)                  |
| `onNavigate(to, state)` passing data by hand     | `src/store/flowState.js` (tiny reactive singleton)   |
| Mocked `authService` / `userService` (fake `setTimeout`) | Real AWS calls via Amplify (`src/services/*.js`) |
| Single `.html` file, Babel-in-browser             | Vite-built Vue SFCs, one component per concern      |

## Project structure

```
tghc-vue/
├── index.html                  # Vite entry HTML (loads Inter font, mounts #app)
├── vite.config.js
├── package.json
├── .env.example                # Copy to .env.local and fill in your AWS values
└── src/
    ├── main.js                 # Configures Amplify, mounts the app
    ├── App.vue                 # Just <router-view />
    ├── assets/
    │   └── main.css            # Every CSS rule from the original, verbatim
    ├── router/
    │   └── index.js            # /login /signup /verify /goals /success
    ├── store/
    │   └── flowState.js        # Cross-page data (signupData, goals, user)
    ├── services/
    │   ├── amplifyConfig.js    # Amplify.configure() — fill in Cognito/API IDs
    │   ├── authService.js      # login / sendOtp / verifyOtp / resendOtp → Cognito
    │   ├── userService.js      # saveGoals → API Gateway via Amplify REST API
    │   └── constants.js        # TGHC_GOALS list (26 goals, same icons/names)
    ├── components/
    │   ├── TGHCLogo.vue
    │   ├── TGHCBackground.vue
    │   ├── AuthCard.vue
    │   ├── InputField.vue
    │   ├── Alert.vue
    │   ├── GoogleIcon.vue
    │   └── GoalCard.vue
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

## Wiring up your AWS backend

This was scaffolded for **Amplify with Cognito for auth**. Three things to do:

### 1. Create/confirm your Cognito User Pool

If you haven't already, set one up via the Amplify CLI/Console or directly in
Cognito. You need:
- A User Pool with **email** as the sign-in alias
- An **App Client** (no client secret — this is a browser SPA)
- "Allow users to sign themselves up" enabled
- Email verification turned on (this is what sends the OTP code)

Grab the **User Pool ID** and **App Client ID** and put them in `.env.local`:

```
VITE_COGNITO_USER_POOL_ID=us-east-1_XXXXXXXXX
VITE_COGNITO_USER_POOL_CLIENT_ID=xxxxxxxxxxxxxxxxxxxxxxxxxx
VITE_AWS_REGION=us-east-1
```

### 2. Point the REST API at your API Gateway

The only non-auth backend call in this app is **saving the user's selected
goals** (`userService.saveGoals`). Point it at your API Gateway endpoint:

```
VITE_API_BASE_URL=https://your-api-id.execute-api.us-east-1.amazonaws.com/prod
```

Your Lambda behind `POST /user/goals` should expect:

```json
{ "userId": "user@email.com", "primaryGoal": "sleep", "secondaryGoals": ["stress", "energy"] }
```

and should validate the `Authorization: Bearer <idToken>` header against
your Cognito User Pool (API Gateway has a built-in Cognito authorizer for
this — no custom JWT-checking code needed if you use it).

### 3. Important: the original's OTP flow needs one decision from you

The original prototype's UX is **OTP-only at signup** — there's no "create a
password" field anywhere in the signup form, only first/last name + email.
But Cognito's standard `signUp()` API requires a password.

`authService.js` currently papers over this by generating a random password
behind the scenes so signup completes, with a loud comment explaining why.
This works, but it means the user can never log back in with that account
via the Login page's password field (they don't know the password). Before
shipping, pick one:

- **Add a password field** to `SignupPage.vue`'s form (cleanest fix, smallest change)
- **Switch to Cognito's passwordless / custom auth challenge** (`USER_AUTH`
  flow), which removes passwords from the picture entirely — bigger change,
  but matches the OTP-first design intent
- **Keep the temp password internal** and make the Login page always go
  through Cognito's "forgot password" / OTP re-verification path instead of
  a real password field

This is a product decision, not a code limitation, which is why I flagged it
in the code rather than silently picking one for you.

### 4. (Optional) Switch to Amplify Gen 2 outputs

If you provision your backend with `npx ampx sandbox` / Amplify Gen 2, you'll
get an `amplify_outputs.json` file. You can replace the contents of
`src/services/amplifyConfig.js` with:

```js
import { Amplify } from 'aws-amplify';
import outputs from '../../amplify_outputs.json';
Amplify.configure(outputs);
```

and delete the manual config object — Gen 2's generated file already has the
right shape.

## Notes

- The original referenced a `spinner` CSS class on loading buttons that was
  never actually defined in its stylesheet (so it rendered as an empty,
  invisible span). I added a small spinner animation for it in
  `main.css` — purely additive, doesn't change any existing visual element,
  just makes the already-intended loading state visible.
- "Continue with Google" still shows the same placeholder `alert(...)` as the
  original. Wire it to Cognito's Hosted UI / Google federated identity
  provider when you're ready — `authService.js` is where that call would go.
