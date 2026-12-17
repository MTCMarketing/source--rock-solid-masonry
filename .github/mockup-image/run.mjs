/**
 * ============================================================
 *  PHOTOGRAPH A BUILT SITE AND MAKE THE PICTURE PAGE
 *  (MTC-MMX-047, MTC-MMX-053)
 * ============================================================
 *  Runs inside GitHub Actions, from mockup-image.yml, after the
 *  workflow has built the site. It is installed into the source
 *  repository (as .github/mockup-image/run.mjs) by Mockup Maker.
 *
 *      node run.mjs --public <built site> --out <dir> --config <config.json>
 *                   [--hostname <host>] [--chat <mockup-chat.js>]
 *      node run.mjs --publish <dir> --remote <git url> [--message <text>]
 *
 *  Step one serves the built site, photographs it at desktop and
 *  phone width in Chrome — one slice at a time, so no image is ever
 *  bigger than a tile — and writes the Desktop / Mobile page the
 *  prospect is sent. Step two pushes that folder to the destination.
 *  They are separate so a picture that fails its checks is never
 *  published, and so each can be run and tested on its own.
 *
 *  It never publishes anything it has not checked: a page that
 *  came out blank, too short, or with a missing tile stops the run.
 * ============================================================
 */

import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { chromium } from 'playwright-core';
import { encodeTile, isUniform, planTiles, VIEWS } from './tiles.mjs';
import { viewerHtml } from './viewer.mjs';

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.json': 'application/json',
  '.xml': 'application/xml',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.gif': 'image/gif',
  '.webp': 'image/webp',
  '.avif': 'image/avif',
  '.ico': 'image/x-icon',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2',
  '.ttf': 'font/ttf',
  '.txt': 'text/plain; charset=utf-8',
  '.webmanifest': 'application/manifest+json',
};

const log = (line = '') => console.log(line);
const settle = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

/* ── serving the built site ───────────────────────────────────────────── */

/** A static file server for a Gatsby `public/` folder. Returns { url, close }. */
export function serve(root) {
  const base = path.resolve(root);
  const server = http.createServer((req, res) => {
    const pathname = decodeURIComponent(new URL(req.url, 'http://x').pathname);
    let file = path.join(base, pathname);
    // Never read outside the folder, whatever the request says.
    if (file !== base && !file.startsWith(base + path.sep)) {
      res.statusCode = 403;
      return res.end();
    }
    if (fs.existsSync(file) && fs.statSync(file).isDirectory()) file = path.join(file, 'index.html');
    if (!fs.existsSync(file)) {
      res.statusCode = 404;
      return res.end('not found');
    }
    res.setHeader('content-type', MIME[path.extname(file).toLowerCase()] || 'application/octet-stream');
    fs.createReadStream(file).pipe(res);
  });
  return new Promise((resolve, reject) => {
    server.on('error', reject);
    server.listen(0, '127.0.0.1', () =>
      resolve({
        url: `http://127.0.0.1:${server.address().port}/`,
        close: () => new Promise((done) => server.close(done)),
      }),
    );
  });
}

/* ── photographing it ─────────────────────────────────────────────────── */

/** Chrome: an explicit path wins; on a runner, the one that is installed. */
function launchOptions() {
  const executablePath = process.env.CHROME_PATH || undefined;
  return {
    headless: true,
    ...(executablePath ? { executablePath } : { channel: 'chrome' }),
    // Inside a CI runner, which is a throwaway machine opening only our own build.
    args: process.env.CI ? ['--no-sandbox'] : [],
  };
}

/**
 * Brings the page to the state a visitor would see after reading it: lazy
 * pictures loaded, reveal-on-scroll effects fired, fonts in, nothing moving.
 */
async function prepare(page, view) {
  await page.addStyleTag({
    content:
      '*,*::before,*::after{animation-duration:0s!important;animation-delay:0s!important;' +
      'transition-duration:0s!important;transition-delay:0s!important;scroll-behavior:auto!important}',
  });
  // Pictures below the fold are not loaded until scrolled to. Ask for them all.
  await page.evaluate(() => {
    document.querySelectorAll('img[loading="lazy"]').forEach((img) => {
      img.loading = 'eager';
    });
  });

  /*
   * Scroll the whole page, as a reader would: this is what fires
   * IntersectionObserver-driven reveals and lazy backgrounds.
   *
   * Two things make this reliable rather than usually-right. An observer is only
   * told about a section if a FRAME is drawn while it is in view — scroll away
   * before one is, and the notification is coalesced into "not visible" and the
   * reveal never fires — so each stop waits for two frames, not just for time.
   * (The last section of a page was occasionally photographed unrevealed.) And
   * the page is walked twice, ending at the very bottom, which stepping can skip.
   */
  const frames = () =>
    page.evaluate(
      () =>
        new Promise((resolve) => {
          const give = setTimeout(resolve, 1000); // a hidden tab draws no frames; never hang on one
          requestAnimationFrame(() => requestAnimationFrame(() => { clearTimeout(give); resolve(); }));
        }),
    );
  let height = await page.evaluate(() => document.documentElement.scrollHeight);
  for (let pass = 0; pass < 2; pass += 1) {
    for (let y = 0; y < height; y += Math.round(view.height * 0.8)) {
      await page.evaluate((top) => window.scrollTo(0, top), y);
      await frames();
      await settle(120);
      height = await page.evaluate(() => document.documentElement.scrollHeight);
    }
    await page.evaluate((bottom) => window.scrollTo(0, bottom), height);
    await frames();
    await settle(250);
    height = await page.evaluate(() => document.documentElement.scrollHeight);
  }
  await page.evaluate(() => window.scrollTo(0, 0));
  await frames();

  await page.evaluate(async () => {
    await document.fonts.ready;
    await Promise.all([...document.images].map((img) => img.decode().catch(() => undefined)));
  });
  await page.waitForLoadState('networkidle').catch(() => undefined);
  await settle(400);
  return page.evaluate(() => document.documentElement.scrollHeight);
}

/**
 * MTC-MMX-056. A picture is one tall photograph of a page that was built to be
 * scrolled through a window. Anything the site fastens to the BOTTOM of that
 * window — the call / get-a-quote bar a phone gets, a floating button, a cookie
 * banner, a sticky footer — has no "bottom of the window" in a photograph, and
 * lands wherever the window happened to end: 844px down a page that is 6000px
 * tall, "right in the middle of the site", over whatever is there. A picture
 * you cannot scroll has no use for it either, so:
 *
 *   - fixed things in the lower half of the window are hidden. This includes a
 *     bar tucked just below the window (translated away until the visitor scrolls
 *     to it), which a tall photograph would otherwise bring into view;
 *   - sticky things that the window is holding away from their own place on the
 *     page (a sticky-bottom footer) are put back at their place, so the footer is
 *     where it belongs, at the end of the page.
 *
 * Fixed things at the top (the header) are kept: they are where a visitor first
 * sees them, which is what the picture shows. So are fixed things that fill most
 * of the window, which are backgrounds and overlays, not a bar.
 *
 * Applied to both views, since the reasoning is the same at any width. Reports
 * what it did so the run's log says what is missing from the picture.
 */
async function releaseScreenAnchored(page) {
  return page.evaluate(() => {
    const vh = window.innerHeight;
    const describe = (el) => {
      const classes = typeof el.className === 'string' ? el.className.trim().split(/\s+/).filter(Boolean).slice(0, 2) : [];
      return el.tagName.toLowerCase() + (el.id ? `#${el.id}` : '') + classes.map((c) => `.${c}`).join('');
    };
    const hidden = [];
    const released = [];
    // Document order: a container is dealt with before what is inside it.
    for (const el of document.body.querySelectorAll('*')) {
      const position = getComputedStyle(el).position;
      if (position === 'fixed') {
        const box = el.getBoundingClientRect();
        if (box.width === 0 || box.height === 0) continue; // not displayed, or hidden with its container
        if (box.height < vh * 0.6 && box.top + box.height / 2 > vh / 2) {
          el.style.setProperty('display', 'none', 'important');
          hidden.push(describe(el));
        }
      } else if (position === 'sticky') {
        // Only a sticky thing the window is holding away from its place needs releasing, and
        // the way to tell is to let go of it and see whether it moves.
        const before = el.getBoundingClientRect().top;
        const was = { value: el.style.getPropertyValue('position'), priority: el.style.getPropertyPriority('position') };
        el.style.setProperty('position', 'static', 'important');
        if (Math.abs(el.getBoundingClientRect().top - before) > 2) {
          released.push(describe(el));
        } else if (was.value) {
          el.style.setProperty('position', was.value, was.priority);
        } else {
          el.style.removeProperty('position');
        }
      }
    }
    return { hidden, released };
  });
}

/**
 * One view of the site as tiles.
 * @returns {Promise<{ height: number, tiles: object[], uniform: number, blocked: number, anchored: { hidden: string[], released: string[] } }>}
 */
async function photograph(browser, url, name) {
  const view = VIEWS[name];
  const context = await browser.newContext({
    viewport: { width: view.width, height: view.height },
    deviceScaleFactor: view.scale,
    isMobile: name === 'mobile',
    hasTouch: name === 'mobile',
    reducedMotion: 'reduce',
  });
  /*
   * The photographer is not a visitor. A built site may carry the visit ping
   * (the picture pages do, and a mockup built from one can too), and opening it
   * here would tell the visitors server — and Nate's phone — that somebody
   * opened it, from a GitHub runner, on every deploy. Nothing is sent to it.
   */
  let blocked = 0;
  await context.route(/^https?:\/\/logs\.mockup\.wiki\//i, (route) => {
    blocked += 1;
    return route.abort();
  });

  try {
    const page = await context.newPage();
    const response = await page.goto(url, { waitUntil: 'load', timeout: 90_000 });
    if (!response || !response.ok()) {
      throw new Error(`The built site did not load for the ${name} picture (HTTP ${response ? response.status() : 'no answer'}).`);
    }
    await prepare(page, view); // back at the top, everything revealed and loaded
    const anchored = await releaseScreenAnchored(page);
    const height = await page.evaluate(() => document.documentElement.scrollHeight);

    const tiles = [];
    let uniform = 0;
    const plan = planTiles(view.width, height, view.scale);
    for (const slice of plan) {
      const png = await page.screenshot({
        type: 'png',
        fullPage: true,
        animations: 'disabled',
        clip: { x: 0, y: slice.top, width: view.width, height: slice.height },
      });
      if (await isUniform(png)) uniform += 1;
      tiles.push(await encodeTile(png, name, tiles.length + 1));
    }
    return { height, tiles, uniform, blocked, anchored };
  } finally {
    await context.close();
  }
}

/* ── the page ─────────────────────────────────────────────────────────── */

/**
 * @param {object} options
 * @param {string} options.publicDir   the built site
 * @param {string} options.outDir      where the picture page is written (emptied first)
 * @param {object} options.config      { siteId, hostname, name, kicker, url, notifyVisits, chat }
 * @param {string} [options.chatScript]  the chat widget, inlined when config.chat is true
 */
export async function buildPictureSite({ publicDir, outDir, config, chatScript = '' }) {
  if (!fs.existsSync(path.join(publicDir, 'index.html'))) {
    throw new Error(`${publicDir} has no index.html — the site was not built, so there is nothing to photograph.`);
  }

  const server = await serve(publicDir);
  const browser = await chromium.launch(launchOptions());
  const shots = {};
  try {
    for (const name of ['desktop', 'mobile']) {
      const began = Date.now();
      shots[name] = await photograph(browser, server.url, name);
      const kb = shots[name].tiles.reduce((sum, t) => sum + t.avif.length, 0) / 1024;
      log(
        `${name}: ${VIEWS[name].width}px wide at ${VIEWS[name].scale}x, ${shots[name].height}px tall → ` +
          `${shots[name].tiles.length} tiles, ${kb.toFixed(0)} KB as AVIF (${((Date.now() - began) / 1000).toFixed(1)}s)`,
      );
      const { hidden, released } = shots[name].anchored;
      if (hidden.length) {
        log(`  left out ${hidden.length} element(s) fastened to the bottom of the screen, which mean nothing in a picture: ${hidden.slice(0, 8).join(', ')}`);
      }
      if (released.length) {
        log(`  put ${released.length} sticky element(s) back at their place on the page: ${released.slice(0, 8).join(', ')}`);
      }
      if (shots[name].blocked) {
        log(`  blocked ${shots[name].blocked} request(s) to logs.mockup.wiki, so this photograph is not counted as a visit`);
      }
    }
  } finally {
    await browser.close();
    await server.close();
  }

  // Checks that stop a bad picture reaching anyone.
  for (const [name, shot] of Object.entries(shots)) {
    if (shot.tiles.length === 0) throw new Error(`The ${name} picture has no tiles.`);
    if (shot.uniform === shot.tiles.length) {
      throw new Error(`The ${name} picture is one flat colour all the way down — the page did not paint. Nothing was published.`);
    }
  }

  fs.rmSync(outDir, { recursive: true, force: true });
  fs.mkdirSync(path.join(outDir, 'shots'), { recursive: true });
  for (const shot of Object.values(shots)) {
    for (const tile of shot.tiles) {
      fs.writeFileSync(path.join(outDir, `${tile.base}.avif`), tile.avif);
      fs.writeFileSync(path.join(outDir, `${tile.base}.jpg`), tile.jpg);
    }
  }

  const refs = (tiles) => tiles.map(({ base, width, height }) => ({ base, width, height }));
  const html = viewerHtml({
    name: config.name || config.siteId,
    kicker: config.kicker || 'Website mockup',
    url: config.url || `${config.siteId}.com`,
    desktop: refs(shots.desktop.tiles),
    mobile: refs(shots.mobile.tiles),
    visitSiteId: config.notifyVisits === false ? '' : config.siteId,
    chatScript: config.chat === true ? chatScript : '',
    ogImage: 'shots/desktop-1.jpg',
  });
  fs.writeFileSync(path.join(outDir, 'index.html'), html);
  // Pages must serve the files as they are, and must keep the domain.
  fs.writeFileSync(path.join(outDir, '.nojekyll'), '');
  if (config.hostname) fs.writeFileSync(path.join(outDir, 'CNAME'), `${config.hostname}\n`);
  fs.writeFileSync(
    path.join(outDir, 'shots', 'manifest.json'),
    `${JSON.stringify(
      Object.fromEntries(Object.entries(shots).map(([name, s]) => [name, { width: VIEWS[name].width, scale: VIEWS[name].scale, height: s.height, tiles: s.tiles.length }])),
      null,
      2,
    )}\n`,
  );
  fs.writeFileSync(
    path.join(outDir, 'README.md'),
    `# ${config.siteId}\n\nA picture of the ${config.name || config.siteId} website mockup, with a desktop / phone switch. ` +
      'Photographed from the built site in GitHub Actions by Mockup Maker — nothing here is a working site.\n\n' +
      '`index.html` is the viewer; `shots/` holds the page in tiles under 3.5 megapixels each (AVIF, with a JPEG fallback) ' +
      'so iOS Safari can decode them.\n',
  );

  // Every tile the page names must exist, or the visitor sees a hole.
  for (const tile of [...shots.desktop.tiles, ...shots.mobile.tiles]) {
    for (const ext of ['avif', 'jpg']) {
      const file = path.join(outDir, `${tile.base}.${ext}`);
      if (!fs.existsSync(file) || !html.includes(`${tile.base}.${ext}`)) {
        throw new Error(`The page and its tiles disagree about ${tile.base}.${ext}. Nothing was published.`);
      }
    }
  }
  log(`Wrote ${fs.readdirSync(outDir).length} entries to ${outDir}`);
  return { shots, outDir };
}

/* ── publishing it ────────────────────────────────────────────────────── */

/**
 * Pushes a folder to a repository as its whole new content, the way the
 * canonical workflow does: a fresh history of one commit, force-pushed. Whatever
 * was on the branch is replaced, which is what a re-run wants (no stale tile).
 */
export function publish({ dir, remote, message = 'Mockup picture', env = process.env }) {
  if (!remote) throw new Error('No destination repository was given, so there is nowhere to publish to.');
  if (!fs.existsSync(path.join(dir, 'index.html'))) throw new Error(`${dir} has no index.html — nothing to publish.`);
  const git = (...args) => execFileSync('git', args, { cwd: dir, stdio: 'inherit', env });
  fs.rmSync(path.join(dir, '.git'), { recursive: true, force: true });
  git('init', '-q');
  git('config', 'user.name', 'github-actions');
  git('config', 'user.email', 'github-actions@github.com');
  git('checkout', '-q', '-B', 'main');
  git('remote', 'add', 'origin', remote);
  git('add', '--all');
  git('commit', '-q', '-m', message);
  git('push', '--force', 'origin', 'main');
  log(`Published to ${remote}`);
}

/* ── command line ─────────────────────────────────────────────────────── */

function parse(argv) {
  const out = {};
  for (let i = 0; i < argv.length; i++) {
    if (!argv[i].startsWith('--')) continue;
    const key = argv[i].slice(2);
    out[key] = argv[i + 1] && !argv[i + 1].startsWith('--') ? argv[++i] : true;
  }
  return out;
}

async function main() {
  const args = parse(process.argv.slice(2));

  if (args.publish) {
    publish({ dir: path.resolve(args.publish), remote: args.remote || process.env.DEPLOY_REPO, message: typeof args.message === 'string' ? args.message : undefined });
    return;
  }

  if (!args.public || !args.out || !args.config) {
    console.error('Usage: node run.mjs --public <built site> --out <dir> --config <config.json> [--hostname <host>] [--chat <file>]');
    console.error('       node run.mjs --publish <dir> --remote <git url> [--message <text>]');
    process.exit(2);
  }
  const config = JSON.parse(fs.readFileSync(args.config, 'utf8'));
  if (typeof args.hostname === 'string') config.hostname = args.hostname;
  const chatFile = typeof args.chat === 'string' ? args.chat : path.join(path.dirname(path.resolve(args.config)), 'mockup-chat.js');
  const chatScript = config.chat === true && fs.existsSync(chatFile) ? fs.readFileSync(chatFile, 'utf8') : '';
  if (config.chat === true && !chatScript) {
    throw new Error(`The page is meant to carry the chat widget but ${chatFile} is missing or empty.`);
  }
  await buildPictureSite({ publicDir: path.resolve(args.public), outDir: path.resolve(args.out), config, chatScript });
}

if (process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href) {
  main().catch((err) => {
    console.error(`\nERROR: ${err.message}`);
    process.exit(1);
  });
}
