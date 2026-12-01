# Intelligent Web Dashboard (Vercel demo)

React + Vite app. In **demo mode** (default) the sentiment, image-classification, stats and history APIs run inside the browser, so the whole app deploys to Vercel as one project.

## Run locally
```bash
npm install
npm run dev        # http://localhost:5173
```

## Deploy to Vercel
1. Push this folder to GitHub (repo root = this folder).
2. Vercel -> Add New Project -> import the repo. Framework: Vite (auto-detected). Build `npm run build`, output `dist`.
3. Deploy. No environment variables needed.

## Use a real Flask backend later
Set `VITE_API_URL=https://<your-backend>/api` in Vercel and redeploy. The app then calls Flask + MongoDB instead of demo mode.
