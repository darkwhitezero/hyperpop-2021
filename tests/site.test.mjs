import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { runInNewContext } from 'node:vm';

const read = path => readFileSync(path, 'utf8');
const html = read('templates/index.html');
const config = JSON.parse(read('scripts/tracks-config.json'));
const published = JSON.parse(read('assets/data/playcounts.json'));

test('Шесть карточек и все локальные ресурсы доступны', () => {
    assert.equal(html.match(/class="artist-card glass"/g).length, 6);
    for (const [, path] of html.matchAll(/src="([^"]+)"/g)) {
        const localPath = path.replace(/^\//, '');
        assert.ok(existsSync(localPath), localPath);
    }
    for (const anchor of ['about', 'history', 'artists', 'quiz', 'stats']) {
        assert.ok(html.includes('id="' + anchor + '"'));
    }
});

test('Четыре площадки в каждой карточке, ссылка Spotify совпадает со счётчиком', () => {
    const cards = html.split('<div class="artist-card glass">').slice(1);
    cards.forEach(card => {
        const panel = card.split('<div class="info">')[0];
        const id = card.match(/data-spotify-track-id="(.*?)"/)[1];
        assert.ok(panel.includes('https://open.spotify.com/track/' + id + '"'));
        for (const service of ['spotify', 'vk', 'yandex', 'youtube']) {
            const buttons = panel.split('class="platform ' + service + '"');
            assert.equal(buttons.length, 2);
            assert.match(buttons[1].split('>')[0], /href="https:/);
        }
    });
});

test('Каждому треку из конфигурации соответствует счётчик Spotify', () => {
    assert.equal(new Set(config.map(item => item.trackId)).size, 6);
    for (const { trackId } of config) {
        const { playcount } = published.tracks[trackId];
        assert.ok(Number.isSafeInteger(playcount) && playcount >= 0);
        assert.ok(html.includes('data-spotify-track-id="' + trackId + '"'));
    }
});

// Проверяем скрипт с подменённым DOM и локальными данными без обращения к Spotify.
async function renderCounters(data) {
    const counters = config.map(({ trackId }, index) => ({
        dataset: { spotifyTrackId: trackId, count: String(index + 1) },
    }));
    const total = { dataset: { count: '21' } };
    const average = { dataset: { count: '4' } };
    const date = { textContent: '' };
    let ready;
    const document = {
        addEventListener(event, callback) { if (event === 'DOMContentLoaded') ready = callback; },
        querySelectorAll(selector) {
            if (selector === '.count-up') return [...counters, total, average];
            return selector.includes('spotify') ? counters : [];
        },
        querySelector(selector) {
            if (selector.includes('total-streams')) return total;
            if (selector.includes('average-per-release')) return average;
            if (selector === '#streams-updated') return date;
            return null;
        },
    };
    const fetch = async () => ({ ok: Boolean(data), json: async () => data });
    runInNewContext(read('script.js'), { document, window: { matchMedia: () => ({ matches: true }) }, fetch });
    await ready();
    return { counts: counters.map(el => Number(el.dataset.count)), total: Number(total.dataset.count),
        average: Number(average.dataset.count), date: date.textContent };
}

test('Сумма, среднее и дата берутся из опубликованных данных', async () => {
    const view = await renderCounters(published);
    const counts = config.map(({ trackId }) => published.tracks[trackId].playcount);
    const total = counts.reduce((sum, count) => sum + count, 0);
    assert.deepEqual(view.counts, counts);
    assert.equal(view.total, total);
    assert.equal(view.average, Math.round(total / counts.length));
    assert.match(view.date, /Обновлено/);
});

test('При недоступности JSON остаются исходные числа', async () => {
    assert.deepEqual(await renderCounters(null), {
        counts: [1, 2, 3, 4, 5, 6], total: 21, average: 4, date: '',
    });
});

test('Частичный ответ не подменяет отдельные значения и дату', async () => {
    const data = structuredClone(published);
    delete data.tracks[config[0].trackId];
    assert.deepEqual(await renderCounters(data), await renderCounters(null));
});
