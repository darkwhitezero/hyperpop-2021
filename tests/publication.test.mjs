import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { runInNewContext } from 'node:vm';

const read = path => readFileSync(path, 'utf8');
const html = read('index.html');
const site = 'https://darkwhitezero.github.io/hyperpop-2021/';

function checkPng(path, width, height) {
    // Первые байты PNG содержат сигнатуру и заголовок IHDR с размерами.
    const bytes = readFileSync(path);
    assert.equal(bytes.toString('hex', 0, 8), '89504e470d0a1a0a');
    assert.equal(bytes.readUInt32BE(16), width);
    assert.equal(bytes.readUInt32BE(20), height);
}

test('Превью, основной адрес и навигация соответствуют странице', () => {
    assert.equal(html.match(/<h1\b/g).length, 1);
    assert.ok(html.includes('rel="canonical" href="' + site + '"'));
    const title = html.match(/<title>(.+)<\/title>/)[1];
    const description = html.match(/name="description" content="(.+?)"/)[1];
    for (const prefix of ['og', 'twitter']) {
        for (const [field, value] of Object.entries({ title, description, url: site, image: site + 'assets/social.png' })) {
            assert.ok(html.includes(`"${prefix}:${field}" content="${value}"`), field);
        }
    }
    checkPng('assets/social.png', 1200, 630);
    for (const [, id] of html.matchAll(/href="#([^"]+)"/g)) {
        assert.ok(html.includes('id="' + id + '"'), id);
    }
    assert.match(html, /href="https:\/\/github.com\/darkwhitezero\/hyperpop-2021" target="_blank"/);
    assert.equal(html.match(/Прослушивания в Spotify/g).length, 5);
    assert.doesNotMatch(html, /стримы Spotify|мы выбрали/i);
});

test('Оба README содержат источники рейтинга и ссылки на доступные файлы', () => {
    const tracks = runInNewContext(read('js/quiz-data.js') + '\nquizTracks');
    for (const filename of ['README.md', 'README.ru.md']) {
        const text = read(filename);
        assert.ok(text.includes(site + '#quiz'));
        for (const track of tracks) {
            assert.ok(text.includes(`[${track.rank}](https://api.deezer.com/track/${track.deezerId})`), track.title);
        }
        for (const [, path] of text.matchAll(/(?:\]\(|(?:href|src)=")([^")]+)[")]/g)) {
            if (/^https?:/.test(path)) continue;
            assert.ok(existsSync(path), path);
            if (path.endsWith('.md')) assert.ok(['README.md', 'README.ru.md'].includes(path));
        }
    }
    for (const score of [9, 10]) checkPng('assets/readme/result-' + score + '.png', 1080, 600);
});

test('Экспорт рисует звание и счёт текущей игры даже без веб-шрифтов', async () => {
    const labels = [];
    const gradient = { addColorStop() {} };
    const context = {
        createLinearGradient: () => gradient,
        createRadialGradient: () => gradient,
        createConicGradient: () => gradient,
        fillText(text) { labels.push(text); },
        fillRect() {}, save() {}, restore() {}, translate() {}, beginPath() {}, arc() {}, stroke() {}, fill() {},
    };
    const canvas = {
        getContext: () => context,
        toBlob(callback, type) { callback(new Blob([], { type })); },
    };
    const document = { createElement: () => canvas };
    const { describeResult, createResultCard } = runInNewContext(
        read('js/quiz-logic.js') + '\n' + read('js/result-card.js') + '\n({ describeResult, createResultCard })',
        { document }
    );
    for (const score of [10, 0, 6, 7, 8, 9]) {
        labels.length = 0;
        const result = describeResult(score, 10);
        const png = await createResultCard(result);
        assert.equal(png.type, 'image/png');
        assert.equal(canvas.width, 1080);
        assert.equal(canvas.height, 600);
        assert.ok(labels.includes(result.title.toUpperCase()));
        assert.ok(labels.includes(score + '/10'));
        assert.ok(labels.includes(String(score).padStart(2, '0') + '  Угадано'));
        assert.ok(labels.includes(String(10 - score).padStart(2, '0') + '  Не угадано'));
    }
    canvas.toBlob = callback => callback(null);
    await assert.rejects(createResultCard(describeResult(9, 10)), /PNG/);
});
