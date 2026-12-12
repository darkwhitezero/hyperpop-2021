import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { runInNewContext } from 'node:vm';

const read = path => readFileSync(path, 'utf8');
const tracks = runInNewContext(read('js/quiz-data.js') + '\nquizTracks');

test('Десять разных треков, обложек и проверяемые значения популярности', () => {
    assert.equal(tracks.length, 10);
    assert.equal(new Set(tracks.map(track => track.title)).size, 10);
    assert.equal(new Set(tracks.map(track => track.cover)).size, 10);
    for (const track of tracks) {
        assert.ok(track.artists && existsSync('assets/covers/' + track.cover));
        assert.ok(Number.isInteger(track.rank) && track.rank > 0);
        assert.ok(read('assets/covers/SOURCES.md').includes('| ' + track.rank + ' |'));
    }
});
