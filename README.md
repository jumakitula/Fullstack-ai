# Intelligent Web Dashboard (Vercel Demo)

![React](https://img.shields.io/badge/React-18-61DAFB?style=flat-square&logo=react&logoColor=black)
![Vite](https://img.shields.io/badge/Vite-5-646CFF?style=flat-square&logo=vite&logoColor=white)
![Chart.js](https://img.shields.io/badge/Chart.js-4-FF6384?style=flat-square&logo=chartdotjs&logoColor=white)

React + Vite app. In **demo mode** (default) the sentiment, image-classification, stats and history APIs run inside the browser, so the whole app deploys to Vercel as one project.

> Looking for the full Flask + MongoDB backend version? See [flask-fullsatck-app](https://github.com/jumakitula/flask-fullsatck-app).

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
