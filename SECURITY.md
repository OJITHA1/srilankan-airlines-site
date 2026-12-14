# Security review — SriLankan Airlines website (front end)

## Fixed in this version
| # | Issue | Risk | Fix |
|---|-------|------|-----|
| 1 | URL parameters (`from`, `to`, `dep`, `cabin`, `pax`) were inserted into the page as HTML | **Reflected XSS** — a crafted link could run script on the airline's domain (phishing, session theft) | Every parameter is validated against an allow-list (IATA code list, ISO date regex, enum, integer range); all dynamic text goes through `UL.esc()` or `textContent` |
| 2 | Flight-status input echoed with `innerHTML` | Self-XSS | Strict `UL\d{3,4}` validation, rendered with DOM nodes / `textContent` |
| 3 | Passenger names printed into the confirmation page unescaped | Stored/DOM XSS once a backend persists names | Escaped; `pattern` + `maxlength` on every input |
| 4 | Inline `<script>` blocks and `onclick` / `onsubmit` / `onerror` handlers | Prevented a strict CSP | All JS moved to files; event listeners only → `script-src 'self'` with no `unsafe-inline` |
| 5 | three.js loaded from a CDN, fonts from Google | Third-party script supply-chain risk, user tracking | three.js (MIT) and fonts (SIL OFL) are self-hosted in `/vendor` and `/fonts` |
| 6 | No security headers | Clickjacking, MIME sniffing, downgrade attacks | `.htaccess` (Apache/cPanel), `nginx-security.conf`, `_headers` (Netlify/Cloudflare): HSTS, CSP, `frame-ancestors 'none'`, nosniff, Referrer-Policy, Permissions-Policy, COOP |
| 7 | `Math.random()` booking reference | Predictable IDs | `crypto.getRandomValues` (demo only — real PNRs come from the reservation system) |
| 8 | `localStorage`/`sessionStorage` could throw (private mode) | Page crash | Wrapped in `try/catch`; only a mute flag and intro flag are stored — no personal data |
| 9 | Debug hook exposed globally | Information exposure | `window.__UL` only on `file://` or `?debug=1` |

## Must be done by the backend / hosting team before go-live
1. **Payments**: never collect card data on this site. Redirect to the bank's PCI-DSS certified IPG (hosted payment page); verify the payment result server-side with a signed callback.
2. **Booking engine API**: all fares, availability, seat maps and PNRs must come from the reservation system through your own server (no API keys in JavaScript). Add rate limiting and bot protection on search, PNR lookup and check-in (prevents scraping and PNR brute-forcing).
3. **Manage booking / check-in**: require last name + PNR, lock after repeated failures, return generic errors (no "PNR exists" oracle).
4. **Forms**: server-side validation of every field, CSRF tokens on POSTs, CAPTCHA only where abuse is seen.
5. **TLS**: HTTPS only, TLS 1.2+ (prefer 1.3), HSTS preload after verifying all subdomains are HTTPS.
6. **Domain protection**: enable DNSSEC, CAA records, SPF/DKIM/DMARC (`p=reject`) to stop phishing emails that imitate the airline.
7. **Monitoring**: WAF (e.g. Cloudflare/ModSecurity OWASP CRS), log alerts for 4xx/5xx spikes, uptime monitoring.
8. **Privacy**: publish the privacy and cookie policy; comply with the Sri Lanka Personal Data Protection Act No. 9 of 2022 and GDPR for EU passengers.
9. **security.txt**: replace the placeholder contact in `/.well-known/security.txt`.
10. **Dependencies**: keep `/vendor/three` updated; run `npm audit` / OWASP ZAP baseline scan before each release.

## Third-party content
- Photography is hot-linked from Unsplash (Unsplash License — free for commercial use). For production, download the chosen images and serve them from your own server/CDN, then remove `https://images.unsplash.com` from `img-src`.
- Official logo and tail artwork must be supplied by the airline (place in `/assets`, see `assets/README.md`).
