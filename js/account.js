const quizAccount = (() => {
    const section = document.querySelector('#account');
    const form = section.querySelector('#account-form');
    const login = form.elements.login;
    const password = form.elements.password;
    const submit = form.querySelector('#account-submit');
    const mode = form.querySelector('#account-switch');
    const profile = section.querySelector('#account-profile');
    const logout = profile.querySelector('#account-logout');
    const accountName = profile.querySelector('#account-name');
    const list = profile.querySelector('#attempts-list');
    const empty = profile.querySelector('#attempts-empty');
    const retry = profile.querySelector('#attempts-retry');
    const template = section.querySelector('#attempt-template');
    const status = section.querySelector('#account-status');
    const confirmation = section.querySelector('#attempt-confirm');
    const confirmTitle = confirmation.querySelector('#confirm-title');
    const confirmAction = confirmation.querySelector('#confirm-action');
    const save = document.querySelector('#quiz-save');
    const accountLink = document.querySelector('#quiz-account-link');
    const saveStatus = document.querySelector('#quiz-save-status');
    const formatDate = new Intl.DateTimeFormat('ru-RU', { dateStyle: 'medium', timeStyle: 'short' });
    const attemptsUrl = '/api/attempts';

    let session = { user: null, bestScore: null };
    let registering = false;
    let busy = false;
    let playing = false;
    let game = null;
    let resultVisible = false;

    function announce(target, message, error = false) {
        target.textContent = message;
        target.toggleAttribute('data-error', error);
    }

    function setFormMode(register) {
        registering = register;
        submit.textContent = register ? 'Зарегистрироваться' : 'Войти';
        mode.textContent = register ? 'У меня есть аккаунт' : 'Создать аккаунт';
        password.autocomplete = register ? 'new-password' : 'current-password';
        password.value = '';
    }

    function renderSave() {
        save.hidden = !(session.user && resultVisible && game);
        save.disabled = busy || Boolean(game?.saved);
        save.textContent = game?.saved ? 'Попытка сохранена' : 'Сохранить попытку';
        accountLink.hidden = !(resultVisible && game && (!session.user || game.saved));
        accountLink.textContent = session.user ? 'Мои попытки' : 'Войти и сохранить';
    }

    function renderStar() {
        displayAward(session.user ? session.bestScore : game?.score, Boolean(session.user));
    }

    function renderSession() {
        const signedIn = Boolean(session.user);
        form.hidden = signedIn;
        profile.hidden = !signedIn;
        accountName.textContent = session.user?.login ?? '';
        if (!signedIn) {
            list.replaceChildren();
            empty.hidden = true;
            retry.hidden = true;
        }
        renderStar();
        renderSave();
    }

    function setBusy(value) {
        busy = value;
        section.setAttribute('aria-busy', String(value));
        for (const control of section.querySelectorAll('button, input, textarea')) {
            if (!confirmation.contains(control)) control.disabled = value;
        }
        renderSave();
    }

    async function request(url, method = 'GET', body) {
        const headers = { Accept: 'application/json' };
        if (method !== 'GET') headers['X-CSRF-Token'] = session.csrfToken;
        if (body !== undefined) headers['Content-Type'] = 'application/json';
        const response = await fetch(url, { method, headers, body: JSON.stringify(body), signal: AbortSignal.timeout(12000) });
        const result = await response.json();
        if (!response.ok) {
            if (response.status === 401 && session.user) {
                session = { user: null, bestScore: null };
                playing = false;
                game = null;
                renderSession();
                throw new Error('Сеанс завершён. Обновите страницу для повторного входа.');
            }
            throw new Error(result.error);
        }
        return result;
    }

    async function perform(target, pending, action) {
        if (busy) return false;
        setBusy(true);
        announce(target, pending);
        try {
            await action();
            return true;
        } catch (error) {
            const message = error instanceof TypeError || error instanceof SyntaxError || error.name === 'TimeoutError'
                ? 'Сервер не ответил. Попробуйте ещё раз.'
                : error.message;
            announce(target, message || 'Операцию не удалось выполнить.', true);
            return false;
        } finally {
            setBusy(false);
        }
    }

    function confirmChange(title, label) {
        confirmTitle.textContent = title;
        confirmAction.textContent = label;
        confirmation.returnValue = 'cancel';
        confirmation.showModal();
        return new Promise(resolve => {
            confirmation.addEventListener('close', () => resolve(confirmation.returnValue === 'confirm'), { once: true });
        });
    }

    function renderAttempt(attempt) {
        const row = template.content.firstElementChild.cloneNode(true);
        row.dataset.attemptId = attempt.id;
        row.querySelector('.attempt-score').textContent = attempt.score + ' / 10';
        const date = row.querySelector('time');
        date.dateTime = attempt.createdAt;
        date.textContent = formatDate.format(new Date(attempt.createdAt));
        row.querySelector('.attempt-note').textContent = attempt.note || 'Без заметки';
        const edit = row.querySelector('.attempt-edit');
        const remove = row.querySelector('.attempt-delete');
        const editForm = row.querySelector('.attempt-form');
        const note = editForm.elements.note;
        const url = attemptsUrl + '/' + attempt.id;

        edit.addEventListener('click', () => {
            note.value = attempt.note;
            editForm.hidden = false;
            note.focus();
        });
        row.querySelector('.attempt-cancel').addEventListener('click', () => {
            editForm.hidden = true;
            edit.focus();
        });
        editForm.addEventListener('submit', async event => {
            event.preventDefault();
            if (busy || !editForm.reportValidity()) return;
            if ([...note.value].length > 500) {
                announce(status, 'Заметка может содержать до 500 символов.', true);
                return;
            }
            if (!await confirmChange('Сохранить изменения заметки?', 'Сохранить')) return;
            if (await perform(status, 'Сохраняю заметку…', async () => {
                renderHistory(await request(url, 'PATCH', { note: note.value }));
                announce(status, 'Заметка обновлена.');
            })) list.querySelector('[data-attempt-id="' + attempt.id + '"] .attempt-edit')?.focus();
        });
        remove.addEventListener('click', async () => {
            if (!await confirmChange('Удалить эту попытку?', 'Удалить')) {
                announce(status, 'Удаление отменено.');
                return;
            }
            if (await perform(status, 'Удаляю попытку…', async () => {
                renderHistory(await request(url, 'DELETE'));
                announce(status, 'Попытка удалена.');
            })) (list.querySelector('.attempt-delete') ?? empty.querySelector('a')).focus();
        });
        return row;
    }

    function renderHistory(data) {
        session.bestScore = data.bestScore;
        list.replaceChildren(...data.attempts.map(renderAttempt));
        empty.hidden = data.attempts.length > 0;
        retry.hidden = true;
        renderStar();
    }

    async function fetchHistory(success = '') {
        retry.hidden = true;
        const loaded = await perform(status, 'Загружаю попытки…', async () => {
            renderHistory(await request(attemptsUrl));
            announce(status, success);
        });
        if (!loaded && session.user) retry.hidden = false;
    }

    mode.addEventListener('click', () => {
        setFormMode(!registering);
        announce(status, '');
        login.focus();
    });
    form.addEventListener('submit', async event => {
        event.preventDefault();
        if (busy || !form.reportValidity()) return;
        const body = { login: login.value.trim().toLowerCase(), password: password.value };
        if (!/^[a-z0-9_]{3,32}$/.test(body.login) || body.password.length < 8 || body.password.length > 128) {
            announce(status, 'Проверьте логин и длину пароля.', true);
            return;
        }
        if (registering) {
            if (await perform(status, 'Регистрирую аккаунт…', async () => {
                await request('/api/auth/register', 'POST', body);
                setFormMode(false);
                announce(status, 'Аккаунт создан. Войдите с вашим паролем.');
            })) password.focus();
            return;
        }
        if (await perform(status, 'Выполняю вход…', async () => {
            session = await request('/api/auth/login', 'POST', body);
            password.value = '';
            renderSession();
        })) {
            logout.focus();
            await fetchHistory('Вы вошли в аккаунт.');
        }
    });

    logout.addEventListener('click', async () => {
        if (await perform(status, 'Выполняю выход…', async () => {
            session = await request('/api/auth/logout', 'POST', {});
            playing = false;
            game = null;
            resultVisible = false;
            form.reset();
            setFormMode(false);
            renderSession();
            announce(saveStatus, '');
            announce(status, 'Вы вышли из аккаунта.');
        })) login.focus();
    });

    retry.addEventListener('click', () => fetchHistory());
    save.addEventListener('click', async () => {
        const result = game;
        if (!session.user || !resultVisible || !result || result.saved || busy) return;
        result.runId ??= crypto.randomUUID();
        await perform(saveStatus, 'Сохраняю попытку…', async () => {
            const data = await request(attemptsUrl, 'POST', { runId: result.runId, score: result.score });
            result.saved = true;
            renderHistory(data);
            if (result === game) announce(saveStatus, 'Результат сохранён в «Моих попытках».');
        });
    });

    document.addEventListener('DOMContentLoaded', () => {
        const bootstrap = document.querySelector('#account-bootstrap').textContent.trim();
        if (bootstrap.startsWith('{{')) {
            setBusy(true);
            announce(status, 'Для входа запустите учебный сервер.');
            return;
        }
        session = JSON.parse(bootstrap);
        renderSession();
        if (session.user) fetchHistory();
    });

    return {
        startGame() {
            if (busy && session.user && game && resultVisible) return false;
            playing = true;
            game = null;
            resultVisible = false;
            announce(saveStatus, '');
            renderStar();
            renderSave();
            return true;
        },
        finishGame(score) {
            if (!playing) return;
            playing = false;
            game = { score };
            renderStar();
        },
        showResult() {
            resultVisible = true;
            renderSave();
        },
    };
})();
