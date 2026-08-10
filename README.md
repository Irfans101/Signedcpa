# Brainiax BPO Leaderboard

React dashboard + Google Sheets live data.  
**Local:** Express + Socket.io  
**Production (Vercel):** static frontend + `/api/leaderboard` serverless polling

## Local development

```bash
npm run install:all
# configure server/.env (see below)
npm run dev
```

- App: http://localhost:5173  
- API: http://localhost:5000  

## Google Sheets

1. Tab with headers: `AGENTS | Grand Total | D3 Retainer | CPA Signed | Evaluation Total`  
2. Share sheet with service account email (**Viewer**)  
3. Set env vars (see `server/.env.example`)

## Deploy on Vercel

1. Push this repo to GitHub  
2. [vercel.com](https://vercel.com) → **Add New Project** → import the repo  
3. Framework: Other (uses `vercel.json`)  
4. Add **Environment Variables**:

| Name | Value |
|------|--------|
| `GOOGLE_SHEET_ID` | from sheet URL |
| `GOOGLE_SHEET_RANGE` | `Sheet2!A:F` |
| `GOOGLE_SERVICE_ACCOUNT_JSON` | entire contents of your `signedleads-*.json` file |

Paste the JSON as one block (including `{` … `}`). You can remove the old `GOOGLE_PRIVATE_KEY` / email vars.

5. Deploy (redeploy after changing env vars)

Do **not** set `VITE_API_URL` on Vercel (the app will call `/api/leaderboard` on the same domain).

## Security

Never commit `.env` or `*-*.json` service account keys.
