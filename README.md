# Leon's Allowance Quest — Gatekeepers + Paid Gigs 🐱💵

Built for **Large Screen TV/Monitor** (Daily Checklist & Papa's Lessons Pyramid side-by-side + Paid Gigs below) and **Android Pixel Tablet** (stacked layout), plus a simplified **Papa Phone PIN Approval Inbox** (`?view=papa`).

## How the Rules Work
1. **Non-Negotiable Gatekeepers** (no money directly — must complete 100% in a visit to unlock ANY Gig earnings):
   - **Daily Checklist** (only shows chores required on that day!)
   - **Papa's Lessons Pyramid** (dynamic per visit length: `2` for a normal weekend, `+1` for every 2 additional days)
2. **Paid Gigs** (`Chore Gigs`, `Brain Gigs`, `Creative Gigs`, plus any new category added in Papa Manage or Google Sheets):
   - Each Gig has its own `$` value (default `$1`).
   - Leon taps what he completes (`Waiting for Papa`); Papa confirms with PIN (`1234` default) on his phone or the board!
3. **Badges Teaser Page**: Preview upcoming multiplier & bonus Power-Up Badges!

## Live Google Sheet
- https://docs.google.com/spreadsheets/d/1ZK6PVOuKtoMKZlbuutqk91YCYd1-3MJ1kiFVs7mH8ec/edit

## Run & Deploy Free Across Different Wi-Fi Networks
```powershell
npm install
npm run dev    # local testing
npm run build  # creates static dist/ folder
```
To access from your **Laptop, Media PC, Pixel Tablet, and Phone** across different Wi-Fi networks:
- Drag & drop the built `dist/` folder to **Netlify Drop** (`https://app.netlify.com/drop`), or deploy via **Cloudflare Pages** / **Vercel** / **GitHub Pages** (all free!).
- Connect your Google Sheet using `google-apps-script/Code.gs`, then scan the **QR Codes** in **Papa PIN → Manage → Sync & Phone QR** to pair your Pixel Tablet and Phone instantly.
