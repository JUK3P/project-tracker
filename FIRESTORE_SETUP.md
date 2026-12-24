# Firestore rules for Project Tracker sync

The Project Tracker writes client project status to Firestore so the client
portal can show it. Firestore blocks this until you allow it in the rules.

You have two ways to apply the rules:

- **Option A — Firebase Console (recommended).** Add one block to your current
  rules. This keeps all your other rules safe.
- **Option B — Rules file.** Use `firestore.rules` in this repo if it matches
  your whole current ruleset.

---

## Option A — Add the rule in Firebase Console (recommended)

This is the safest way. You keep every existing rule and add only the new one.

1. Open the Firebase Console: <https://console.firebase.google.com/>.
2. Open the project **everglade-client-portal**.
3. In the left menu, open **Build** and then **Firestore Database**.
4. Open the **Rules** tab.
5. Look at your current rules. Do **not** delete or change them.
6. Find the last closing brace of the section that starts with
   `match /databases/{database}/documents {`.
7. Add this block just before that closing brace:

   ```
   match /clientProjects/{email} {
     allow read: if request.auth != null
                 && request.auth.token.email != null
                 && request.auth.token.email.lower() == email;

     allow write: if request.auth != null
                  && request.auth.token.email == "julian.kepner@icloud.com";
   }
   ```

   Check the email in the `allow write` line. It must match the email of the
   Firebase account you use to sign in to the Project Tracker. It is the same
   account you use for the Control Center. If your email is different, change
   it here.

8. Click **Publish**. Wait about one minute.

### What the rule does

- **Read:** a signed-in user can read only `clientProjects/{their own email}`.
  The email is compared in lowercase. No client can read another client's
  document.
- **Write:** only the owner account can create, change or delete a document.
- All other documents stay blocked.

---

## Client Hub sync rule

Client Hub stores its clients, deals, proposals, invoices, and notes in a
subcollection under `clientHub/{your uid}/records`. Firestore blocks this
until you allow it in the rules.

Option A (console): in the same **Rules** tab, add this block before the last
closing brace of `match /databases/{database}/documents {`:

```
match /clientHub/{uid}/records/{recordId} {
  allow read, write: if request.auth != null
                       && request.auth.uid == uid;
}
```

What the rule does:

- A signed-in user can read and write only the records under their own user ID.
- Another signed-in account cannot see or change those records.
- All other paths stay blocked.

Click **Publish** and wait about one minute. Then open Client Hub, sign in,
and add a test client. The sync chip should say **Synced to your account**.
If it says **Not saved**, check that the `clientHub` rule is published.

---

## Option B — Use the rules file

`firestore.rules` in this repo is a complete rules file. It covers
`clients`, `revenue`, `clientHub`, `clientProjects`, and blocks everything else.

Use this option only if the file matches your current rules. If your Firebase
Console has other collections or rules, use Option A instead, or copy the
`clientProjects` block from `firestore.rules` into your current rules.

To deploy with the Firebase CLI:

```
npm install -g firebase-tools
firebase login
firebase use everglade-client-portal
```

From the Project Tracker folder, with your project files in place:

```
firebase deploy --only firestore:rules --project everglade-client-portal
```

The CLI needs a `firebase.json` file with a `firestore.rules` entry if you use
the deploy command. If you do not have one, use Option A in the console.

---

## Test that the sync works

1. Open the Project Tracker and click **Sign In to Sync**.
2. Sign in with the owner Firebase account.
3. The header should say **Portal Sync on · your@email**.
4. Add a test project, or click **Sync Now**. The header should say
   **Synced …**.
5. If it says **Firestore blocked the sync**, check that the tracker is signed in
   as `julian.kepner@icloud.com`, and check that the `clientProjects` rule is in
   Firebase Console. Publish the rule again and reload the tracker.

Then test the client side:

1. Sign in to the client portal as a client. Use an email that matches the
   client email in the tracker.
2. Open **Progress**. The status chip, progress bar and note should show the
   status from the tracker.
3. Change the status in the tracker. Keep the client portal open. The page
   should update by itself.

## Notes

- Use the same email address in the tracker that the client uses to sign in.
  The tracker lowercases it before saving.
- Push the updated client portal site to GitHub Pages as well. The client
  portal only shows the synced status after that deploy.
- The tracker also needs this repo pushed to GitHub Pages for the sign-in
  bar to appear on the live site.
- Do not share this repo with clients. It contains your private workspace and
  uses your Firebase account for sync.
