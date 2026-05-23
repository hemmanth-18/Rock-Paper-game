# ⚡ CIPHER — Standalone (No Database)

## Run Locally
```bash
pip install flask gunicorn
python app.py
# Open http://localhost:5000
```

## Deploy on Render (free)
1. Push to GitHub
2. render.com → New Web Service → connect repo
3. Build: `pip install -r requirements.txt`
4. Start: `gunicorn app:app`
5. Add env var: SECRET_KEY = any random string
6. Deploy ✓

## Deploy on Railway
1. railway.app → New Project → Deploy from GitHub
2. Auto-detected as Python — just deploy ✓

## Deploy on Netlify (static workaround)
Not recommended for Flask — use Render or Railway instead.

## Structure
```
rps-standalone/
├── app.py              ← Flask (18 lines, no DB)
├── requirements.txt
├── templates/index.html
└── static/
    ├── css/style.css   ← Ultra dark theme
    └── js/
        ├── fx.js       ← Smoke · Sparks · Lightning · Aurora · Orbs
        └── game.js     ← Game logic + session history
```

## Effects
- 🌫️  Smoke particles following cursor (multi-color)
- ⚡  Lightning bolts (random + on win)
- ✨  Spark bursts on round wins
- 🌌  Aurora bands drifting across background
- 💫  Floating glowing orbs rising from below
- 🎯  Custom cursor + lagging trail ring
