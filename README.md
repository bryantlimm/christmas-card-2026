# Christmas card (Next.js + Firestore)

## 1. Artwork
public/photo1.png ... photo5.png are the skiers and public/tree1.png ... tree3.png
are the trees, cut from your painting. To use your own exports, replace them with
files of the same names (transparent background).
Skiers, top to bottom in your painting: red, blue, white, green, yellow sweater.

## 2. Set up Firebase
1. https://console.firebase.google.com > create a project.
2. Build > Firestore Database > Create database.
3. Firestore > Rules: paste the contents of firestore.rules, then Publish.
4. Project settings > Your apps > add a Web app. Note the config values.
5. Copy .env.local.example to .env.local and fill them in.

## 3. Run it
    npm install
    npm run dev
Open http://localhost:3000/admin (password: santa, change it in .env.local),
fill in each friend and press Save on each card.

## 4. Put it online (Vercel)
1. Push the folder to a GitHub repo and import it at https://vercel.com
   (or run `npx vercel` in the folder).
2. Add the same variables from .env.local under Settings > Environment Variables.
3. Redeploy, then send the link to your friends.

Without Firebase keys the app runs in demo mode: data stays in your browser only,
so friends would not see it.

## Good to know
Answers, messages and the admin password are readable by anyone who looks
through the browser tools, and anyone technical could edit the five cards.
Don't put anything private in them.
