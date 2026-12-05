# Stillframe

A lightweight YouTube search and watch app. The home page includes curated videos, including official Hindi music videos labeled 8K, to play right away. Search uses the official YouTube Data API; playback uses YouTube's privacy-enhanced embedded player.

## Run locally

Open `index.html` in a browser, or serve this folder from a local web server:

```sh
python3 -m http.server 8000
```

Then open `http://localhost:8000`.

## Enable search

1. Create a Google Cloud project and enable **YouTube Data API v3**.
2. Create an API key in [Google Cloud Console](https://console.cloud.google.com/apis/credentials).
3. Open **Settings** in Stillframe and save the key.

The key is stored in this browser's local storage and is sent only to Google's YouTube Data API. Restrict the key to YouTube Data API v3 and, when hosted, to your site's HTTP referrer. You can also paste a YouTube video URL into the search field to play it without configuring an API key.

The app keeps the 12 most recently played videos in this browser's local storage. Pasting a YouTube playlist URL, or a video URL containing a playlist ID, opens that playlist in the embedded player.

## Deploy to Vercel

Stillframe is a static site and needs no build step or environment variables. You can import its Git repository in Vercel, or deploy from this folder with the Vercel CLI:

```sh
npx vercel
npx vercel --prod
```

Follow the CLI prompts to sign in and link the project. In Vercel's project settings, keep the root directory at the project folder and leave the build command empty. After deployment, add the production domain to the API key's HTTP referrer restrictions.
