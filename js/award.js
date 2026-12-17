const initialAccount = JSON.parse(document.querySelector('#account-bootstrap').textContent);

const award = document.querySelector('#award');
const badge = document.querySelector('#award-button');
const tip = document.querySelector('#award-tip');

function displayAward(best, personal) {
    const title = awardFor(best);
    if (!title) {
        award.hidden = true;
        delete award.dataset.score;
        tip.textContent = '';
        badge.removeAttribute('aria-label');
        toggleTip(false);
        return;
    }

    award.hidden = false;
    award.dataset.score = best;
    tip.textContent = title + ' · ' + best + '/10';
    const source = personal ? 'личный рекорд' : 'текущая игра';
    badge.setAttribute('aria-label', 'Достижение «' + title + '», ' + source + ', ' + best + ' из 10');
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

displayAward(initialAccount.bestScore, Boolean(initialAccount.user));
