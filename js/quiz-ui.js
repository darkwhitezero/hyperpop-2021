const quiz = document.querySelector('#quiz');
const intro = quiz.querySelector('.quiz-intro');
const board = quiz.querySelector('.quiz-board');
const startButton = quiz.querySelector('#quiz-start');
const shareButton = quiz.querySelector('#quiz-share');
const shareStatus = quiz.querySelector('#share-status');
const saveCard = quiz.querySelector('#save-card');
const nextButton = quiz.querySelector('#quiz-next');
const answers = quiz.querySelector('.answers');
const cover = quiz.querySelector('.mystery-cover');
const feedback = quiz.querySelector('#feedback');
const countdown = quiz.querySelector('#countdown');
const timerBar = quiz.querySelector('progress');
const summary = quiz.querySelector('#quiz-summary');
const loadedCovers = new Map();

let questions;
let round;
let questionIndex;
let score;
let resultRecord;
let timer;

const record = createRecord({
    // Само обращение к window.localStorage тоже может вызвать исключение.
    getItem: key => window.localStorage.getItem(key),
    setItem: (key, value) => window.localStorage.setItem(key, value),
});
const award = document.querySelector('#award');
const badge = document.querySelector('#award-button');
const tip = document.querySelector('#award-tip');

function displayAward(best) {
    if (!awardFor(best)) return;
    award.hidden = false;
    award.dataset.score = best;
    tip.textContent = awardFor(best) + ' · ' + best + '/10';
    badge.setAttribute('aria-label', 'Достижение «' + awardFor(best) + '», рекорд ' + best + ' из 10');
}

function toggleTip(visible) {
    tip.hidden = !visible;
    badge.setAttribute('aria-expanded', String(visible));
}

award.addEventListener('mouseenter', () => toggleTip(true));
award.addEventListener('mouseleave', () => toggleTip(false));
badge.addEventListener('focus', () => toggleTip(true));
badge.addEventListener('blur', () => toggleTip(false));
badge.addEventListener('click', () => toggleTip(true));
document.addEventListener('keydown', event => {
    if (event.key === 'Escape') toggleTip(false);
});
document.addEventListener('pointerdown', event => {
    if (!award.contains(event.target)) toggleTip(false);
});
displayAward(record.readBest());

async function loadCover(track) {
    if (loadedCovers.has(track)) return;
    const image = new Image();
    image.src = 'assets/covers/' + track.cover;
    await image.decode();
    loadedCovers.set(track, image);
}

async function downloadResult() {
    if (shareButton.disabled || shareButton.hidden) return;
    shareButton.disabled = true;
    startButton.disabled = true;
    try {
        // Для повторной загрузки той же попытки используем уже готовую картинку.
        if (saveCard.hidden) {
            shareStatus.textContent = 'Готовлю карточку…';
            const png = await createResultCard(describeResult(score, questions.length));
            saveCard.href = URL.createObjectURL(png);
            saveCard.hidden = false;
        }
        shareStatus.textContent = '';
        const link = document.createElement('a');
        link.href = saveCard.href;
        link.download = `hyperpop-2021-result-${score}-of-${questions.length}.png`;
        if ('download' in link) link.click();
    } catch {
        shareStatus.textContent = 'Не удалось скачать карточку. Попробуй ещё раз.';
    } finally {
        shareButton.disabled = false;
        startButton.disabled = false;
    }
}

async function startQuiz() {
    shareButton.hidden = true;
    shareStatus.textContent = '';
    if (!saveCard.hidden) {
        URL.revokeObjectURL(saveCard.href);
        saveCard.removeAttribute('href');
        saveCard.hidden = true;
    }
    startButton.disabled = true;
    startButton.textContent = 'Загрузка…';
    try {
        // Предзагрузка начинается только по запросу игрока и не отнимает время у вопроса.
        await Promise.all(quizTracks.map(loadCover));
    } catch {
        summary.textContent = 'Не удалось загрузить обложки. Проверьте соединение и попробуйте ещё раз.';
        startButton.textContent = 'Повторить';
        startButton.disabled = false;
        return;
    }

    questions = createQuestions(quizTracks);
    questionIndex = 0;
    score = 0;
    startButton.disabled = false;
    intro.hidden = true;
    board.hidden = false;
    showQuestion();
}

function showQuestion() {
    const question = questions[questionIndex];
    quiz.querySelector('#question-number').textContent = `Вопрос ${questionIndex + 1} / ${questions.length}`;
    const difficulty = quiz.querySelector('#difficulty');
    difficulty.textContent = question.difficulty;
    difficulty.dataset.level = question.difficulty;
    quiz.querySelector('#score').textContent = 'Верно · ' + score;
    feedback.textContent = '';
    nextButton.hidden = true;
    cover.classList.remove('revealed');
    cover.style.setProperty('--remaining', '1');
    const image = loadedCovers.get(question.track);
    image.alt = 'Размытая обложка трека';
    image.draggable = false;
    cover.replaceChildren(image);

    answers.replaceChildren();
    question.options.forEach((track, index) => {
        const button = document.createElement('button');
        button.type = 'button';
        button.textContent = track.title;
        button.dataset.number = '0' + (index + 1);
        button.addEventListener('click', () => finishRound(track));
        answers.append(button);
    });

    quiz.scrollIntoView({ block: 'start', behavior: 'instant' });
    answers.firstElementChild.focus({ preventScroll: true });
    round = startRound(question, performance.now());
    updateTimer();
    timer = setInterval(updateTimer, 100);
}

function updateTimer() {
    // Интервал только обновляет экран. В фоновой вкладке браузер вызывает его реже.
    const remaining = Math.max(0, round.deadline - performance.now());
    countdown.textContent = Math.ceil(remaining / 1000) + ' сек.';
    timerBar.value = remaining;
    // Одна шкала времени управляет и полосой, и подсказкой на обложке.
    cover.style.setProperty('--remaining', remainingFraction(remaining));
    if (remaining === 0) finishRound(null);
}

function finishRound(choice) {
    const result = submitAnswer(round, choice, performance.now());
    if (!result) return;

    clearInterval(timer);
    if (result.correct) score++;
    if (result.expired) {
        countdown.textContent = '0 сек.';
        timerBar.value = 0;
    }

    const { track, options } = round.question;
    cover.classList.add('revealed');
    cover.firstElementChild.alt = track.artists + ' — ' + track.title;
    Array.from(answers.children).forEach((button, index) => {
        button.disabled = true;
        if (options[index] === track) button.classList.add('correct');
        if (options[index] === result.choice && !result.correct) button.classList.add('incorrect');
    });

    const verdict = result.expired ? 'Время вышло.' : result.correct ? 'Верно!' : 'Мимо.';
    feedback.textContent = verdict + ' ' + track.artists + ' — ' + track.title;
    quiz.querySelector('#score').textContent = 'Верно · ' + score;
    const isLast = questionIndex === questions.length - 1;
    // Награда уже заработана, даже если игрок закроет страницу до нажатия «Итоги».
    if (isLast) {
        resultRecord = record.save(score);
        displayAward(resultRecord.best);
    }
    nextButton.textContent = isLast ? 'Итоги' : 'Следующий трек';
    nextButton.hidden = false;
    nextButton.focus({ preventScroll: true });
}

function showResults() {
    board.hidden = true;
    intro.hidden = false;
    quiz.querySelector('#quiz-heading').textContent = `Угадано ${score} из ${questions.length}`;
    const { best, persistent } = resultRecord;
    const result = describeResult(score, questions.length);
    const lines = ['Твоё звание — «' + result.title + '».'];
    if (!awardFor(score)) lines.push('Для звезды нужно 7 верных ответов.');
    if (best) lines.push('Личный рекорд — ' + best + '/10.');
    if (best && !persistent) lines.push('Постоянное хранилище недоступно. Рекорд сохранится до перезагрузки.');
    summary.textContent = lines.join(' ');
    shareButton.hidden = false;
    startButton.textContent = 'Сыграть ещё раз';
    startButton.focus({ preventScroll: true });
    quiz.scrollIntoView({ block: 'start', behavior: 'instant' });
}

shareButton.addEventListener('click', downloadResult);
startButton.addEventListener('click', startQuiz);
nextButton.addEventListener('click', () => {
    questionIndex++;
    if (questionIndex === questions.length) showResults();
    else showQuestion();
});
