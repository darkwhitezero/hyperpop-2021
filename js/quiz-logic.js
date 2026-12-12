const questionDuration = 15000;

function shuffle(items, random = Math.random) {
    // Фишер — Йетс. Выбираем случайный элемент из ещё не перемешанной части.
    // Работаем с копией, чтобы каждая попытка начиналась с одного и того же каталога.
    const copy = [...items];
    for (let i = copy.length - 1; i > 0; i--) {
        const j = Math.floor(random() * (i + 1));
        [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
}

function createQuestions(tracks) {
    const byPopularity = [...tracks].sort((a, b) => b.rank - a.rank);
    return shuffle(tracks).map(track => {
        const place = byPopularity.indexOf(track) + 1;
        const difficulty = place <= 3 ? 'Легко' : place <= 7 ? 'Средне' : 'Сложно';
        const otherTracks = tracks.filter(other => other !== track);
        const wrongAnswers = shuffle(otherTracks).slice(0, 3);
        return { track, difficulty, options: shuffle([track, ...wrongAnswers]) };
    });
}

function startRound(question, now) {
    return { question, deadline: now + questionDuration, result: null };
}

function submitAnswer(round, choice, now) {
    // Таймер и нажатие могут попасть в одну очередь событий. Засчитываем только первое.
    if (round.result) return null;
    const expired = now >= round.deadline;
    if (!expired && !round.question.options.includes(choice)) return null;

    round.result = {
        expired,
        correct: !expired && choice === round.question.track,
        choice: expired ? null : choice,
    };
    return round.result;
}
