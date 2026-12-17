# Egor Kalinin · kalinin.ai

Bilingual static site for [Egor Kalinin](https://kalinin.ai/), founder and CEO of GPUniq. The [Russian edition](https://kalinin.ai/ru/) shares the same profile and verified social links.

## Local development

Run these commands from the repository root with Node.js 20+ and Python 3.

```sh
node build.mjs
node test.mjs
python3 -m http.server 8111 --bind 127.0.0.1 --directory dist
```

Edit text, projects and links in `content.mjs`, career milestones and the interview link in `journey.mjs`, SVG graphics in `art.mjs`, styles and behavior in `public/`, and metadata and templates in `build.mjs`. The build creates both languages, the sitemap, and versioned CSS and JS. No dependency installation is needed. The Inter font license is at `public/fonts/OFL.txt`. Egor supplied the laptop portrait used in the hero and both social cards. The video thumbnails are from his YouTube channel.

Egor provided the Beri Zaryad! and Personiqo photos. Journey entries with an `image` use the full vertical WebP for the open chapter and photo viewer, plus a matching `-sm.webp` preview for the collapsed row. Captions date the posts, not employment periods. Only full images appear in structured data and the sitemap.

Course names, public credential IDs, institutions and dates are in `courses.mjs`. The preview and full WebP files in `public/courses` come from Coursera’s public certificate images. A reader can view each image on the site or use the separate verification link. The build includes these credentials in both profile pages. Neither page uses a private dashboard URL.

The portrait is a static image. The 14 chapter models use native WebGL 2 in `public/scenes.js` and load near the timeline. Drag a model to turn it. The pause control sits next to the monogram. Graphics stop rendering when offscreen. With reduced motion or without WebGL 2, the timeline uses its SVG drawing. The desktop certificate stack follows the selected course. Chapters, images and course links remain available without JavaScript.

## Publishing

Push to main or manually run the Deploy kalinin.ai workflow on main. The job builds the static site, checks both language versions and sends a compressed archive with a pinned host key. Keep the three deploy secrets in GitHub Actions. The server accepts only a restricted upload command. It validates the archive, switches the live directory atomically and keeps five releases.

The Nginx configuration and the certificate renewal timer in `ops/` are managed separately from the publishing job. Update the installed receiver manually when changing `ops/receive.py`. Preserve the site verification file and meta tag on future releases. The two alternate domains share the canonical host's certificate and redirect to the same path and query string.
