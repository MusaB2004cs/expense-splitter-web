# Launch checklist

Everything needed to put قطّة online, in order. [DEPLOY.md](DEPLOY.md) has the reasons behind each upload step and what to do when a check fails.

## 1. On your laptop, before uploading

- [ ] **Choose the site's address**, then write it in `index.html`, with `https` and a slash at the end:
  ```html
  <meta name="gatta-site" content="https://your-domain.com/">
  ```
  Share previews (WhatsApp, X, iMessage) need a full address for the image, and step 2 writes it from this line. It stays empty until you know the address.
- [ ] **Check the API address** in `index.html`: `<meta name="gatta-api-base" content="https://expense-splitter.freehosting.dev/api/v1">`. Change it only if the API moves.
- [ ] **Stamp the files** (versions, and the share image's full address):
  ```
  C:\xamp\php\php.exe tools\stamp.php
  C:\xamp\php\php.exe tools\stamp.php --check
  ```
  The second line must end with "Every version is up to date." and must not say that `gatta-site` is empty.
- [ ] **Run the tests**, if Node.js is installed: `node --test tests/*.test.js` (93 tests, all should pass).

## 2. The API's server (Laravel), once

- [ ] Copy `expense-splitter/.env.production` to the server as `.env`. It's git-ignored, so upload it by hand, and never put it on the static site.
- [ ] Fill in the two empty mail lines in that `.env`:
  ```
  MAIL_USERNAME=the Gmail address that sends the mail
  MAIL_PASSWORD=a Google app password (16 letters, no spaces)
  ```
  An app password needs 2-Step Verification on that Google account: Google Account → Security → App passwords. The sender's address follows `MAIL_USERNAME` and its name is «قطّة», so nothing else needs changing. For another provider, also change `MAIL_HOST` and `MAIL_PORT` (port 465 also needs `MAIL_SCHEME=smtps`).
- [ ] Then, on the server: `php artisan config:clear` (or `php artisan config:cache` if you cache the config).
- [ ] `QUEUE_CONNECTION=sync` sends each email during its request, so no queue worker is needed. If you ever change it to `database`, a worker has to run (`php artisan queue:work`, from the host's cron or supervisor).
- [ ] `APP_DEBUG=false` and `APP_ENV=production` are already set. Keep them that way: debug mode shows error details to anyone.

## 3. HTTPS

- [ ] In the hosting panel, turn on a certificate for the site (Let's Encrypt is free), then the panel's "force HTTPS" switch.
- [ ] Open `http://your-domain.com/`: it must land on `https://`.
- [ ] HTTPS isn't forced in `.htaccess` on purpose: behind the host's proxy, that can loop forever (DECISIONS.md, D33).

## 4. Upload the site

Follow [DEPLOY.md](DEPLOY.md), "Every time you upload":

- [ ] Upload `fonts/`, `gatta-intro/`, `sound/`, every `.css` and `.js` file, `favicon.ico`, `favicon.svg`, `apple-touch-icon.png`, `icon-192.png`, `icon-512.png`, `icon-maskable-512.png`, `og-image.jpg`, `manifest.webmanifest`, `LICENSE-icons.txt`, `404.html` and `.htaccess` (turn on "show hidden files" to see it).
- [ ] **Upload `index.html` last.**
- [ ] Don't upload `concept/`, `tests/`, `tools/`, `.git/` or the `.md` files. (If they go up by mistake, they answer with the 404 page.)
- [ ] If the host has a proxy cache ("static file caching", "nginx cache"), clear it, or turn it off for `index.html`.

## 5. Check the server's answers (5 minutes)

In PowerShell, with your address:

```
curl.exe -s -o NUL -D - -H "Accept-Encoding: gzip, br" https://your-domain.com/
curl.exe -s -o NUL -D - -H "Accept-Encoding: gzip, br" "https://your-domain.com/app.js?v=1"
curl.exe -s -o NUL -D - https://your-domain.com/nothing-here
```

| Check | Expect |
|---|---|
| Compression | `Content-Encoding: br` or `gzip` on the page and on `app.js` |
| Cache: the page | `Cache-Control: no-cache` |
| Cache: files with `?v=` | `Cache-Control: public, max-age=31536000, immutable` |
| Security headers (on all three) | `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`, `X-Frame-Options: DENY`, `Content-Security-Policy: frame-ancestors 'none'`, `Permissions-Policy: camera=(), …` |
| A wrong address | `404 Not Found`, and in a browser the empty table with «القطّة فاضية…» |

Something else? See "If it doesn't" in [DEPLOY.md](DEPLOY.md).

- [ ] **Speed (optional, 2 minutes):** open https://pagespeed.web.dev, paste your address, and read *Mobile*. It plays the intro every time, as a first visit. Expect a performance score of 90 or more; it varies from run to run, so run it twice before worrying. One layout shift of about 0.06 may be listed inside the intro: that's the intro's own font arriving from Google, and nothing on screen moves (DECISIONS.md, self-review). The measurements on this laptop are in [concept/qa/lighthouse.md](concept/qa/lighthouse.md).

## 6. Mail test

- [ ] On the live site: «دخول» → «نسيت كلمة المرور؟» → your own email.
- [ ] The code arrives within a minute (check spam the first time), from «قطّة».
- [ ] Type the code, choose a new password, and log in with it. A second email, «تغيّرت كلمة مرورك», arrives too.
- [ ] No email? Look in the API's `storage/logs/laravel.log`. The usual causes: a wrong app password, 2-Step Verification off, or the config still cached (run `php artisan config:clear`).

## 7. On your own phone (10 minutes)

Open the live address in a private tab, with the sound on.

- [ ] **First visit:** the intro plays, with the welcome sound when the first coin lands (or at your first tap). An iPhone on silent stays silent; that's on purpose. Then the home page, with nothing jumping.
- [ ] **Turn the phone sideways:** nothing sits under the notch or the rounded corners.
- [ ] **Scroll the home page down and back up:** as the browser's address bar hides and comes back, nothing jumps and no gap opens at the bottom. A tap on a button shows no grey box.
- [ ] **Calculator:** tap the amount. The number keypad opens and the page doesn't zoom in. Split a bill, then try «حصص مختلفة» and the «مين دفع كم» tab.
- [ ] **«فكّنا من الحيرة»:** add three suggestions with the keyboard's Enter key, spin, then «استبعد هذا ولفّ».
- [ ] **Create an account** with a real email → «قروب جديد» → add an expense → «الأرصدة» → «مين يحوّل لمين» → record a transfer.
- [ ] **Back:** from a group, the phone's back gesture returns to «قروباتي» at once.
- [ ] **Log out, then log in** again.
- [ ] **Dark and English:** the moon button, then «EN». Every word changes, and the page mirrors.
- [ ] **Less motion:** iPhone: Settings → Accessibility → Motion → Reduce Motion; Android: Settings → Accessibility → Remove animations. Reload: no spinning wheel (the result just fades in), and a short, calm intro.
- [ ] **Share:** send the link to yourself on WhatsApp. The preview shows the image and «قطّة | Gatta — قسّم المصاريف مع شلّتك».
- [ ] **Home screen:** iPhone: Share → Add to Home Screen; Android: ⋮ → Install app. The «ق» icon and the name «قطّة»; it opens without the browser's bar.
- [ ] **No signal:** turn on airplane mode and add an expense. A short Arabic message appears («ما قدرنا نوصل للسيرفر…»), never a raw error.

## Good to know

- **The demo account** («جرّب الحساب التجريبي», in the sign-in dialog) is one account shared by everyone who taps it: `guest@gatta.demo`, created by the first tap on the live site. Its password is written in `app.js` on purpose, as it was before the redesign, so anyone can see what others put in it: nothing private belongs there. Nobody can take it over through «نسيت كلمة المرور؟», because that address can't receive mail.
