# ReLoop

E-waste handover prototype. All businesses and registration numbers are invented sample data.

## Stage 1: put it online (works without a database)
1. Create a GitHub account, then a new repository called `reloop`.
2. Unzip this download. On the repository page choose "uploading an existing file" and drag in
   everything INSIDE the `reloop` folder (so `package.json` is at the top level). Commit.
3. Create a Vercel account using "Continue with GitHub".
4. Add New > Project > import `reloop` > Deploy. Vercel detects Vite by itself.
5. Open the link on your phone and run the demo below.

## Stage 2: connect the database
1. Create a project at supabase.com.
2. Open SQL Editor, paste all of `supabase/setup.sql`, press Run (once only).
3. Open the Connect dialog (or Settings > API Keys) and copy the Project URL and the
   **publishable** key (starts with `sb_publishable_`). Never use the secret key.
4. In Vercel: your project > Settings > Environment Variables. Add
   `VITE_SUPABASE_URL` and `VITE_SUPABASE_KEY`.
5. Redeploy (Deployments > latest > Redeploy). The page should now say "Shared database".

If it fails, remove the two variables and redeploy to get the browser version back.

## Demo (2 minutes)
1. Tick "Cracked screen". The app suggests repair. Point at the **rejected** listing.
2. Choose the accepted listing, tick the checklist, press Request pickup.
3. On the second phone (stage 2), open Partner view: Accept, then Mark picked up.
4. Back on the first phone, download the receipt.

## Where to change things
| What | File |
|---|---|
| Suggestion and rejection rules | `src/rules.js` |
| Sample businesses and checklist | `src/data.js` |
| Screens | `src/App.jsx` |
| Saving data | `src/store.js` |
| Receipt | `src/receipt.js` |

If you add or rename a listing that should be accepted, also update the allowed list in `supabase/setup.sql`.

## Say this honestly if asked
- No login: anyone with the link can use both views.
- "Accepted" means the number is in our sample list, not a real government check.
- Pickups are mock, and data erasure is self-declared and not guaranteed.

## Run on a laptop (optional, needs Node.js)
`npm install`, then `npm run dev`. `npm test` checks the rules.
