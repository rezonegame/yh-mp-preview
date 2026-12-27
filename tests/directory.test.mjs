import test from 'node:test';
import assert from 'node:assert/strict';
import { directoryStatus } from '../scripts/check-directory.mjs';

const manifest = { id: 'yh-mp-preview', version: '3.22.1' };
const entries = [{ id: manifest.id, repo: 'rezonegame/yh-mp-preview' }];
const page = version => '<p>README 3.22.1</p><div>Current version</div><div class="">' + version + '</div>';

test('directory requires both correct repository and live listing version', () => {
  assert.equal(directoryStatus(manifest, entries, page('3.22.1')).synced, true);
  assert.equal(directoryStatus(manifest, entries, page('3.22.0')).synced, false);
  assert.equal(directoryStatus(manifest, [], page('3.22.1')).synced, false);
  assert.throws(() => directoryStatus(manifest, [{ ...entries[0], repo: 'other' }], page('3.22.1')));
  assert.throws(() => directoryStatus(manifest, entries, '<p>Current version 3.22.1</p>'));
});
