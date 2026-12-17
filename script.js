const numberFormat = new Intl.NumberFormat('ru-RU');

function showNumber(element, value) {
    element.textContent = (element.dataset.prefix || '') + numberFormat.format(value);
}

async function loadPlaycounts(counters) {
    // При открытии файла напрямую браузер может запретить fetch. Числа уже есть в HTML.
    if (window.location?.protocol === 'file:') return;

    try {
        const response = await fetch('/assets/data/playcounts.json', { cache: 'no-cache' });
        if (!response.ok) throw new Error('HTTP ' + response.status);

        const { tracks, updatedAt } = await response.json();
        const date = new Date(updatedAt);
        const counts = counters.map(counter => tracks?.[counter.dataset.spotifyTrackId]?.playcount);

        // Применяем весь набор сразу, чтобы не смешать данные за разные даты.
        if (!updatedAt || !Number.isFinite(date.getTime()) ||
            !counts.every(value => Number.isSafeInteger(value) && value >= 0)) return;

        counters.forEach((counter, index) => {
            counter.dataset.count = String(counts[index]);
        });
        const formattedDate = date.toLocaleString('ru-RU', { dateStyle: 'medium', timeStyle: 'short' });
        document.querySelector('#streams-updated').textContent = 'Обновлено: ' + formattedDate;
    } catch (error) {
        console.warn('Используем сохранённые значения Spotify.', error);
    }
}

function updateTotals(counters) {
    const total = counters.reduce((sum, counter) => sum + Number(counter.dataset.count), 0);
    document.querySelector('[data-stat="total-streams"]').dataset.count = String(total);
    document.querySelector('[data-stat="average-per-release"]').dataset.count =
        String(Math.round(total / counters.length));
}

function animateCounter(element) {
    const end = Number(element.dataset.count);
    const start = performance.now();
    const duration = 2000;

    function frame(now) {
        const progress = Math.max(0, Math.min((now - start) / duration, 1));
        showNumber(element, Math.floor(end * progress));
        if (progress < 1) requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
}

function showCounters(reduceMotion) {
    const elements = document.querySelectorAll('.count-up');
    if (reduceMotion || !window.IntersectionObserver) {
        elements.forEach(element => showNumber(element, Number(element.dataset.count)));
        return;
    }

    // Запускаем анимацию один раз, когда видно хотя бы половину счётчика.
    const observer = new IntersectionObserver(entries => {
        for (const entry of entries) {
            if (entry.intersectionRatio < 0.5) continue;
            observer.unobserve(entry.target);
            animateCounter(entry.target);
        }
    }, { threshold: 0.5 });
    elements.forEach(element => observer.observe(element));
}

function enableCardTilt() {
    for (const card of document.querySelectorAll('.artist-card')) {
        card.addEventListener('mousemove', event => {
            const rect = card.getBoundingClientRect();
            // Координаты относительно центра карточки дают наклон от −5° до +5°.
            const x = (event.clientX - rect.left) / rect.width - 0.5;
            const y = (event.clientY - rect.top) / rect.height - 0.5;
            card.style.transform = `perspective(1000px) rotateX(${-y * 10}deg) rotateY(${x * 10}deg) scale(1.02)`;
        });
        card.addEventListener('mouseleave', () => { card.style.transform = ''; });
    }
}

document.addEventListener('DOMContentLoaded', async () => {
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!reduceMotion && window.matchMedia('(hover: hover)').matches) enableCardTilt();

    const counters = Array.from(document.querySelectorAll('[data-spotify-track-id]'));
    await loadPlaycounts(counters);
    updateTotals(counters);
    showCounters(reduceMotion);
});
