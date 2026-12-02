<div align="center">

# 🕵️ THE SINGLE FILES

### An official investigation by the *Global Bureau of Celibacy*

**Build a TOP SECRET dossier on anybody's dating history — then send it to your crush.**

*A playful, interactive web dossier written in Nigerian Pidgin.*

![status](https://img.shields.io/badge/CASE%20STATUS-WE%20NEVER%20CONFIRM-9e1d1d)
![built with](https://img.shields.io/badge/built%20with-vanilla%20JS-d4af37)
![license](https://img.shields.io/badge/license-MIT-a855f7)

</div>

---

## Wetin be this? (What is this?)

**The Single Files** is a playful "how single are you?" test from the *Global Bureau of Celibacy* (a fictional agency), written in Nigerian Pidgin. Answer 5 quick questions and the Bureau gives you a singleness %, a title, badges and an official certificate sized for WhatsApp Status, IG and TikTok.

You can test yourself, or **expose a friend**: answer for them and send them the certificate. Every share carries a **dare link**, so the person who opens it lands on a banner like *"Ada don expose you — appeal the verdict"* and takes the test themselves. That is the loop.

## Features

- ⚡ **30-second quiz**: one question per screen, tap to answer (keys 1–4 on desktop)
- 🙋🏾 **Works for everybody**: titles adapt for guys, babes, or neither (e.g. *Odogwu of Singlehood* / *Queen of Unbothered* / *Untouchable Legend*)
- 🪪 **Modern certificate drawn on canvas** in 4 styles (Acid by default, plus Holo, Luxe, Bubblegum) and 2 sizes (Post 4:5 by default, Story 9:16)
- 🚀 **One-tap image sharing** via the phone's share sheet (the image goes straight to Status/IG/TikTok), with download + caption copy on desktop
- 🔗 **Dare links** (`?d=…`) that show the sender's score and challenge the person who opens it
- 🏆 **Squad leaderboard** of everyone tested on the device
- 🕵️ **Classic 5-chapter dossier** still lives at [`/classic/`](classic/); old `?c=` / `?subject=` links forward there automatically

## Run it locally

No build step, no dependencies — it's plain HTML, CSS, and JavaScript.

```bash
git clone https://github.com/<your-username>/the-single-files.git
cd the-single-files

# Then just open index.html, or serve it locally:
python3 -m http.server 8000
# visit http://localhost:8000
```

> A local server is recommended over opening the file directly, so the share-link and font features behave correctly.

## Deploy it

It's fully static, so it drops onto any static host:

- **GitHub Pages** — push and enable Pages on the `main` branch
- **Netlify / Vercel / Cloudflare Pages** — point at the repo, no build command needed

### Before you post it publicly

Open `index.html` and replace the two placeholder URLs in the `<head>` with your live domain, so social previews work:

```html
<meta property="og:url"   content="https://your-domain.example/">
<meta property="og:image" content="https://your-domain.example/og-image.png">
<meta name="twitter:image" content="https://your-domain.example/og-image.png">
```

## Project structure

```
├── index.html        # Quiz flow: home → setup → quiz → reveal → result
├── styles.css        # UI (pink / violet / cyan on dark, glass cards)
├── app.js            # Questions, scoring, titles, roasts, sharing, dare links
├── certificate.js    # Canvas certificate renderer + the 4 themes
├── classic/          # The original 5-chapter dossier
├── favicon.svg
├── og-image.png      # 1200×630 social preview card
└── og-card.html      # Source used to render og-image.png
```

## Contributing

PRs welcome — especially new chapters, funnier Pidgin lines, and new test scenarios. Open an issue with your idea first if it's a big one.

## License

[MIT](LICENSE) © 2026 Japheth Adamu. Fork it, remix it, make your own bureau.

---

<div align="center">

*Built for laughs. If the Bureau certifies you single, na you sabi. 🫡*

</div>
