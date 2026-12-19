# PLAYNOVA — Mini Games Website

> **Play More. Laugh More. Challenge Yourself.**

A mobile-first HTML5, CSS3, and Vanilla JavaScript mini games platform featuring 10 playable browser games, LocalStorage score tracking, daily challenges, achievements, dark/light themes, and AdSense-ready ad zones.

## Project Structure

```
playnova/
├── index.html          # Main homepage, SEO metadata, sections, and modals
├── css/
│   └── styles.css      # Responsive mobile-first styles & dark/light themes
├── js/
│   ├── games.js        # All 10 playable HTML5/Canvas mini games
│   └── app.js          # Core state, LocalStorage, sound synth, daily challenge
├── sitemap.xml         # Search engine sitemap template
├── robots.txt          # Crawler instructions
└── README.md           # Setup, GitHub Pages, and AdSense guide
```

## 1. Beginner Setup (Run Locally)

1. Unzip `playnova.zip` into a folder on your computer.
2. Double-click `index.html` to open it in any modern browser (Chrome, Edge, Firefox, Safari).
3. *(Optional)* For a local dev server, open a terminal in the folder and run:
   ```bash
   python3 -m http.server 8000
   ```
   Then visit `http://localhost:8000`.

## 2. Free Hosting on GitHub Pages

1. Create a free account at [github.com](https://github.com) and create a new **public** repository named `playnova`.
2. Upload all files (`index.html`, `css/`, `js/`, `sitemap.xml`, `robots.txt`) to the repository's `main` branch.
3. Go to **Settings → Pages**.
4. Under **Source**, select **Deploy from a branch**, choose `main` and `/ (root)`, then click **Save**.
5. After 1–2 minutes, your site will be live at `https://YOUR-USERNAME.github.io/playnova/`.
6. Replace `YOUR-USERNAME` in `sitemap.xml` and `robots.txt` with your GitHub username.

## 3. Future Google AdSense Integration

PLAYNOVA is **not** pre-approved for AdSense, but it is structured to follow AdSense best practices:
- Advertisement containers (`.ad-section` / `.ad-container`) are clearly labeled **"Advertisement"** and separated from active gameplay.
- Privacy Policy and Contact modals are included in the footer.

When you are ready to apply for Google AdSense:
1. Publish your site on a custom domain (or eligible domain) with original content and clear navigation.
2. Apply at [adsense.google.com](https://adsense.google.com).
3. Once approved, paste your AdSense `<script async src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-XXXXXXXXXXXXXXXX" crossorigin="anonymous"></script>` into `<head>` in `index.html`.
4. Replace the `.ad-placeholder-text` inside `.ad-container` with your `<ins class="adsbygoogle">` unit code.
