# Free deployment (Render)

One free web service runs the website and the API together.

## Steps
1. Put this project in a GitHub repository (free account at github.com).
2. Create a free account at render.com and choose **New > Blueprint**. Select the repository.
   Render reads `render.yaml`.
3. When asked for `SITE_URL`, enter your Render URL after the first deploy (for example
   `https://aitransform.onrender.com`). You can add it later under **Environment**.
4. Open `https://<your-service>.onrender.com/api/health`. It should return `{"ok":true}`.

## Important limits of the free plan
- **Data is not permanent.** The free plan has no persistent disk, so accounts, tickets and
  affiliate data reset when the service restarts or redeploys. Use a free managed database
  (for example Neon or Supabase PostgreSQL) before accepting real users.
- **The service sleeps** after about 15 minutes without traffic. The first request after that
  takes around 30 seconds.
- **Payments and email are not connected.** See `backend/README.md` for production steps.

## Local check before deploying
```bash
npm install && npm run build && npm install --prefix backend
npm start --prefix backend        # open http://localhost:4000
```

## Netlify (website) + Render (API)
Netlify cannot run the Express API with a JSON file database, so use it for the website only.

1. Deploy the backend on Render as described above and copy its URL.
2. In `netlify.toml`, replace `BACKEND_URL` with that URL.
3. On Netlify: **Add new site > Import an existing project** and select the GitHub repository.
   Netlify reads `netlify.toml` (build command `npm run build`, publish folder `dist`).
4. Set `SITE_URL` on Render to your Netlify URL (for example `https://aitransform.netlify.app`) so affiliate links are correct.
5. Test login and sign up on the Netlify URL. Session cookies pass through the redirect, but confirm this during testing.
