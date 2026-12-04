# Clothesline

A small outfit app. Pick work, school, or everyday, and Clothesline suggests a look for that day, plus a few similar ones. Save the looks you want to keep, and choose a color in Settings. The accent follows through the page and stays with your account.

The screen is React. The suggestions and the closet are Node.js route handlers. Each signed-in person has their own saved looks and color. There is no separate sign-in page: a published private or team app already knows who is viewing.

On this machine, before the app is published, the closet uses a temporary local database and a sample viewer named Dev Viewer. After you publish it, the app uses its own Postgres database, and the signed-in person sees their own closet.

## Run it locally

```bash
npm install
npm run dev
```

Open the app at `http://127.0.0.1:4721`.

Outfit photographs are from [Unsplash](https://unsplash.com) and are stored in `public/looks`.
