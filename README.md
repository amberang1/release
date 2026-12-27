# Sedona Daily Release

A lightweight, private web app for daily Sedona Method & Release Technique practice. All personal goals, worksheets, and gains are saved locally in your browser (`localStorage`)—nothing is sent to any external server.

## Features
- **Release Tab:** 5-step Quick Release Loop (*Could I? / Would I? / When?* with multi-layer releasing), AGFLAP-CAP & Three Wants selector, 60-second Open Door somatic timer, and General Releasing Sheet rapid prompts.
- **CAP & SOS Tab:** 3x Daily CAP Shift + Magic Pot exercise, Fear Shortcut, Guilt & Shame Breaker, People Clean-Up (Special Release Process), and Bill-Pay / Check Exercise.
- **Worksheets Tab:** 10-Rule Goal Statement Builder & Goal Chart, Attachments & Aversions Engine (with pre-loaded workbook topics and "squeezing the lemon" prompts), and Holistic Releasing polarity dissolver.
- **Evening & Gains Tab:** Evening Daily Review, "Esteem Bath" bedtime routine, and Daily Gains Log.
- **Six Steps Reference:** Always accessible from the header.

## Quick Start (Local)
```bash
npm install
npm run dev
```

## Deploy to GitHub Pages
1. Push all files in this folder to a **Public** GitHub repository (`main` branch).
2. In your GitHub repo, go to **Settings → Pages**.
3. Under **Build and deployment**, set **Source** to **GitHub Actions**.
4. The included `.github/workflows/deploy.yml` workflow will automatically build and publish your site.
