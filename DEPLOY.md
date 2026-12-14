# Free deployment (Render)

One free web service runs the website and the API together.

## Steps
1. Put this project in a GitHub repository (free account at github.com).
2. Create a free account at render.com and choose **New > Blueprint**. Select the repository.
   Render reads `render.yaml`.
3. When asked for `SITE_URL`, enter your Render URL after the first deploy (for example
   `https://aitransform.onrender.com`). You can add it later under **Environment**.
4. Open `https://<your-service>.onrender.com/api/health`. It should return `{"ok":true}`.

## Database: MongoDB Atlas (free)
1. Create a free cluster at mongodb.com/atlas. Check the signup page for current requirements.
2. **Database Access:** add a user with a password (read and write on any database).
3. **Network Access:** allow `0.0.0.0/0` (free hosts do not have fixed IP addresses).
4. **Connect > Drivers:** copy the connection string. Replace `<password>` with your user's password.
5. Put it in the hosting service's `MONGODB_URI` setting. Do not commit it to GitHub.

## Important limits of the free plan
- **The API host is separate from the database.** Data is kept in MongoDB, so accounts,
  tickets and affiliate data survive restarts and redeploys.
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

## Free deployment on Vercel (website + API, no card)
The API runs as a Vercel serverless function (`api/[...slug].js`). The website is served from the same project.

1. Push this code to GitHub (`git push origin main`).
2. In Vercel, open the project **Settings > Environment Variables** and add:
   - `MONGODB_URI`: Atlas connection string with the password filled in (mark as **Sensitive**)
   - `MONGODB_DB`: `aitransform`
   - `SITE_URL`: your Vercel URL, e.g. `https://aitransform-website.vercel.app`
   - `TRUST_PROXY`: `1`
3. Redeploy (**Deployments > Redeploy**) so the variables take effect.
4. Check `https://<your-vercel-url>/api/health`. It should return `{"ok":true}`.
5. Sign up and log in on the live site, then check Atlas (Browse Collections) that `users` has the account.

Notes for the free plan:
- Rate limits are counted per serverless instance, so they are looser than on a single server. Limits are still enforced per instance; a shared store (Redis or Atlas-based counters) is the production fix.
- Each cold start reconnects to MongoDB, so the first request after idle may take a few seconds.
