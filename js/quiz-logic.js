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

const awardNames = {
    7: 'В теме',
    8: 'На волне',
    9: 'Старожил сцены',
    10: 'Легенда 2021',
};

function awardFor(score) {
    return Number.isInteger(score) ? awardNames[score] || null : null;
}

// Звание описывает одну попытку. Звезду и личный рекорд по-прежнему выдаём с семи.
function describeResult(score, total) {
    const title = awardFor(score) || (score < 4 ? 'Новичок' : 'На разогреве');
    return { title, score, total, missed: total - score };
}

function createRecord(storage) {
    const key = 'hyperpop2021.quiz.best.v1';
    let best = 0;
    let persistent = true;

    function readBest() {
        try {
            const saved = Number(storage.getItem(key));
            if (awardFor(saved)) best = Math.max(best, saved);
        } catch {
            // В приватном режиме доступ к хранилищу может быть заблокирован.
            persistent = false;
        }
        return best;
    }

    function save(score) {
        readBest();
        if (awardFor(score) && score > best) {
            best = score;
            try {
                storage.setItem(key, String(best));
            } catch {
                persistent = false;
            }
        }
        return { best, persistent };
    }

    return { readBest, save };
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

function remainingFraction(remaining) {
    return Math.max(0, Math.min(1, remaining / questionDuration));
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
