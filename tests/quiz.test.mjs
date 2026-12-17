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
    assert.equal(new Set(tracks.map(track => track.deezerId)).size, 10);
    for (const track of tracks) {
        assert.ok(track.artists && existsSync('assets/covers/' + track.cover));
        assert.ok(Number.isInteger(track.rank) && track.rank > 0);
        assert.ok(Number.isSafeInteger(track.deezerId) && track.deezerId > 0);
    }
});

test('Звание и число ошибок относятся к текущей попытке', () => {
    const describe = runInNewContext(read('js/quiz-logic.js') + '\ndescribeResult');
    const titles = ['Новичок', 'На разогреве', 'В теме', 'На волне', 'Старожил сцены', 'Легенда 2021'];
    for (let score = 0; score <= 10; score++) {
        const result = describe(score, 10);
        assert.equal(result.title, titles[score < 4 ? 0 : score < 7 ? 1 : score - 5]);
        assert.equal(result.score, score);
        assert.equal(result.missed, 10 - score);
        assert.equal(Boolean(awardFor(score)), score >= 7);
    }
});

test('Размытие пропорционально времени и не выходит за пределы шкалы', () => {
    const fraction = runInNewContext(read('js/quiz-logic.js') + '\nremainingFraction');
    for (const ms of [15000, 10000, 7500, 5000, 2000, 0]) {
        assert.equal(fraction(ms), ms / 15000);
    }
    assert.equal(fraction(-20), 0);
    assert.equal(fraction(16000), 1);
});

const awardFor = runInNewContext(read('js/quiz-logic.js') + '\nawardFor');

test('Звёзды соответствуют баллам 7–10, старое хранилище квиза не используется', () => {
    const names = ['В теме', 'На волне', 'Старожил сцены', 'Легенда 2021'];
    for (const [index, name] of names.entries()) assert.equal(awardFor(index + 7), name);
    for (const invalid of [-1, 0, 6, 7.5, '8', 11, null]) assert.equal(awardFor(invalid), null);
    for (const file of ['js/quiz-logic.js', 'js/quiz-ui.js', 'js/account.js']) {
        assert.doesNotMatch(read(file), /localStorage|sessionStorage|hyperpop2021\.quiz\.best/);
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
