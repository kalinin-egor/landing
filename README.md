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

The portrait is a static image. The 25 chapter models use native WebGL 2 in `public/scenes.js` and load near the timeline. Drag a model to turn it. The pause control sits next to the monogram. Graphics stop rendering when offscreen. With reduced motion or without WebGL 2, the timeline uses its SVG drawing. The desktop certificate stack follows the selected course. Chapters, images and course links remain available without JavaScript.

At widths up to 720px, the journey opens one chapter at a time. Swipe, use the arrows or jump by year in the chapter list. Switching to the full story keeps the current chapter in view. Both modes reuse the same HTML. Keep the year shortcuts in `build.mjs` aligned with the first entry of each year in `journey.mjs`.

## Publishing

Push to main or manually run the Deploy kalinin.ai workflow on main. The job builds the static site, checks both language versions and sends a compressed archive with a pinned host key. Keep the three deploy secrets in GitHub Actions. The server accepts only a restricted upload command. It validates the archive, switches the live directory atomically and keeps five releases.

The Nginx configuration and the certificate renewal timer in `ops/` are managed separately from the publishing job. Update the installed receiver manually when changing `ops/receive.py`. Preserve the site verification file and meta tag on future releases. The two alternate domains share the canonical host's certificate and redirect to the same path and query string.

## Private analytics on kalinin.ai

Run `python3 -B ops/analytics/test_server.py` to check aggregation and retention. The optional collector accepts cumulative per-page snapshots from `public/insights.js` at `/_event`. No tracking cookie or cross-site identifier is used. A new page load counts as a new view. Clicks are measured on the landing page only. Do not use personal data in campaign tags. The site respects GPC, Do Not Track and the opt-out in the footer. The 90-day SQLite data store is local to this service. The dashboard at `/stats/` and its report require HTTP Basic authentication over HTTPS.

Install `ops/analytics/server.py` and `panel/` under `/usr/local/lib/kalinin/analytics/` outside the static web root. Install both units in `/etc/systemd/system/`, reload systemd and enable `kalinin-insights.socket`. The service uses a dynamic user, an isolated state directory and a local Unix socket. Store the separate password hash in `/etc/nginx/kalinin-insights.htpasswd` (root:www-data, 0640). Run `nginx -t` before reloading the site config. Check that unauthenticated requests for both `/stats/` and `/stats/report` return 401. Keep credentials and data out of the repository and static deployment. Restart only `kalinin-insights.service` after updating server.py.

## GPUniq profile

The two product pages at `/gpuniq/` and `/ru/gpuniq/` share `gpuniq.mjs` and the vector illustration in `processor.mjs`. Edit the dated timeline and its sources in `roadmap.mjs`. Share one release using its `#release-YYYY-MM-DD` fragment. The illustration under `#plans` is a local checkpoint example with instantaneous saves. It does not rent hardware or start a job. Edit the bilingual recommendations and source links in `gpuniq-links.json`. The additional paths are a dated snapshot of the public GPUniq sitemap and the documentation index, excluding sign-in pages. Run `node ops/refresh-index.mjs` manually to refresh those paths. Review the changes before publishing. Builds use the checked-in snapshot, with no runtime calls to GPUniq. The full deduplicated list is served at `/gpuniq/links.txt`.

The private analytics report can be split by page. It only records actions on kalinin.ai. Earlier views default to the homepage. Resource clicks send aggregate event names. The directory search text stays in the browser.
