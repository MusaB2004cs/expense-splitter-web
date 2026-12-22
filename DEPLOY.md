# Putting the site online

The site is plain files: there is nothing to build. `.htaccess` turns on compression, caching and security headers, and shows `404.html` for wrong addresses.

Launching for the first time? Start with [LAUNCH_CHECKLIST.md](LAUNCH_CHECKLIST.md): it covers the API's mail settings, HTTPS and a test on your phone too, and comes back here for the upload.

## Every time you upload

1. Update the file versions:

   ```
   C:\xamp\php\php.exe tools\stamp.php
   ```

   Browsers keep CSS, JS and fonts for a year, under an address like `app.js?v=ba30ecde2f`. The version is taken from the file's content, so a changed file gets a new address and everyone downloads it. If you forget this step, returning visitors keep the old file. To check without changing anything, add `--check`.

2. Upload `fonts/`, `gatta-intro/`, `sound/`, every `.css` and `.js` file, the icons and the share image (`favicon.ico`, `favicon.svg`, `apple-touch-icon.png`, `icon-192.png`, `icon-512.png`, `icon-maskable-512.png`, `og-image.jpg`), `manifest.webmanifest`, `LICENSE-icons.txt`, `404.html` and `.htaccess`. Names that start with a dot are hidden by default, so turn on "show hidden files" in your file manager or FTP program.

3. **Upload `index.html` last.** If it goes up first, someone can open the new page while the old files are still on the server, and their browser then keeps those old files for a year.

Don't upload `concept/`, `tests/`, `tools/`, `.git/` or the `.md` files. (If they get uploaded anyway, `.htaccess` answers them with the 404 page.)

## Check that it works

Run these in PowerShell, with your own address:

```
curl.exe -s -o NUL -D - -H "Accept-Encoding: gzip, br" https://YOUR-SITE/
curl.exe -s -o NUL -D - -H "Accept-Encoding: gzip, br" "https://YOUR-SITE/app.js?v=1"
```

| Address | Expect |
|---|---|
| The page | `Content-Encoding: br` or `gzip`, and `Cache-Control: no-cache` |
| `app.js?v=1` | `Content-Encoding: br` or `gzip`, and `Cache-Control: public, max-age=31536000, immutable` |
| `nothing-here` | `404 Not Found`. In a browser: the empty table, «القطّة فاضية…» |

`gzip` instead of `br` is fine: it means the server has no Brotli.

### In a folder

`404.html` is made for a site at the root of its domain. If yours is in a folder, such as `example.com/gatta/`, change two files on the server after uploading them. Leave the originals alone, because the tests and `stamp.php` expect them as they are.

- In `.htaccess`, write the folder in both lines: `ErrorDocument 404 /gatta/404.html`, and the same for 403.
- In `404.html`, add the folder to every address that starts with a slash: `href="/"`, each `url(/fonts/`, and the three icon links (`/favicon.ico`, `/favicon.svg…`, `/apple-touch-icon.png`).

## If it doesn't

| What you see | Why | What to do |
|---|---|---|
| **Error 500 on every page** | The server reads `.htaccess` but doesn't allow this kind of rule. The error log says `… not allowed here`. | Delete `.htaccess` from the server and the site is back at once. Then ask the host for `AllowOverride FileInfo`. |
| **Neither header appears** | Most likely `.htaccess` is switched off (`AllowOverride None`). The site works, just without compression or caching. | Confirm it with the test below, then see "If `.htaccess` is switched off". |
| **Only one of the two is missing** | A server module is missing. | Ask the host to enable `mod_deflate` and `mod_filter` (compression) or `mod_headers` (caching). |
| **A different `Cache-Control`**, such as `max-age=2592000` | A proxy in front of Apache adds its own. The API's host, `expense-splitter.freehosting.dev`, has one (`Server: openresty`), and it sends exactly that for `robots.txt`. | Look for a setting like "static file caching" or "nginx cache" in the hosting panel and turn it off. This matters most for the page itself: with a long cache there, new versions won't show up. |

**Is `.htaccess` being read at all?** Add a line of nonsense, such as `NotARule`, to the copy on the server and reload the site. Error 500 means it is read. If nothing changes, it's switched off. Remove the line again.

### If `.htaccess` is switched off

- **Shared hosting:** ask support to set `AllowOverride FileInfo` for your folder. Nothing in the file needs more than that. Some panels also have their own compression switch; in cPanel it's "Optimize Website".
- **Your own server:** put the content of `.htaccess` inside the site's `<Directory "/path/to/site">` block and restart Apache. It works there unchanged, and a little faster.
- **Neither is possible:** put the domain behind Cloudflare's free plan, which compresses on its own.
