# Profile Base — Landing Page

## Quick Deploy to Netlify

### Option A: Drag & Drop (no git required)
1. Run `npm install && npm run build` locally
2. Go to [app.netlify.com/drop](https://app.netlify.com/drop)
3. Drag the `dist` folder onto the page
4. Done — you'll get a live URL immediately

### Option B: Connect via GitHub (auto-deploys on every push)
1. Push this folder to a GitHub repo
2. Go to [app.netlify.com](https://app.netlify.com) → "Add new site" → "Import an existing project"
3. Connect your GitHub repo
4. Build settings are already configured in `netlify.toml` — just click Deploy
5. Every future `git push` auto-deploys

### Option C: Netlify CLI
```bash
npm install -g netlify-cli
npm install && npm run build
netlify deploy --prod --dir=dist
```

## Local Development
```bash
npm install
npm run dev
```

## Updating the Site
1. Edit `src/LandingPage.jsx`
2. If using GitHub + Netlify: commit and push — auto-deploys in ~30 seconds
3. If using drag & drop: run `npm run build` and re-drag the `dist` folder

## Project Structure
```
profile-base-site/
├── index.html          # Entry point with meta tags
├── netlify.toml        # Build & redirect config
├── package.json        # Dependencies
├── vite.config.js      # Vite bundler config
├── public/
│   └── favicon.svg     # Profile Base logo mark
└── src/
    ├── main.jsx        # React mount point
    └── LandingPage.jsx # The entire landing page
```
