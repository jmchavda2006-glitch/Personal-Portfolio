# Firebase Admin Setup Guide (Free Spark Plan)

Follow these steps once (~5 minutes) to connect your hidden 7-tap Admin Panel to Firebase Authentication & Cloud Firestore.

## Step 1: Create a Firebase Project
1. Go to [Firebase Console](https://console.firebase.google.com/) and click **Create a project**.
2. Name it (e.g., `jigar-portfolio`), optionally turn off Google Analytics, and click **Create project**.

## Step 2: Create Your Private Admin Account
1. In the left sidebar, open **Build → Authentication** and click **Get started**.
2. Open the **Sign-in method** tab → click **Email/Password** → toggle **Enable** → **Save**.
3. Open the **Users** tab → click **Add user**.
4. Enter **your private email and strong password** → click **Add user**.
5. Copy the **User UID** generated for your account (you will need it in Step 3).

## Step 3: Create Firestore Database & Lock Write Access to ONLY Your UID
1. In the left sidebar, open **Build → Firestore Database** → click **Create database**.
2. Choose a nearby region (e.g., `asia-south1 (Mumbai)`) → start in **Production mode** → **Create**.
3. Open the **Rules** tab, replace everything with the rules below (inserting your real **User UID**), and click **Publish**:

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /portfolio/{docId} {
      allow read: if true;
      allow write: if request.auth != null
                   && request.auth.uid == "PASTE_YOUR_USER_UID_HERE";
    }
  }
}
```

## Step 4: Connect Your Portfolio (`js/firebase-config.js`)
1. In Firebase Console, click the **Gear icon → Project settings**.
2. Scroll to **Your apps** → click the **Web (`</>`)** icon → register an app (e.g., `Portfolio Web`).
3. Copy the `firebaseConfig` object (`apiKey`, `authDomain`, `projectId`, `storageBucket`, `messagingSenderId`, `appId`).
4. Open `Portfolio/js/firebase-config.js`, paste those values inside `firebaseConfig`, and change `enabled: false` to `enabled: true`.
5. Commit and push to GitHub.

## Step 5: Use Your Hidden Admin Panel
1. Open your live portfolio website.
2. **Tap/click your `J.png` logo 7 times rapidly** (either the hero logo or the footer logo).
3. Enter your Firebase admin email and password.
4. Add or edit **Projects** (with custom button names like *Live Demo*, *GitHub*, *Figma*, or *View Certificate*), **Skills**, or **Certificates**, then click **Save & Publish**.

## Optional Security Hardening
- In [Google Cloud Console → Credentials](https://console.cloud.google.com/apis/credentials), open your Browser API key and restrict **HTTP referrers** to `https://jmchavda2006-glitch.github.io/*` and `http://localhost/*`.
