# GlowMaid Google sign-in setup

The account page is implemented, but Google sign-in remains disabled until the Firebase project is configured.

## 1. Create the Firebase project

1. Open https://console.firebase.google.com/ using the business owner's Google account.
2. Create a Firebase project for GlowMaid.
3. Add a Web app to the project and copy its Firebase web configuration.
4. Open **Authentication → Sign-in method** and enable **Google**.
5. In **Authentication → Settings → Authorized domains**, add:
   - `glowmaid707-glitch.github.io`
   - `localhost` (only if testing locally)

Firebase may require you to configure the Google support email and OAuth consent details during provider setup.

## 2. Add the web configuration

Edit `assets/js/firebase-config.js` and replace the four `PASTE_...` placeholders with the matching values from Firebase Console → Project settings → Your apps → SDK setup and configuration.

The Firebase web config is intended to be present in browser code. It is not a password or private server credential. Do not put service-account JSON, private keys, OAuth client secrets, or user passwords in this repository.

## 3. Test

1. Wait for GitHub Pages to publish the commit.
2. Open `https://glowmaid707-glitch.github.io/GlowMaid/account.html`.
3. Test Google sign-in and sign-out with an account approved by the business owner.
4. Confirm the user appears under Firebase Authentication → Users.

## Data and email behavior

- This implementation uses Firebase Authentication only. It does not create a Firestore database or a GlowMaid-owned customer profile table.
- Firebase Authentication does retain the minimum account records needed to provide sign-in, such as a provider identifier and account metadata. This is not a zero-data system.
- The website does not receive or store the customer's Google password.
- Google may send its own account-security alerts, but those alerts are controlled by Google and are not a guaranteed GlowMaid welcome or sign-in email.
- This implementation does not send GlowMaid-branded emails. A branded confirmation email would require a separate trusted email-sending service and careful handling of addresses.
- Do not add customer-only content or sensitive information based only on the browser UI. Any future protected data needs server-side authorization and security rules.

## Architecture

- Static site: GitHub Pages
- Authentication: Firebase Authentication (Google provider)
- Customer database: none in this first version
- Password handling: Google/Firebase, not GlowMaid
