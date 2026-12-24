import fs from 'node:fs/promises';
import path from 'node:path';
import { createHash, verify } from 'node:crypto';
import { gunzipSync, gzipSync } from 'node:zlib';
import { pathToFileURL } from 'node:url';

export const MAX_PAGES_ARTIFACT_BYTES = 1_000_000_000;
export const MAX_GENERATION_BYTES = MAX_PAGES_ARTIFACT_BYTES;
const REPOSITORY = 'Not4You-Dev/NotMeter-Cache';
const POINTER = 'data/client/notmeter-ranking-latest.json';
const WEB_POINTER = 'data/notmeter-ranking-latest.json';
const INVENTORY = 'cache-inventory.json';
const PAGES = 'https://not4you-dev.github.io/NotMeter-Cache';
const digest = bytes => createHash('sha256').update(bytes).digest('hex');
const GAME_CATALOG_LOCALES = ['ja-JP', 'de-DE', 'fr-FR', 'es-ES', 'pt-BR', 'ru-RU'];
const CATALOG_REVISION_MARKER = '__NOTMETER_GAME_CATALOG_REVISION__';
const RETENTION = 'data/cache-generation-retention.json';
const GLOBAL_COMBAT_REFERENCE = 'data/global-combat-reference.json';
export const NICKNAME_CACHE = 'presence/notmeter-nickname-effects-cache.json';
const NICKNAME_CACHE_LIMIT = 4 * 1024 * 1024;
const NICKNAME_PUBLIC_KEY = 'MIIBojANBgkqhkiG9w0BAQEFAAOCAY8AMIIBigKCAYEArn8f2jGTdnIRUHtso8FmmUcmN7rgOzJ7lQRcy9e3Lekt8S2Tg8L1++9/8AKAhnY/hpJbdHkgdTvvv3oyGZVMU/owyv7u9CcmiKQm1dIx7JkoHz0fnBbpytyVRH9Y21HF/PyLX6GcHmkYsfA5keNq3BjK/C+3MTuC8h9EFGPlWBlDwTuLOq4ky4McZMBV5wAu15xLvcyPHeaUhGMuc2XufGyyLLXV2hHXpUsIKZineKWEyN3UoaCXnWzAw5VqSd6cfhB5jY3CFFnthMbQk62ddJUT2B6GWZHjz39rg0u6qSTuGWW1M3BfUR+F6GUllxgDumWmxPHfNcs5MI4rNGsKyuLRrk6z85EYIyL4eduEM8NaQQ5gY03BsgT81jTFfbG+PVgqgkz9t322JycjgCUKLlva0FlZzGXmE57d7N5KcxMlnfdpPq5dcmyvLN2J8vAK4Sct9bKjUEZWeA4npCIHpBPXob9WlTkuLPasWrkuHiUPPPx5xfZzmnRKmCswr0fdAgMBAAE=';

export function verifyNicknameEnvelope(bytes, now = Math.floor(Date.now() / 1000), publicKey = NICKNAME_PUBLIC_KEY) {
  if (!Buffer.isBuffer(bytes) || !bytes.length || bytes.length > NICKNAME_CACHE_LIMIT) throw Error('Nickname envelope size');
  const doc = JSON.parse(bytes.toString('utf8'));
  const fields = ['Schema', 'Version', 'GeneratedAtUnixSeconds', 'ExpiresAfterSeconds', 'Algorithm', 'Nonce', 'Ciphertext', 'Tag', 'SignatureAlgorithm', 'Signature'];
  if (!doc || Object.keys(doc).length !== fields.length || !fields.every(k => Object.hasOwn(doc, k)) ||
      doc.Schema !== 'notmeter-nickname-effect-cache-v1' || doc.Version !== 1 || doc.Algorithm !== 'AES-256-GCM' ||
      doc.SignatureAlgorithm !== 'RSA-SHA256-PKCS1-v1' || !Number.isSafeInteger(doc.GeneratedAtUnixSeconds) ||
      doc.ExpiresAfterSeconds !== 86400 || doc.GeneratedAtUnixSeconds > now + 300 || doc.GeneratedAtUnixSeconds + 86400 <= now)
    throw Error('Invalid or expired nickname envelope');
  for (const [value, expectedBytes] of [[doc.Nonce, 12], [doc.Tag, 16], [doc.Ciphertext, null], [doc.Signature, null]]) {
    if (typeof value !== 'string' || !value.length) throw Error('Invalid nickname envelope field');
    const decoded = Buffer.from(value, 'base64');
    if (decoded.toString('base64') !== value || (expectedBytes !== null && decoded.length !== expectedBytes))
      throw Error('Invalid nickname envelope encoding');
  }
  if (!verify('RSA-SHA256', Buffer.from(fields.slice(0, 8).map(k => doc[k]).join('\n')),
    { key: Buffer.from(publicKey, 'base64'), format: 'der', type: 'spki' }, Buffer.from(doc.Signature, 'base64')))
    throw Error('Invalid nickname envelope signature');
  return doc.GeneratedAtUnixSeconds;
}

// This is the meter's independent Pages fallback, not a redirect or a ranking-generation file.
// Copy only the public encrypted envelope; never copy the presence directory or reserialize it.
export async function stageNicknameFallback(checkout, root, { previous = async () => {
  const response = await fetch('https://notmeter.com/' + NICKNAME_CACHE, { redirect: 'error', signal: AbortSignal.timeout(10000) });
  if (!response.ok) { await response.body?.cancel(); throw Error('Previous nickname envelope unavailable'); }
  const chunks = []; let size = 0;
  for await (const chunk of response.body) {
    if ((size += chunk.length) > NICKNAME_CACHE_LIMIT) throw Error('Previous nickname envelope too large');
    chunks.push(chunk);
  }
  return Buffer.concat(chunks, size);
}, now, publicKey, report = console.log } = {}) {
  let bytes, generated;
  try {
    const file = path.join(checkout, NICKNAME_CACHE);
    const dir = await fs.lstat(path.dirname(file));
    if (!dir.isDirectory()) throw Error('Invalid presence directory');
    const stat = await fs.lstat(file);
    if (!stat.isFile() || stat.size > NICKNAME_CACHE_LIMIT) throw Error('Invalid public nickname file');
    bytes = await fs.readFile(file);
    generated = verifyNicknameEnvelope(bytes, now, publicKey);
  } catch {
    // Keep independent ranking deployments working during an effects publisher outage.
    try { bytes = await previous(); generated = verifyNicknameEnvelope(bytes, now, publicKey); }
    catch { report('::warning::No valid signed nickname fallback available; not publishing invalid effects.'); return null; }
  }
  const dest = path.join(root, NICKNAME_CACHE);
  await fs.mkdir(path.dirname(dest), { recursive: true });
  if (!(await fs.lstat(path.dirname(dest))).isDirectory()) throw Error('Invalid Pages presence directory');
  await fs.writeFile(dest, bytes, { flag: 'wx' });
  report(`Nickname fallback: generated=${generated} bytes=${bytes.length} sha256=${digest(bytes)}`);
  return { generated, size: bytes.length, sha256: digest(bytes) };
}
const TUTORIAL_LOCALES = ['ko', 'en', 'zh-TW', ...GAME_CATALOG_LOCALES];
const TUTORIAL_IMAGE_PREFIX = './assets/tutorial/${encodeURIComponent(screenLanguage)}/${encodeURIComponent(file)}';

async function pinnedIconAssets(source, revision) {
  const files = new Set(), scripts = new Map();
  let bytes = 0;
  const retainedIcons = new Set([
    '73e35384868211ac71eacef4c99a3d95af9b8e680a79c0409fa39ea688dab87a.webp',
    'ed578489387cd40f4e8571c2a1fac59f842565b0a2a473c70727a0615d5d2012.webp',
  ]);
  const groups = [
    ['icons', /^(skill|buff)-atlas\.png$/, 'app.js', './assets/icons/${type}-atlas.png'],
    ['global-details', /^icons\.webp$/, 'global-ranking.js', './assets/global-details/icons.webp'],
    ['daevanion/icons', /^[a-f0-9]{64}\.webp$/, 'character-daevanion.js', './assets/daevanion/icons/${filename}'],
    ['settings-preview-icons', /^[a-f0-9]{64}\.png$/, 'settings-preview-icons.js', './assets/settings-preview-icons/'],
  ];
  for (const [directory, pattern, loader, reference] of groups) {
    const folder = path.join(source, 'assets', directory);
    let entries;
    try {
      const stat = await fs.lstat(folder);
      if (!stat.isDirectory() || stat.isSymbolicLink()) throw Error('Invalid pinned icon directory');
      entries = await fs.readdir(folder, { withFileTypes: true });
    } catch (error) { if (error.code === 'ENOENT') continue; throw error; }
    const selected = entries.filter(entry => pattern.test(entry.name));
    if (!selected.length) continue;
    const scriptPath = `assets/${loader}`;
    const script = await fs.readFile(path.join(source, scriptPath), 'utf8');
    if (script.split(reference).length !== 2) throw Error(`Pinned icon loader changed: ${loader}`);
    scripts.set(scriptPath, script.replace(reference,
      `https://raw.githubusercontent.com/${REPOSITORY}/${revision}/site/${reference.slice(2)}`));
    for (const entry of selected) {
      if (!entry.isFile()) throw Error('Invalid pinned icon file');
      const size = (await fs.stat(path.join(folder, entry.name))).size;
      if (size < 1) throw Error('Empty pinned icon');
      if (directory === 'daevanion/icons' && retainedIcons.has(entry.name)) continue;
      files.add(`assets/${directory}/${entry.name}`);
      bytes += size;
    }
  }
  return { files, bytes, scripts };
}

async function tutorialImages(source, revision) {
  const files = new Set();
  let bytes = 0;
  for (const locale of TUTORIAL_LOCALES) {
    const directory = path.join(source, 'assets/tutorial', locale);
    let entries;
    try { entries = await fs.readdir(directory, { withFileTypes: true }); }
    catch (error) { if (error.code === 'ENOENT') continue; throw error; }
    if (!(await fs.lstat(directory)).isDirectory() || (await fs.lstat(directory)).isSymbolicLink())
      throw Error('Invalid tutorial image directory');
    for (const entry of entries) {
      if (!entry.name.endsWith('.webp')) continue;
      if (!entry.isFile() || !/^[A-Za-z0-9_.-]+\.webp$/.test(entry.name)) throw Error('Invalid tutorial image file');
      const size = (await fs.stat(path.join(directory, entry.name))).size;
      if (size < 1) throw Error('Empty tutorial image');
      files.add(`assets/tutorial/${locale}/${entry.name}`);
      bytes += size;
    }
  }
  if (!files.size) return { files, bytes, script: null };
  const script = await fs.readFile(path.join(source, 'assets/tutorial.js'), 'utf8');
  if (script.split(TUTORIAL_IMAGE_PREFIX).length !== 2) throw Error('Tutorial image loader changed');
  const prefix = `https://raw.githubusercontent.com/${REPOSITORY}/${revision}/site/assets/tutorial/`;
  return { files, bytes, script: script.replace(TUTORIAL_IMAGE_PREFIX,
    prefix + '${encodeURIComponent(screenLanguage)}/${encodeURIComponent(file)}') };
}

async function pinnedDataAssets(source, revision, scripts) {
  const files = new Set();
  let bytes = 0;
  const groups = [
    ['assets', /^character-names\.en\.json$/, 'character.js', ['./assets/character-names.en.json']],
    ['assets', /^game-data\.zh-TW\.json$/, 'i18n.js', ['./assets/game-data.zh-TW.json']],
    ['assets/global-details', /^[A-Za-z0-9-]+\.json$/, 'global-ranking.js',
      ['./assets/global-details/${locale}.json', './assets/global-details/icons.json', './assets/global-details/presentation.json']],
    ['assets/settings-preview-repairs', /^(?:[a-f0-9]{64}\.json\.gz|index\.json)$/, 'character-settings.js',
      ['./assets/settings-preview-repairs/']],
    ['assets/daevanion', /^(?:kr|ww)\.[A-Za-z0-9.-]+\.json$/, 'character-daevanion.js',
      ['./assets/daevanion/${key}.json', './assets/daevanion/${key}.icons.json']],
    ...TUTORIAL_LOCALES.map(locale => [`assets/tutorial/${locale}`, /^(reference|entrances|assist)\.json$/, 'tutorial.js',
      ['./assets/tutorial/${locale}/reference.json', './assets/tutorial/${requestedScreenLanguage}/entrances.json',
        './assets/tutorial/${requestedScreenLanguage}/assist.json']]),
  ];
  const replaced = new Set();
  for (const [directory, pattern, loader, references] of groups) {
    const folder = path.join(source, directory);
    let entries;
    try {
      const stat = await fs.lstat(folder);
      if (!stat.isDirectory() || stat.isSymbolicLink()) throw Error('Invalid pinned data directory');
      entries = await fs.readdir(folder, { withFileTypes: true });
    } catch (error) { if (error.code === 'ENOENT') continue; throw error; }
    const selected = entries.filter(entry => pattern.test(entry.name));
    if (!selected.length) continue;
    const scriptPath = `assets/${loader}`;
    let script = scripts.get(scriptPath) ?? await fs.readFile(path.join(source, scriptPath), 'utf8');
    for (const reference of references) {
      const key = `${loader}:${reference}`;
      if (replaced.has(key)) continue;
      if (script.split(reference).length !== 2) throw Error(`Pinned data loader changed: ${loader} ${reference}`);
      script = script.replace(reference, `https://raw.githubusercontent.com/${REPOSITORY}/${revision}/site/${reference.slice(2)}`);
      replaced.add(key);
    }
    scripts.set(scriptPath, script);
    for (const entry of selected) {
      if (!entry.isFile()) throw Error('Invalid pinned data file');
      const content = await fs.readFile(path.join(folder, entry.name));
      if (!content.length) throw Error('Empty pinned data file');
      JSON.parse(entry.name.endsWith('.gz') ? gunzipSync(content, { maxOutputLength: 64 * 1024 * 1024 }) : content);
      files.add(`${directory}/${entry.name}`);
      bytes += content.length;
    }
  }
  return { files, bytes };
}

export function previousGeneration(request, publicPointer, retention) {
  const candidate = publicPointer?.release?.generation !== request.generation ? publicPointer : retention?.previous;
  if (!candidate || candidate.release?.generation === request.generation) return null;
  if (candidate.storage !== 'github-pages-artifact-v1' || !/^[0-9a-f]{40}$/.test(candidate.revision || '') ||
      !/^[a-f0-9]{16}$/.test(candidate.release?.generation || '') ||
      !/^notmeter-cache-[ab]$/.test(candidate.release?.tag || '')) throw Error('Invalid retained generation');
  return candidate;
}

export async function prepareSite(source, root, revision) {
  if (!/^[0-9a-f]{40}$/.test(revision || '')) throw Error('Invalid site source revision');
  const catalogs = new Set(GAME_CATALOG_LOCALES.map(locale => `assets/locales/${locale}.game.json`));
  let externalBytes = 0;
  for (const relative of catalogs) {
    const file = path.join(source, relative);
    if (!(await fs.lstat(file)).isFile()) throw Error(`Invalid game catalog file: ${relative}`);
    const bytes = await fs.readFile(file);
    const catalog = JSON.parse(bytes);
    if (catalog.locale !== path.basename(relative, '.game.json') || !catalog.names)
      throw Error(`Invalid game catalog: ${relative}`);
    externalBytes += bytes.length;
  }
  const script = await fs.readFile(path.join(source, 'assets/i18n.js'), 'utf8');
  if (script.split(CATALOG_REVISION_MARKER).length !== 2) throw Error('Game catalog loader revision marker missing');
  const tutorial = await tutorialImages(source, revision);
  const icons = await pinnedIconAssets(source, revision);
  const scripts = new Map(icons.scripts);
  scripts.set('assets/i18n.js', script.replace(CATALOG_REVISION_MARKER, revision));
  if (tutorial.script) scripts.set('assets/tutorial.js', tutorial.script);
  const data = await pinnedDataAssets(source, revision, scripts);
  const media = new Set();
  const mediaNames = ['kanon-twitch-dark-300x600.png', 'kanon-twitch-dark.png',
    'chuseok-2026-rewards.png', 'aion2-sorrow-snowfield.jpg', 'aion2-class-art.webp'];
  let mediaBytes = 0;
  for (const name of mediaNames) {
    const relative = `assets/${name}`;
    try {
      const stat = await fs.lstat(path.join(source, relative));
      if (!stat.isFile() || stat.size < 1) throw Error('Invalid pinned media');
      media.add(relative);
      mediaBytes += stat.size;
    } catch (error) { if (error.code !== 'ENOENT') throw error; }
  }
  await fs.cp(source, root, { recursive: true, dereference: false,
    filter: file => {
      const relative = path.relative(source, file).split(path.sep).join('/');
      return relative !== NICKNAME_CACHE && !catalogs.has(relative) && !tutorial.files.has(relative) && !icons.files.has(relative) && !data.files.has(relative) && !media.has(relative);
    },
  });
  for (const [relative, script] of scripts) await fs.writeFile(path.join(root, relative), script);
  const mediaLoaders = new Set();
  async function pinMediaReferences(folder) {
    for (const entry of await fs.readdir(folder, { withFileTypes: true })) {
      const file = path.join(folder, entry.name);
      if (entry.isSymbolicLink()) throw Error('Symbolic links are prohibited');
      if (entry.isDirectory()) { await pinMediaReferences(file); continue; }
      if (!/\.(html|css|js)$/.test(entry.name)) continue;
      const original = await fs.readFile(file, 'utf8');
      let updated = original;
      for (const relative of media) {
        const reference = './' + path.relative(path.dirname(file), path.join(root, relative)).split(path.sep).join('/');
        updated = updated.replaceAll(reference, `https://raw.githubusercontent.com/${REPOSITORY}/${revision}/site/${relative}`);
      }
      if (updated !== original) {
        await fs.writeFile(file, updated);
        if (!entry.name.endsWith('.html')) mediaLoaders.add(path.relative(root, file).split(path.sep).join('/'));
      }
    }
  }
  await pinMediaReferences(root);
  // The unchanged dictionaries remain available in the exact source commit.
  for (const entry of await fs.readdir(root, { withFileTypes: true })) {
    if (!entry.isFile() || !entry.name.endsWith('.html')) continue;
    const file = path.join(root, entry.name);
    const html = await fs.readFile(file, 'utf8');
    let result = html.replace(/(src=["']\.\/assets\/i18n\.js)(?:\?[^"']*)?(["'])/g,
      `$1?v=catalog-${revision}$2`);
    for (const relative of mediaLoaders) {
      const escaped = relative.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      result = result.replace(new RegExp(`((?:src|href)=["']\\./${escaped})(?:\\?[^"']*)?(["'])`, 'g'),
        `$1?v=media-${revision}$2`);
    }
    if (scripts.has('assets/tutorial.js')) result = result.replace(/(src=["']\.\/assets\/tutorial\.js)(?:\?[^"']*)?(["'])/g,
      `$1?v=images-${revision}$2`);
    for (const relative of [...scripts.keys()].filter(relative => relative !== 'assets/i18n.js' && relative !== 'assets/tutorial.js')) {
      const escaped = relative.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      result = result.replace(new RegExp(`(src=["']\\./${escaped})(?:\\?[^"']*)?(["'])`, 'g'),
        `$1?v=icons-${revision}$2`);
    }
    await fs.writeFile(file, result);
  }
  console.log(`Game catalogs pinned: revision=${revision} files=${catalogs.size} bytes=${externalBytes}`);
  console.log(`Tutorial images pinned: revision=${revision} files=${tutorial.files.size} bytes=${tutorial.bytes}`);
  console.log(`Static icons pinned: revision=${revision} files=${icons.files.size} bytes=${icons.bytes}`);
  console.log(`Static data pinned: revision=${revision} files=${data.files.size} bytes=${data.bytes}`);
  console.log(`Static media pinned: revision=${revision} files=${media.size} bytes=${mediaBytes}`);
  return { files: catalogs.size, externalBytes, tutorialFiles: tutorial.files.size, tutorialBytes: tutorial.bytes,
    iconFiles: icons.files.size, iconBytes: icons.bytes, dataFiles: data.files.size, dataBytes: data.bytes,
    mediaFiles: media.size, mediaBytes };
}

export function safePath(value) {
  if (typeof value !== 'string' || !/^(data\/[a-zA-Z0-9_./-]+|cache-inventory\.json)$/.test(value) ||
      value.split('/').some(part => !part || part === '.' || part === '..')) throw Error('Unsafe cache path');
  return value;
}

export function validateInventory(inventory, generation) {
  if (inventory.schema !== 'notmeter-cache-inventory-v1' || inventory.version !== 1 ||
      inventory.generation !== generation || !Array.isArray(inventory.files) || !inventory.files.length ||
      inventory.files.length > 1000) throw Error('Invalid cache inventory');
  const paths = new Set();
  let total = 0;
  for (const entry of inventory.files) {
    safePath(entry.path);
    if (paths.has(entry.path.toLowerCase()) || !Number.isSafeInteger(entry.size) || entry.size < 1 ||
        entry.size > 100 * 1024 * 1024 || !/^[0-9a-f]{64}$/.test(entry.sha256)) throw Error('Invalid inventory entry');
    paths.add(entry.path.toLowerCase());
    total += entry.size;
  }
  if (total > MAX_GENERATION_BYTES || !paths.has('data/notmeter-ranking.json.gz') ||
      !paths.has('data/client/notmeter-ranking.json')) throw Error('Incomplete or oversized cache generation');
  return inventory.files;
}

export function validateBytes(bytes, entry) {
  if (bytes.length !== entry.size || digest(bytes) !== entry.sha256) throw Error(`Cache checksum mismatch: ${entry.path}`);
}

function assetName(generation, relativePath) {
  return `g-${generation}-p-${Buffer.from(safePath(relativePath)).toString('base64url')}`;
}

export async function download(url, maximum, api = false, {
  fetchImpl = fetch,
  delay = ms => new Promise(resolve => setTimeout(resolve, ms)),
  releaseAssetId, releaseRoute,
} = {}) {
  let viaAssetApi = Boolean(releaseAssetId && releaseRoute?.preferApi);
  const attempts = 4;
  for (let attempt = 1; attempt <= attempts; attempt++) {
    let retryAfter = 0;
    const target = viaAssetApi ? `https://api.github.com/repos/${REPOSITORY}/releases/assets/${releaseAssetId}?download=${Date.now()}` : url;
    const headers = {};
    if (viaAssetApi || api) {
      if (new URL(target).origin !== 'https://api.github.com') throw Error('Invalid API origin');
      headers.Accept = viaAssetApi ? 'application/octet-stream' : 'application/vnd.github+json';
      if (process.env.GH_TOKEN) headers.Authorization = `Bearer ${process.env.GH_TOKEN}`;
    }
    try {
      const response = await fetchImpl(target, { headers, signal: AbortSignal.timeout(180000) });
      if (!response.ok) {
        await response.body?.cancel();
        const error = Error(`Download HTTP ${response.status}: ${new URL(target).pathname}`);
        error.retryable = [408, 429, 500, 502, 503, 504].includes(response.status);
        const value = response.headers.get('retry-after');
        retryAfter = value === null ? 0 : /^\d+$/.test(value)
          ? Number(value) * 1000 : Date.parse(value) - Date.now();
        throw error;
      }
      if (Number(response.headers.get('content-length')) > maximum) {
        await response.body?.cancel();
        throw Error('Oversized download');
      }
      const chunks = [];
      let size = 0;
      for await (const chunk of response.body) {
        size += chunk.length;
        if (size > maximum) throw Error('Oversized download stream');
        chunks.push(chunk);
      }
      if (releaseRoute && attempt > 1) releaseRoute.preferApi = viaAssetApi;
      return Buffer.concat(chunks);
    } catch (error) {
      const transient = error.retryable || error instanceof TypeError ||
        error.name === 'TimeoutError' || error.name === 'AbortError';
      if (!transient || attempt === attempts) throw error;
      if (releaseAssetId) viaAssetApi = !viaAssetApi;
      const waitMs = Math.min(30000, Math.max(1000 * 2 ** (attempt - 1), Number.isFinite(retryAfter) ? retryAfter : 0));
      console.warn(`Cache download retry ${attempt}/${attempts - 1}: ${new URL(url).pathname} wait=${waitMs}ms (${error.message})`);
      await delay(waitMs);
    }
  }
}

async function write(root, relativePath, bytes) {
  const destination = path.join(root, safePath(relativePath));
  await fs.mkdir(path.dirname(destination), { recursive: true });
  await fs.writeFile(destination, bytes);
}

export async function publishedGenerationReader(pointer, fetchBytes = download) {
  const generation = pointer?.release?.generation;
  const base = `${PAGES}/g/${generation}`;
  if (pointer?.schema !== 'notmeter-cache-generation-v1' || pointer.version !== 1 ||
      pointer.storage !== 'github-pages-artifact-v1' || !/^[0-9a-f]{16}$/.test(generation || '') ||
      !/^[0-9a-f]{40}$/.test(pointer.revision || '') || !/^notmeter-cache-[ab]$/.test(pointer.release?.tag || '') ||
      pointer.pagesRoot !== base) throw Error('Invalid published generation');
  const inventoryBytes = await fetchBytes(`${base}/${INVENTORY}`, 1024 * 1024);
  const entries = validateInventory(JSON.parse(inventoryBytes), generation);
  const byPath = new Map(entries.map(entry => [entry.path, entry]));
  return async (relativePath, maximum) => {
    safePath(relativePath);
    if (relativePath === INVENTORY) return inventoryBytes;
    if (relativePath === POINTER || relativePath === WEB_POINTER) return Buffer.from(JSON.stringify(pointer));
    const entry = byPath.get(relativePath);
    if (!entry || entry.size > maximum) throw Error(`Unverified published file: ${relativePath}`);
    const bytes = await fetchBytes(`${base}/${relativePath}`, entry.size);
    validateBytes(bytes, entry);
    return bytes;
  };
}

async function prepareGeneration(request, published, fetchBytes) {
  const { tag, generation } = request;
  if (!/^notmeter-cache-[ab]$/.test(tag) || !/^[0-9a-f]{12,64}$/.test(generation)) throw Error('Invalid release selection');
  let readAsset;
  if (published) {
    readAsset = await publishedGenerationReader(published, fetchBytes);
  } else {
    const release = JSON.parse(await fetchBytes(`https://api.github.com/repos/${REPOSITORY}/releases/tags/${tag}`, 4 * 1024 * 1024, true));
    const assets = [];
    for (let page = 1; page <= 11; page++) {
      const batch = JSON.parse(await fetchBytes(`https://api.github.com/repos/${REPOSITORY}/releases/${release.id}/assets?per_page=100&page=${page}`, 4 * 1024 * 1024, true));
      assets.push(...batch);
      if (batch.length < 100) break;
    }
    const byName = new Map(assets.map(asset => [asset.name, asset]));
    const releaseRoute = { preferApi: false };
    readAsset = async (relativePath, maximum) => {
      const asset = byName.get(assetName(generation, relativePath));
      if (!asset || asset.state !== 'uploaded' || !Number.isSafeInteger(asset.id) || asset.id <= 0 ||
          !Number.isSafeInteger(asset.size) || asset.size < 0 || asset.size > maximum || !/^sha256:[0-9a-f]{64}$/.test(asset.digest))
        throw Error(`Unverified release asset: ${relativePath}`);
      const url = `https://github.com/${REPOSITORY}/releases/download/${tag}/${encodeURIComponent(asset.name)}`;
      const bytes = await fetchBytes(url, asset.size, false, { releaseAssetId: asset.id, releaseRoute });
      validateBytes(bytes, { path: relativePath, size: asset.size, sha256: asset.digest.slice(7) });
      return bytes;
    };
  }
  const inventoryBytes = await readAsset(INVENTORY, 1024 * 1024);
  const entries = validateInventory(JSON.parse(inventoryBytes), generation);
  const pointerBytes = await readAsset(POINTER, 16384);
  const pointer = JSON.parse(pointerBytes);
  if (pointer.schema !== 'notmeter-cache-generation-v1' || pointer.version !== 1 ||
      pointer.storage !== 'github-pages-artifact-v1' || pointer.release?.generation !== generation ||
      pointer.release?.tag !== tag || pointer.revision !== request.revision ||
      !/^[0-9a-f]{40}$/.test(pointer.revision) ||
      pointer.pagesRoot !== `${PAGES}/g/${generation}`) throw Error('Invalid generation pointer');
  if (!(await readAsset(WEB_POINTER, 16384)).equals(pointerBytes)) throw Error('Cache pointers differ');
  return { generation, entries, inventoryBytes, pointerBytes, readAsset };
}

async function prepareDerivedGeneration(prepared) {
  const { entries, readAsset } = prepared;
  const preloaded = new Map(), derived = new Map();
  let main, customCp;
  for (const relative of ['data/notmeter-ranking.json.gz', 'data/notmeter-ranking-custom-cp.json.gz']) {
    const entry = entries.find(item => item.path === relative);
    if (!entry) continue;
    const bytes = await readAsset(entry.path, entry.size);
    validateBytes(bytes, entry);
    preloaded.set(relative, bytes);
    const value = JSON.parse(gunzipSync(bytes, { maxOutputLength: 1024 * 1024 * 1024 }));
    if (relative === 'data/notmeter-ranking.json.gz') main = value;
    else customCp = value;
  }
  const add = (relative, value) => {
    if (!entries.some(entry => entry.path === relative)) derived.set(relative, gzipSync(JSON.stringify(value), { level: 9 }));
  };
  if (main?.schema !== 'notmeter-web-ranking-v1' || !Number.isFinite(Date.parse(main.generatedAt))) throw Error('Invalid web cache');
  const externalCpEntry = entries.find(entry => entry.path === 'data/web-cp-manifest.json');
  if (externalCpEntry) {
    if (customCp || entries.some(entry => /^data\/notmeter-ranking-custom-cp/.test(entry.path))) throw Error('Mixed local and external web CP data');
    const bytes = await readAsset(externalCpEntry.path, externalCpEntry.size);
    validateBytes(bytes, externalCpEntry);
    preloaded.set(externalCpEntry.path, bytes);
    const cp = JSON.parse(bytes);
    if (cp.schema !== 'notmeter-web-cp-manifest-v1' || cp.version !== 1 ||
        cp.repository !== 'Not4You-Dev/NotMeter-Web-CP-Cache' || cp.generation !== prepared.generation ||
        cp.generatedAt !== main.generatedAt || !/^[a-f0-9]{40}$/.test(cp.revision || '') ||
        !Array.isArray(cp.files) || !cp.files.length || cp.files.length > 200) throw Error('Invalid external web CP generation');
    const paths = new Set();
    for (const file of cp.files) {
      if (!(file.path === 'data/web-cp-source.json' || /^data\/notmeter-ranking-custom-cp(?:-[a-z0-9_-]{1,64}-boss-[0-9]{1,3})?\.json\.gz$/.test(file.path) ||
            /^data\/custom-cp\/[a-z0-9_-]{1,64}\.json\.gz$/.test(file.path)) || paths.has(file.path) ||
          !Number.isSafeInteger(file.size) || file.size <= 0 || file.size > 64 * 1024 * 1024 || !/^[a-f0-9]{64}$/.test(file.sha256 || ''))
        throw Error('Invalid external web CP inventory');
      paths.add(file.path);
    }
    if (!paths.has('data/notmeter-ranking-custom-cp.json.gz') ||
        (main.dungeons || []).some(dungeon => !paths.has(`data/custom-cp/${dungeon.key}.json.gz`)))
      throw Error('Incomplete external web CP inventory');
  }
  add('data/notmeter-ranking-summary.json.gz', { ...main, classRankings: {} });
  add('data/notmeter-daily-users.json.gz', {
    schema: 'notmeter-daily-users-v1', version: 1, generatedAt: main.generatedAt,
    views: (main.views || []).filter(view => view.dungeonKey === '__notmeter_daily_active_users__'),
  });
  if (customCp) {
    if (customCp.schema !== 'notmeter-web-custom-cp-v4' || customCp.generatedAt !== main.generatedAt ||
        !Array.isArray(customCp.cpTiers) || !customCp.summaryBucketsByDungeon) throw Error('Invalid custom CP summary');
    for (const dungeonKey of new Set([...Object.keys(customCp.summaryBucketsByDungeon), ...(main.dungeons || []).map(item => item.key)])) {
      if (!/^[a-z0-9_-]{1,64}$/.test(dungeonKey)) throw Error('Invalid custom CP dungeon');
      add(`data/custom-cp/${dungeonKey}.json.gz`, { ...customCp,
        views: (customCp.views || []).filter(view => view.dungeonKey === dungeonKey),
        classRankings: customCp.classRankings?.[dungeonKey] ? { [dungeonKey]: customCp.classRankings[dungeonKey] } : {},
        summaryBucketsByDungeon: { [dungeonKey]: customCp.summaryBucketsByDungeon[dungeonKey] || [] },
      });
    }
  }
  for (const [dungeonKey, classRanking] of Object.entries(main.classRankings || {})) {
    if (!/^[a-z0-9_-]{1,64}$/.test(dungeonKey)) throw Error('Invalid dungeon key');
    if (entries.some(entry => entry.path === `data/classes/${dungeonKey}.json.gz`)) continue;
    add(`data/classes/${dungeonKey}.json.gz`, {
      schema: 'notmeter-web-class-ranking-v1', version: 1, generatedAt: main.generatedAt, dungeonKey, classRanking,
    });
  }
  for (const dungeonKey of new Set((main.views || []).map(view => view.dungeonKey))) {
    if (!/^[a-z0-9_-]{1,64}$/.test(dungeonKey)) throw Error('Invalid view dungeon key');
    if (entries.some(entry => entry.path === `data/views/${dungeonKey}.json.gz`)) continue;
    add(`data/views/${dungeonKey}.json.gz`, {
      schema: 'notmeter-web-view-ranking-v1', version: 1, generatedAt: main.generatedAt, dungeonKey,
      views: main.views.filter(view => view.dungeonKey === dungeonKey),
    });
  }
  let globalCombat;
  const combatReference = entries.find(entry => entry.path === GLOBAL_COMBAT_REFERENCE);
  if (combatReference) {
    if (combatReference.size > 4096) throw Error('Oversized Global combat reference');
    const bytes = await readAsset(combatReference.path, combatReference.size);
    validateBytes(bytes, combatReference);
    globalCombat = JSON.parse(bytes);
    validateGlobalCombatReference(globalCombat);
    preloaded.set(combatReference.path, bytes);
  }
  return { ...prepared, preloaded, derived, generatedAt: main.generatedAt, globalCombat };
}

export function validateGlobalCombatReference(globalCombat) {
  if (globalCombat.schema !== 'notmeter-global-combat-reference-v1' ||
      !['NotMeter-Global-Combat', 'NotMeter-Global-Combat-2'].includes(globalCombat.repository) || !/^[a-f0-9]{40}$/.test(globalCombat.revision) ||
      !Number.isSafeInteger(globalCombat.generatedAt) || globalCombat.generatedAt <= 0 ||
      globalCombat.path !== 'data/global-combat-manifest.json' || !/^[a-f0-9]{64}$/.test(globalCombat.sha256) ||
      !Number.isSafeInteger(globalCombat.size) || globalCombat.size <= 0 || globalCombat.size > 1048576)
    throw Error('Invalid Global combat reference');
}

export function validateGlobalCombatDescriptor(relative, bytes, reference) {
  if (!/^data\/global-ranking-details\/[a-f0-9]{2}\.json$/.test(relative)) return;
  if (!reference) {
    if (bytes.length <= 4096 && JSON.parse(bytes).external) throw Error('Missing Global combat reference');
    return;
  }
  if (bytes.length > 4096) throw Error('Inline Global combat body in split generation');
  const shard = JSON.parse(bytes), external = shard.external;
  if (shard.schema !== 'notmeter-global-ranking-details-v1' || shard.generatedAt !== reference.generatedAt ||
      !shard.details || Array.isArray(shard.details) || Object.keys(shard.details).length ||
      !external || external.repository !== reference.repository || external.revision !== reference.revision ||
      external.path !== relative + '.gz' || !Number.isSafeInteger(external.size) || external.size <= 0 ||
      external.size > 67108864 || !/^[a-f0-9]{64}$/.test(external.sha256))
    throw Error('Mixed or invalid Global combat descriptor');
}

async function assemble(root, prepared) {
  const { generation, entries, inventoryBytes, pointerBytes, readAsset, preloaded, derived, generatedAt } = prepared;
  const destination = path.join(root, 'g', generation);
  const pending = [...entries];
  await Promise.all(Array.from({ length: 4 }, async () => {
    while (pending.length) {
      const entry = pending.shift();
      const bytes = preloaded.get(entry.path) ?? await readAsset(entry.path, entry.size);
      validateBytes(bytes, entry);
      validateGlobalCombatDescriptor(entry.path, bytes, prepared.globalCombat);
      await write(destination, entry.path, bytes);
      preloaded.delete(entry.path);
    }
  }));
  for (const [relative, bytes] of derived) await write(destination, relative, bytes);
  derived.clear();
  await write(destination, INVENTORY, inventoryBytes);
  console.log(`Verified generation=${generation} files=${entries.length} generatedAt=${generatedAt}`);
  return pointerBytes;
}

async function treeSize(root, excluded = new Set(), prefix = '') {
  let bytes = 0;
  for (const entry of await fs.readdir(root, { withFileTypes: true })) {
    const target = path.join(root, entry.name);
    const relative = prefix + entry.name;
    if (entry.isSymbolicLink()) throw Error('Symbolic links are prohibited');
    if (excluded.has(relative)) continue;
    bytes += entry.isDirectory() ? await treeSize(target, excluded, relative + '/') : (await fs.stat(target)).size;
  }
  return bytes;
}

export function validateArtifactSize(bytes) {
  if (!Number.isSafeInteger(bytes) || bytes < 1) throw Error('Invalid Pages artifact size');
  if (bytes > MAX_PAGES_ARTIFACT_BYTES)
    throw Error(`Pages artifact exceeds GitHub Pages 1 GB limit: bytes=${bytes} limit=${MAX_PAGES_ARTIFACT_BYTES}`);
}

export function measureArtifactBudget(siteBytes, generations, rootMetadataBytes) {
  if (![siteBytes, rootMetadataBytes].every(value => Number.isSafeInteger(value) && value >= 0) ||
      generations.length < 1 || generations.length > 2 ||
      new Set(generations.map(item => item.generation)).size !== generations.length) throw Error('Invalid artifact budget input');
  const caches = generations.map(({ generation, entries, inventoryBytes }) => {
    validateInventory({ schema: 'notmeter-cache-inventory-v1', version: 1, generation, files: entries }, generation);
    return { generation, files: entries.length, bodyBytes: entries.reduce((sum, entry) => sum + entry.size, 0),
      inventoryBytes: inventoryBytes.length };
  });
  const minimumBytes = siteBytes + rootMetadataBytes + caches.reduce((sum, item) => sum + item.bodyBytes + item.inventoryBytes, 0);
  return { siteBytes, caches, rootMetadataBytes, minimumBytes, limitBytes: MAX_PAGES_ARTIFACT_BYTES,
    remainingBytesBeforeDerivedShards: MAX_PAGES_ARTIFACT_BYTES - minimumBytes };
}

export async function prepareArtifact(root, request, retained, { fetchBytes = download, report = console.log } = {}) {
  const generations = [];
  if (retained) generations.push(await prepareGeneration({ ...retained.release, revision: retained.revision }, retained, fetchBytes));
  const current = await prepareGeneration(request, null, fetchBytes);
  generations.push(current);
  const retentionBytes = Buffer.from(JSON.stringify({ current: JSON.parse(current.pointerBytes), previous: retained }));
  const siteBytes = await treeSize(root, new Set([POINTER, WEB_POINTER, RETENTION, '.nojekyll']));
  const budget = measureArtifactBudget(siteBytes, generations, 2 * current.pointerBytes.length + retentionBytes.length);
  report(`Pages artifact preflight: ${JSON.stringify(budget)}`);
  validateArtifactSize(budget.minimumBytes);
  if (budget.remainingBytesBeforeDerivedShards < MAX_PAGES_ARTIFACT_BYTES / 10)
    report(`Pages artifact capacity warning: remainingBytesBeforeDerivedShards=${budget.remainingBytesBeforeDerivedShards}`);
  const prepared = [];
  for (const generation of generations) prepared.push(await prepareDerivedGeneration(generation));
  const derivedBytes = prepared.reduce((sum, item) => sum + [...item.derived.values()].reduce((n, bytes) => n + bytes.length, 0), 0);
  const projectedBytes = budget.minimumBytes + derivedBytes;
  report(`Pages artifact exact preflight: ${JSON.stringify({ minimumBytes: budget.minimumBytes, derivedBytes,
    projectedBytes, remainingBytes: MAX_PAGES_ARTIFACT_BYTES - projectedBytes, limitBytes: MAX_PAGES_ARTIFACT_BYTES })}`);
  validateArtifactSize(projectedBytes);
  return { generations: prepared, current, retentionBytes, budget: { ...budget, derivedBytes, projectedBytes } };
}

const PORTRAITS = 'data/class-top10-portraits.json';
const PORTRAIT_TTL = 12 * 3600_000;
const games = { kr: 'aion2', tw: 'aion2_tw', ww: 'aion2global' };

export async function portraitCandidates(root, domestic, global) {
  for (const file of ['weekly-reset', 'global-ranking-catalog', 'field-boss-global-catalog', 'global-ranking',
    'class-top10-service', 'class-top10-design']) {
    await import(pathToFileURL(path.join(root, 'assets', file + '.js')).href);
  }
  const { scopedSnapshot } = globalThis.NotMeterClassTop10Design;
  const candidates = new Map();
  function add(boards, worldwide) {
    for (const board of boards || []) {
      for (const player of board.players || []) {
        if (![1, 2, 3].includes(player.rank) || player.nameHidden === true || (worldwide && player.nameHidden !== false) ||
            player.chapterNameTicket || (player.chapterNameStatus && player.chapterNameStatus !== 'public')) continue;
        const serverId = player.serverId;
        const raw = String(player.name || '').trim().normalize('NFC');
        const origin = String(player.serverRegion ?? player.R ?? player.region ?? '').trim();
        const tw = !/^(kr|korea)$/i.test(origin) && (/^(tw|taiwan)$/i.test(origin) || /^\[TW\]|[\u3400-\u4dbf\u4e00-\u9fff]/iu.test(raw));
        const region = worldwide ? 'ww' : tw ? 'tw' : 'kr';
        const globalRegion = worldwide ? player.globalRegion : '';
        const name = worldwide ? raw : raw.replace(/^\[TW\]\s*/i, '');
        const id = worldwide ? player.characterId || '' : '';
        if (!name || name.length > 64 || /[*＊]/u.test(name) || !Number.isSafeInteger(serverId) || serverId <= 0 ||
            (worldwide && !globalRegion)) continue;
        const key = digest(JSON.stringify([region, globalRegion, serverId, name, id]));
        candidates.set(key, { name, serverId, region, globalRegion, id });
      }
    }
  }
  if (domestic?.classOverall?.rankingBasis === 'all_cp_named_boss_top20_v1') {
    const local = scopedSnapshot(domestic.classOverall, 'KR/TW');
    add(local.weeklyJobs, false);
    add(local.jobs, false);
  }
  if (global?.nameVisibility === 'explicit_consent') {
    try {
      const data = globalThis.NotMeterGlobalRanking.validate(global);
      const snapshot = globalThis.NotMeterClassTop10.snapshot(data);
      for (const period of ['weekly', 'all']) add(scopedSnapshot(snapshot, 'Global', data, period)?.jobs, true);
    } catch { console.warn('Global TOP 10 portraits unavailable'); }
  }
  return candidates;
}

async function portraitKey({ name, serverId, region, globalRegion, id }, fetchJson) {
  const lang = { kr: 'ko', tw: 'zh', ww: 'en-US' }[region];
  const query = new URLSearchParams({ name, region, lang, ...(globalRegion && { globalRegion }), fast: '1' });
  const data = await fetchJson('https://notmeter.59-27-108-81.sslip.io/character/v1/search?' + query);
  const match = data.results.find(row => Number(row?.serverId) === serverId &&
    String(row.name || '').trim().normalize('NFC').toLowerCase() === name.toLowerCase() && (!id || row.characterId === id));
  if (!match?.profileImage || match.nameHidden === true) return '';
  const url = new URL(match.profileImage);
  const key = url.searchParams.get('charKey');
  if (url.origin !== 'https://profileimg.plaync.com' || url.username || url.password ||
      url.pathname !== '/game_profile_images/' + games[region] + '/images' ||
      Number(url.searchParams.get('gameServerKey')) !== serverId || !/^\d{1,24}$/.test(key)) return '';
  return key;
}

export async function portraitIndex(candidates, previous, fetchJson, interval = 500) {
  const index = {};
  const start = Date.now();
  let next = 0, failures = 0;
  for (const [key, candidate] of candidates) {
    const old = previous?.[key];
    if (Array.isArray(old) && typeof old[0] === 'string' && /^\d{1,24}$/.test(old[0]) &&
        Number.isSafeInteger(old[1]) && old[1] <= start && start - old[1] < PORTRAIT_TTL) {
      index[key] = [old[0], old[1]];
      continue;
    }
    if (failures >= 4 || Date.now() - start > 60_000) continue;
    if (next > Date.now()) await new Promise(resolve => setTimeout(resolve, next - Date.now()));
    next = Date.now() + interval;
    try {
      const charKey = await portraitKey(candidate, fetchJson);
      if (charKey) index[key] = [charKey, start];
      failures = 0;
    } catch { failures++; }
  }
  return index;
}

async function stagePortraitIndex(root, generation, remaining) {
  const data = path.join(root, 'g', generation, 'data');
  const read = async file => {
    try {
      const bytes = await fs.readFile(path.join(data, file));
      return JSON.parse(file.endsWith('.gz') ? gunzipSync(bytes, { maxOutputLength: 32 * 1024 * 1024 }) : bytes);
    } catch { return null; }
  };
  const candidates = await portraitCandidates(root, await read('notmeter-ranking-class-overall.json.gz'),
    await read('notmeter-global-ranking-regional-v2.json'));
  const fetchJson = async url => {
    const response = await fetch(url, { redirect: 'error', signal: AbortSignal.timeout(3500) });
    if (!response.ok) throw Error('Portrait lookup failed');
    return response.json();
  };
  const previous = await fetchJson('https://notmeter.com/' + PORTRAITS).catch(() => null);
  const index = await portraitIndex(candidates, previous, fetchJson);
  console.log('TOP 10 portraits ready: ' + Object.keys(index).length + '/' + candidates.size);
  const bytes = Buffer.from(JSON.stringify(index));
  if (bytes.length > remaining) return 0;
  await write(root, PORTRAITS, bytes);
  return bytes.length;
}

export async function assembleArtifact(root, request, retained, options = {}) {
  const { generations, current, retentionBytes, budget } = await prepareArtifact(root, request, retained, options);
  const report = options.report ?? console.log;
  for (const prepared of generations) await assemble(root, prepared);
  if (options.portraits) {
    const extra = await stagePortraitIndex(root, current.generation, MAX_PAGES_ARTIFACT_BYTES - budget.projectedBytes)
      .catch(() => { report('TOP 10 portraits unavailable, using live lookup'); return 0; });
    budget.derivedBytes += extra;
    budget.projectedBytes += extra;
  }
  await write(root, POINTER, current.pointerBytes);
  await write(root, WEB_POINTER, current.pointerBytes);
  await write(root, RETENTION, retentionBytes);
  await fs.writeFile(path.join(root, '.nojekyll'), '');
  const bytes = await treeSize(root);
  report(`Pages artifact size=${bytes} bytes budget=${MAX_PAGES_ARTIFACT_BYTES} bytes`);
  if (bytes !== budget.projectedBytes) throw Error(`Pages artifact size differs from verified budget: expected=${budget.projectedBytes} actual=${bytes}`);
  validateArtifactSize(bytes);
  return { ...budget, actualBytes: bytes, remainingBytes: MAX_PAGES_ARTIFACT_BYTES - bytes };
}

async function main() {
  if (process.env.GITHUB_REPOSITORY !== REPOSITORY) throw Error('Wrong publishing repository');
  const request = JSON.parse(await fs.readFile('.cache/deploy.json', 'utf8'));
  const root = path.resolve('_site');
  try { await fs.access(root); throw Error('Output directory already exists'); }
  catch (error) { if (error.code !== 'ENOENT') throw error; }
  await prepareSite(path.resolve('site'), root, process.env.GITHUB_SHA);
  // Stage before the artifact budget pass, so these bytes count against the existing 1 GB limit.
  await stageNicknameFallback(process.cwd(), root);
  let previous;
  const previousResponse = await fetch(`${PAGES}/${POINTER}?v=${Date.now()}`, { signal: AbortSignal.timeout(30000) });
  if (previousResponse.ok) previous = await previousResponse.json();
  else if (previousResponse.status !== 404) throw Error('Cannot verify previous public generation');
  let retention;
  const retainedResponse = await fetch(`${PAGES}/${RETENTION}?v=${Date.now()}`, { signal: AbortSignal.timeout(30000) });
  if (retainedResponse.ok) retention = await retainedResponse.json();
  else if (retainedResponse.status !== 404) throw Error('Cannot verify retained generation');
  else {
    try { retention = JSON.parse(await fs.readFile('.cache/retained-generation.json', 'utf8')); }
    catch (error) { if (error.code !== 'ENOENT') throw error; }
  }
  const retained = previousGeneration(request, previous, retention);
  const budget = await assembleArtifact(root, request, retained, { portraits: true });
  console.log(`Ready for atomic Pages deployment: ${budget.actualBytes} bytes`);
}

if (process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href) {
  main().catch(error => {
    if (error.message.startsWith('Pages artifact exceeds GitHub Pages 1 GB limit:'))
      console.error(`::error title=NOTMETER_CACHE_CAPACITY::${error.message}`);
    else console.error(error.message);
    process.exitCode = 1;
  });
}
