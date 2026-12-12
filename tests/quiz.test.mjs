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

const { shuffle, createQuestions, startRound, submitAnswer } =
    runInNewContext(read('js/quiz-logic.js') + '\n({shuffle, createQuestions, startRound, submitAnswer})');

test('Перемешивание не меняет исходный каталог', () => {
    const originals = [1, 2, 3];
    assert.deepEqual([...shuffle(originals, () => 0)], [2, 3, 1]);
    assert.deepEqual(originals, [1, 2, 3]);
});

test('Каждая попытка содержит все обложки, по четыре варианта и один верный ответ', () => {
    for (let i = 0; i < 50; i++) {
        const questions = createQuestions(tracks);
        assert.equal(questions.length, 10);
        assert.equal(new Set(questions.map(q => q.track)).size, 10);
        for (const { options, track } of questions) {
            assert.equal(options.length, 4);
            assert.equal(new Set(options).size, 4);
            assert.ok(options.includes(track));
        }
        const sorted = questions.sort((a, b) => b.track.rank - a.track.rank);
        assert.equal(sorted.map(q => q.difficulty).join(' '),
            'Легко Легко Легко Средне Средне Средне Средне Сложно Сложно Сложно');
    }
});

test('Граница 15 секунд и повторный ответ', () => {
    const question = createQuestions(tracks)[0];
    const round = startRound(question, 100);
    assert.ok(submitAnswer(round, question.track, 15099).correct);
    assert.equal(submitAnswer(round, question.track, 15100), null);
    for (const delay of [15000, 30000]) {
        const expired = startRound(question, 100);
        const result = submitAnswer(expired, question.track, delay + 100);
        assert.ok(result.expired && !result.correct);
        assert.equal(submitAnswer(expired, null, delay + 101), null);
    }
    const wrong = question.options.find(track => track !== question.track);
    assert.equal(submitAnswer(startRound(question, 0), wrong, 50).correct, false);
});
