# Arcade Tetris

Modern, glassmorphism-style Tetris game built with plain HTML/CSS/JS and ready for Google AdSense integration.

## Run locally

From the `Arcade` folder:

```bash
# If you have Node.js:
npx serve .

# Or with Python (no install):
python3 -m http.server 8000
# Then open http://localhost:8000
```

## Deploy with GitHub + Netlify (auto-updates)

1. **Create a new repo on GitHub**
   - Go to [github.com/new](https://github.com/new).
   - Name it (e.g. `arcade-tetris`), leave “Add README” unchecked, then **Create repository**.

2. **Push this project to GitHub** (in Terminal, from the `Arcade` folder):

   ```bash
   cd "/Users/BeastMode/Desktop/Arcade"
   git remote add origin https://github.com/YOUR_USERNAME/arcade-tetris.git
   git push -u origin main
   ```
   Replace `YOUR_USERNAME/arcade-tetris` with your repo. If GitHub shows a different URL (e.g. `git@github.com:...`), use that instead. Log in when prompted.

3. **Connect Netlify to GitHub**
   - Go to [app.netlify.com](https://app.netlify.com) → **Add new site** → **Import an existing project**.
   - Choose **GitHub** and authorize Netlify.
   - Select the repo (e.g. `arcade-tetris`).
   - **Build settings:** leave “Build command” and “Publish directory” empty (or set Publish directory to `/` or `.`).
   - Click **Deploy site**.

4. **Auto-updates:** From now on, when you run `git add .` → `git commit -m "Your message"` → `git push` from the `Arcade` folder, Netlify will automatically rebuild and update your live site.

## Google AdSense

AdSense script and `ads.txt` are already in the project. After the site is live, add the site URL in AdSense and turn on Auto ads. Ads may take 1–3+ days to appear after review.

Controls: arrow keys to move/rotate, space for hard drop, P or the Pause button to pause. Press **New Game** to start.

