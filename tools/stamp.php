<?php

/**
 * Cache-busting for the static site (there is no build step).
 *
 * The server lets browsers keep a CSS, JS, SVG, font or sound file for a year when its address carries ?v=…
 * (see .htaccess), so that address has to change whenever the file does. This writes a short hash of each
 * file's content into every reference to it: in index.html, in 404.html and inside the stylesheets and scripts.
 *
 *   php tools/stamp.php           update the references; run it before every upload
 *   php tools/stamp.php --check   change nothing, list what is out of date, exit with 1 if anything is
 *
 * Files are hashed from the inside out: a font first, then the stylesheet that loads it, then the pages.
 * gatta-intro.js is only read, never written.
 */

const PAGES = ['index.html', '404.html'];
const ASSET_FOLDERS = ['', 'gatta-intro/', 'fonts/', 'sound/'];
const ASSET_TYPES = ['css', 'js', 'svg', 'woff2', 'ogg', 'mp3'];
const NEVER_WRITE = ['gatta-intro/gatta-intro.js'];

chdir(dirname(__DIR__));
$checkOnly = in_array('--check', array_slice($argv, 1), true);

$assets = [];
foreach (ASSET_FOLDERS as $folder) {
    foreach (ASSET_TYPES as $type) {
        foreach (glob($folder . '*.' . $type) ?: [] as $file) {
            $assets[] = str_replace('\\', '/', $file);
        }
    }
}

// "styles.css", 'styles.css?v=1a2b' or url(/fonts/x.woff2): a whole address, not a file name in a comment
$reference = '~((?:["\']|url\()/?)(' . implode('|', array_map(fn ($f) => preg_quote($f, '~'), $assets)) . ')(?:\?v=[0-9A-Za-z]+)?(?=["\')#])~';

$versions = [];
$open = [];
$outOfDate = [];

/** The file's content with every reference in it brought up to date. */
function stamped(string $file): string
{
    global $reference, $outOfDate;
    $content = file_get_contents($file);
    if (in_array($file, NEVER_WRITE, true) || !preg_match('/\.(?:html|css|js)$/', $file)) {
        return $content;
    }

    return preg_replace_callback($reference, function (array $m) use ($file, &$outOfDate) {
        if ($m[2] === $file) {
            return $m[0];
        }
        $new = $m[2] . '?v=' . version($m[2]);
        if ($m[0] !== $m[1] . $new) {
            $outOfDate[$file][$new] = true;
        }

        return $m[1] . $new;
    }, $content);
}

/** Ten characters of the SHA-256 of the file as it will be served. */
function version(string $file): string
{
    global $versions, $open;
    if (!isset($versions[$file])) {
        if (isset($open[$file])) {
            fwrite(STDERR, "These files refer to each other, so neither can be hashed: " . implode(' -> ', array_keys($open)) . " -> $file\n");
            exit(2);
        }
        $open[$file] = true;
        $versions[$file] = substr(hash('sha256', stamped($file)), 0, 10);
        unset($open[$file]);
    }

    return $versions[$file];
}

foreach (array_merge(PAGES, $assets) as $file) {
    $content = stamped($file);
    if (!$checkOnly && isset($outOfDate[$file])) {
        file_put_contents($file, $content);
    }
}

foreach ($outOfDate as $file => $references) {
    echo $file, ': ', implode(', ', array_keys($references)), "\n";
}
echo $outOfDate ? ($checkOnly ? "Out of date. Run: php tools/stamp.php\n" : "Updated.\n") : "Every version is up to date.\n";
exit($checkOnly && $outOfDate ? 1 : 0);
