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
