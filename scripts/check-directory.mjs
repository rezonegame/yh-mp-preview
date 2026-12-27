import { readFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';

const base = 'https://community.obsidian.md';
const repo = 'rezonegame/yh-mp-preview';

export function directoryStatus(manifest, entries, html) {
  if (!Array.isArray(entries)) throw new Error('Unexpected directory response');
  const entry = entries.find(item => item.id === manifest.id);
  if (entry && entry.repo !== repo) throw new Error('Unexpected repository for plugin ID');
  const version = html.match(/>\s*Current version\s*<\/div>\s*<div\b[^>]*>\s*(\d+\.\d+\.\d+)\s*<\/div>/i)?.[1];
  if (!version) throw new Error('Cannot read the public Current version field');
  return { listed: Boolean(entry), version, synced: Boolean(entry) && version === manifest.version };
}

async function request(path) {
  const response = await fetch(base + path, {
    headers: { 'Cache-Control': 'no-cache' }, signal: AbortSignal.timeout(20000),
  });
  if (!response.ok) throw new Error(path + ': HTTP ' + response.status);
  return response;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const manifest = JSON.parse(readFileSync(new URL('../manifest.json', import.meta.url), 'utf8'));
  const [entries, html] = await Promise.all([
    request('/assets/community-plugins.json').then(res => res.json()),
    request('/plugins/' + encodeURIComponent(manifest.id)).then(res => res.text()),
  ]);
  const status = directoryStatus(manifest, entries, html);
  console.log(JSON.stringify({ id: manifest.id, expected: manifest.version, ...status }));
  if (!status.synced) {
    console.warn('::warning::Directory listing or version not confirmed. Recheck after indexing and inspect the official review.');
    if (!process.argv.includes('--allow-pending')) process.exitCode = 1;
  }
}
