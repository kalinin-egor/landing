# Egor Kalinin · kalinin.ai

Run python3 build.py to generate English and Russian pages. CSS and images live in dist.
Preview with python3 -m http.server 8111 --directory dist.

## Deployment
Only deploy to the selected secondary VPS after confirming its role and reviewing existing virtual hosts.
Publish the contents of dist/ under /var/www/kalinin.ai. Keep any existing verification files.
Add only the port 80 block from nginx.conf.example first. Check nginx -t before graceful reload.
Obtain a certificate with certbot certonly --webroot -w /var/www/kalinin.ai -d kalinin.ai -d egorkalinin.com -d kalininegor.com
Check the actual certificate paths, then enable both TLS blocks and retest before reload.
Check / and /ru/ on all three domains. Secondary names must redirect once to the HTTPS canonical preserving paths and queries.
For www, first confirm DNS and add names to the certificate and redirect blocks.
Verify https://kalinin.ai/ using the account-specific files from Google Search Console and Yandex Webmaster.
Submit https://kalinin.ai/sitemap.xml to both after confirming HTTP 200.
