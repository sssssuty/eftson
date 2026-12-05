import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { dirname, join, posix, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url));
const entry = 'src/main.js';
const file = (name) => readFile(join(root, name), 'utf8');
const mime = { svg: 'image/svg+xml', woff: 'font/woff', png: 'image/png' };
const imports = {};
const encode = (type, data) => 'data:' + type + ';base64,' + Buffer.from(data).toString('base64');
const moduleName = (name) => 'youlify-build/' + name;

async function collectModules(path) {
  const name = moduleName(path);
  if (Object.hasOwn(imports, name)) return;
  imports[name] = '';
  const dependencies = [];
  const source = (await file(path)).replace(/(\b(?:from|import)\s*)(['"])(\.[^'"]+)\2/g, (_match, prefix, quote, target) => {
    const dependency = posix.normalize(posix.join(posix.dirname(path), target));
    dependencies.push(dependency);
    return prefix + quote + moduleName(dependency) + quote;
  });
  imports[name] = encode('text/javascript', source);
  for (const dependency of dependencies) await collectModules(dependency);
}

async function inlineCss(path) {
  let stylesheet = await readFile(path, 'utf8');
  for (const match of stylesheet.matchAll(/^@import ['"]([^'"]+)['"];$/gm)) {
    const imported = await inlineCss(resolve(dirname(path), match[1]));
    stylesheet = stylesheet.replace(match[0], () => imported);
  }
  for (const match of stylesheet.matchAll(/url\(['"](\/(?:fonts|brand|icons|images)\/[^'"]+)['"]\)/g)) {
    const asset = match[1];
    const contents = await readFile(join(root, 'public', asset.slice(1)));
    const source = encode(mime[asset.split('.').at(-1)], contents);
    stylesheet = stylesheet.replace(match[0], () => 'url("' + source + '")');
  }
  return stylesheet;
}

const [source, css, favicon] = await Promise.all([
  file('index.html'), inlineCss(join(root, 'src/styles.css')), file('public/icons/diamond.svg'), collectModules(entry),
]);
const html = source.replace(/\s*<!-- source-only:start -->[\s\S]*?<!-- source-only:end -->/g, '')
  .replace('href="/icons/diamond.svg"', 'href="' + encode(mime.svg, favicon) + '"')
  .replace('<!-- standalone:head -->', () => '<style>\n' + css + '</style>\n    <script type="importmap">' + JSON.stringify({ imports }) + '</script>')
  .replace('<!-- standalone:body -->', () => '<script type="module">import ' + JSON.stringify(moduleName(entry)) + ';</script>');
const standalone = 'Youlify Build.html';
const output = join(root, 'dist');
const api = process.env.YOULIFY_PLAYGROUND_API_URL;
let publishedHtml = html;
if (api) {
  const endpoint = new URL(api);
  const isLocalPreview = endpoint.protocol === 'http:' && ['127.0.0.1', 'localhost'].includes(endpoint.hostname);
  if ((!isLocalPreview && endpoint.protocol !== 'https:') || endpoint.username || endpoint.password
    || endpoint.pathname !== '/api/playground' || endpoint.search || endpoint.hash) {
    throw new Error('YOULIFY_PLAYGROUND_API_URL must point to the HTTPS /api/playground endpoint.');
  }
  publishedHtml = html.replace('</head>', () => `  <meta name="youlify-playground-api" content="${endpoint.href}">\n  </head>`);
}
await mkdir(output, { recursive: true });
await Promise.all([
  writeFile(join(root, standalone), html),
  writeFile(join(output, 'index.html'), publishedHtml),
  writeFile(join(output, standalone), html),
]);
console.log('Created ' + standalone + ' (' + Math.round(Buffer.byteLength(html) / 1024) + ' KB).');
